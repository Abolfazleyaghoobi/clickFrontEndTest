/** مقادیر status دقیقاً مطابق enum بک‌اند */
export type ConferenceStatus = "pending" | "needs-revision" | "approved";

export interface ConferenceUser {
  id: string;
  name: string;
  phone?: string;
  role?: string;
}

/** هر ارزیابی ثبت‌شده توسط ادمین */
export interface ConferenceReview {
  id: string;
  nameAdmin: string;
  rating: number;
  status: ConferenceStatus;
  adminMessage: string;
  created_at: string;
  updated_at?: string;
}

/** خروجی GET /admin/conferences */
export interface ConferenceSubmission {
  id: string;
  url: string;
  created_at: string;
  user: ConferenceUser;
  reviews: ConferenceReview[];
}

/** اطلاعات فایل صوتی کنفرانس */
export interface ConferenceAudioFile {
  id: string | number;
  name: string;
  url: string;
  durationSeconds?: number;
  sizeBytes: number;
  mimeType?: string;
}

/** اطلاعات ایراد ثبت‌شده هنگام رد کنفرانس */
export interface RejectConferencePayload {
  score: number;
  issues: {
    title: string;
    description: string;
    images: File[];
  }[];
  generalFeedback: string;
}

/** بدنه POST /admin/conferences/:id/review */
export interface ReviewConferencePayload {
  rating: number;
  status: ConferenceStatus;
  adminMessage: string;
}

/** پاسخ عمومی بک‌اند */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
