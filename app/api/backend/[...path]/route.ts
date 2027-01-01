import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

const ADMIN_COOKIE = "admin_token";

async function handler(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await context.params;
    const endpoint = path.map(encodeURIComponent).join("/");
    const url = `${API_BASE_URL}/${endpoint}${request.nextUrl.search}`;

    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    const accept = request.headers.get("accept");

    if (contentType) headers.set("content-type", contentType);
    if (accept) headers.set("accept", accept);

    const adminToken = request.cookies.get(ADMIN_COOKIE)?.value;
    if (adminToken) {
      headers.set("cookie", `${ADMIN_COOKIE}=${adminToken}`);
    }

    const hasBody = !["GET", "HEAD"].includes(request.method);

    const upstream = await fetch(url, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();

    for (const name of [
      "content-type",
      "content-disposition",
      "cache-control",
      "etag",
    ]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    let body: BodyInit = await upstream.arrayBuffer();

    if (endpoint === "admin/auth/login" && upstream.ok) {
      try {
        const data = JSON.parse(new TextDecoder().decode(body)) as Record<string, unknown>;
        delete data.password;
        body = JSON.stringify(data);
      } catch {
        // Keep the original response if it is not valid JSON.
      }
    }
    const response = new NextResponse(body, {
      status: upstream.status,
      headers: responseHeaders,
    });

    const isLogin = endpoint === "admin/auth/login";
    const isLogout = endpoint === "admin/auth/logout";

    if (isLogin && upstream.ok) {
      const getSetCookie = (
        upstream.headers as Headers & { getSetCookie?: () => string[] }
      ).getSetCookie;

      const cookies = getSetCookie
        ? getSetCookie.call(upstream.headers)
        : [upstream.headers.get("set-cookie") ?? ""];

      const cookie = cookies.find((item) =>
        item.trim().startsWith(`${ADMIN_COOKIE}=`),
      );

      const token = cookie?.match(/^admin_token=([^;]*)/)?.[1];

      if (token) {
        const maxAge = cookie?.match(/max-age=(\d+)/i)?.[1];

        response.cookies.set(ADMIN_COOKIE, token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          path: "/",
          ...(maxAge ? { maxAge: Number(maxAge) } : { maxAge: 60 * 60 * 24 * 7 }),
        });
      }
    }

    if (isLogout) {
      response.cookies.set(ADMIN_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        maxAge: 0,
      });
    }

    return response;
  } catch (error) {
    console.error("[Backend Proxy]", error);

    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد." },
      { status: 502 },
    );
  }
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
