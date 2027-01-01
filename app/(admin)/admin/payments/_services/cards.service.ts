import type { BankCard, CardPayload } from "../_types/card.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

interface ApiEnvelope {
  success?: boolean;
  status?: string;
  message?: string | { message?: string };
  error?: string | { message?: string };
}

function readMessage(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value;

  if (value && typeof value === "object" && "message" in value) {
    const message = (value as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }

  return null;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/backend${endpoint}`, {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new Error("ارتباط با سرور برقرار نشد.");
  }

  const result: unknown = await response.json().catch(() => null);
  const envelope = result as ApiEnvelope | null;

  if (
    !response.ok ||
    envelope?.success === false ||
    envelope?.status === "error"
  ) {
    const message =
      readMessage(envelope?.message) ??
      readMessage(envelope?.error) ??
      `درخواست با خطای ${response.status} مواجه شد.`;

    throw new Error(message);
  }

  return result as T;
}

export async function getCards(
  signal?: AbortSignal,
): Promise<BankCard[]> {
  const result = await request<{ data?: BankCard[] }>("/card", {
    method: "GET",
    signal,
  });

  if (!Array.isArray(result.data)) {
    throw new Error("ساختار پاسخ کارت‌های بانکی معتبر نیست.");
  }

  return result.data;
}

export async function createCard(payload: CardPayload): Promise<void> {
  await request<{ data: string }>("/card/create", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCard(
  id: string,
  payload: CardPayload,
): Promise<void> {
  await request<{ data: string }>(
    `/card/update/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}
