export type PaymentStatus = "pending" | "approved" | "rejected";
export type StepType = "green" | "purple";

export interface TransactionUser {
  id: string;
  username: string;
  phone: string;
  level?: number;
  step_balance_green?: number;
  step_balance_purple?: number;
}

export interface TransactionImage {
  id: string | number;
  image_url: string;
}

export interface AdminTransaction {
  id: string;
  type: string;
  step_blancs: number | string;
  payment_blance: number | string;
  status_transactin: string;
  message_admin: string | null;
  user: TransactionUser | null;
  images: TransactionImage[];
  created_at: string;
  updated_at: string;
}

export interface ReviewPayload {
  transactionId: string;
  userId: string;
  status: "approved" | "rejected";
  message?: string;
}

export interface SendStepsPayload {
  userId: string;
  amount: number;
  message?: string;
}

export type StatusFilter = "all" | PaymentStatus;
export type TypeFilter = "all" | StepType;
