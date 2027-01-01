export interface StepBalance {
  /** استپ سبز: خریداری‌شده توسط خود کاربر */
  green: number;
  /** استپ بنفش: اضافه‌شده توسط ادمین */
  purple: number;
}

export interface PurchaseRequest {
  count: number;
  receipt: File;
}

export type PurchasePhase = "select" | "pay" | "done";
