import { getProfile } from "../../profile/[username]/api/profile.api";
import { PRICE_PER_STEP_TOMAN } from "../_constants/steps";
import type { PurchaseRequest, StepBalance } from "../_types/steps";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100/api"
).replace(/\/+$/, "");

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  message?: string;
  error?: string;
  data?: T;
}

export interface StepTransaction {
  id: string | number;
  type: "green" | "purple";
  step_blancs: number | string;
  payment_blance: number | string;
  status_transactin: "pending" | "approved" | "rejected" | string;
  message_admin: string | null;
  images?: {
    id: string | number;
    image_url: string;
    created_at: string;
  }[];
  created_at: string;
  updated_at: string;
}

function getErrorMessage(
  result: ApiResponse<unknown> | null,
  status: number,
): string {
  return (
    result?.message ||
    result?.error ||
    `درخواست با خطای ${status} مواجه شد.`
  );
}

async function parseResponse<T>(
  response: Response,
): Promise<ApiResponse<T> | null> {
  return (await response.json().catch(() => null)) as ApiResponse<T> | null;
}

function assertResponse<T>(
  response: Response,
  result: ApiResponse<T> | null,
): void {
  if (
    !response.ok ||
    result?.success === false ||
    result?.status === "error"
  ) {
    throw new Error(getErrorMessage(result, response.status));
  }
}

export async function fetchStepTransactions(
  signal?: AbortSignal,
): Promise<StepTransaction[]> {
  const profile = await getProfile();

  if (profile.id === undefined || profile.id === null) {
    throw new Error("شناسه کاربر دریافت نشد.");
  }

  const response = await fetch(
    `${API_BASE_URL}/transaction/get_all_transaction/${encodeURIComponent(String(profile.id))}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal,
    },
  );

  const result = await parseResponse<StepTransaction[]>(response);

  assertResponse(response, result);

  if (!Array.isArray(result?.data)) {
    throw new Error("ساختار تاریخچه تراکنش‌ها معتبر نیست.");
  }

  return result.data;
}

export async function fetchStepBalance(
  _signal?: AbortSignal,
): Promise<StepBalance> {
  const profile = await getProfile();

  const green = Number(profile.step_balance_green ?? 0);
  const purple = Number(profile.step_balance_purple ?? 0);

  return {
    green: Number.isFinite(green) ? green : 0,
    purple: Number.isFinite(purple) ? purple : 0,
  };
}

export async function submitStepPurchase({
  count,
  receipt,
}: PurchaseRequest): Promise<void> {
  if (!Number.isInteger(count) || count < 5 || count > 30) {
    throw new Error("تعداد استپ معتبر نیست.");
  }

  if (!(receipt instanceof File) || receipt.size === 0) {
    throw new Error("فایل رسید معتبر نیست.");
  }

  const profile = await getProfile();

  if (profile.id === undefined || profile.id === null) {
    throw new Error("شناسه کاربر دریافت نشد.");
  }

  const formData = new FormData();

  formData.append("user_id", String(profile.id));
  formData.append("type", "green");
  formData.append("step_blancs", String(count));
  formData.append(
    "payment_blance",
    String(count * PRICE_PER_STEP_TOMAN),
  );
  formData.append("transaction_image", receipt);

  const response = await fetch(`${API_BASE_URL}/transaction/create`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
    body: formData,
    cache: "no-store",
  });

  const result = await parseResponse<unknown>(response);

  assertResponse(response, result);
}
