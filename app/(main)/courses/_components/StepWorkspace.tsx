"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";

import WaveSurfer from "wavesurfer.js";
import RecordPlugin from "wavesurfer.js/dist/plugins/record.esm.js";

import {
  Archive,
  AudioLines,
  CheckCircle2,
  Clock3,
  Download,
  FileArchive,
  FileAudio,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Upload,
  X,
  ChevronDown,
  AlertCircle,
  MessageSquareText,
  ImageIcon,
} from "lucide-react";

/* ───────────────────────── تنظیمات ───────────────────────── */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const MAX_PROJECT_MB = 20;
const MAX_AUDIO_MB = 50;
const MAX_REC_MS = 10 * 60 * 1000;

const WAVE_COLOR = "rgba(255,255,255,0.28)";
const WAVE_PROGRESS = "#38bdf8";

/* ───────────────────────── تایپ‌ها ───────────────────────── */

type SubmissionAttachment = {
  id: string | number;
  url: string;
  created_at: string;
};

type ReviewAttachment = {
  id: string | number;
  url: string;
  created_at?: string;
};

type SubmissionReviewData = {
  id: string | number;
  nameAdmin?: string | null;
  rating: number | null;
  status?: string | null;
  adminMessage?: string | null;
  attachments?: ReviewAttachment[];
  created_at: string;
  updated_at: string;
};

type Submission = {
  id: string | number;
  url: string;
  reviews?: SubmissionReviewData[];
  attachments?: SubmissionAttachment[];
  created_at: string;
  updated_at: string;

  // Compatibility with older API responses
  rating?: number | null;
  status?: string | null;
  adminMessage?: string | null;
};

type Props = {
  courseId: string;
  stepId: string;
};

type ApiObject = {
  [key: string]: unknown;
};

type UploadFn = (
  file: File,
  type: "project" | "conference",
  onProgress: (percent: number) => void,
) => Promise<void>;

/* ───────────────────────── ابزارها ───────────────────────── */

const fa = new Intl.NumberFormat("fa-IR");

function isObject(value: unknown): value is ApiObject {
  return typeof value === "object" && value !== null;
}

function getMessage(result: unknown, fallback: string): string {
  if (!isObject(result)) return fallback;

  const message = result.message;

  if (typeof message === "string" && message) return message;

  if (isObject(message) && typeof message.message === "string") {
    return message.message;
  }

  const error = result.error;

  if (typeof error === "string" && error) return error;

  if (isObject(error) && typeof error.message === "string") {
    return error.message;
  }

  return fallback;
}

function getFileUrl(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  const normalizedUrl = url.startsWith("/") ? url : `/${url}`;

  return `${SERVER_URL}${normalizedUrl}`;
}

function getFileName(url: string) {
  const filePath = url.split(/[?#]/)[0];
  const fileName = filePath.split("/").pop() || "فایل پروژه";

  try {
    return decodeURIComponent(fileName);
  } catch {
    return fileName;
  }
}

function formatDate(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${fa.format(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`;
  }

  return `${fa.format(Number((bytes / 1024 / 1024).toFixed(1)))} مگابایت`;
}

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;

  const two = (n: number) => fa.format(n).padStart(2, "۰");

  return `${two(m)}:${two(s)}`;
}

function sortNewest(items: Submission[]) {
  return [...items].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

function sortReviewsNewest(items: SubmissionReviewData[]) {
  return [...items].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;

  return [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ].find((type) => MediaRecorder.isTypeSupported(type));
}

function extensionFromMime(mime: string) {
  if (mime.includes("mp4")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

function normalizeStatus(status?: string | null) {
  return (status ?? "").trim().toLowerCase().replaceAll("_", "-");
}

/* آپلود با XHR تا درصد پیشرفت داشته باشیم */

function sendForm(
  url: string,
  form: FormData,
  onProgress: (percent: number) => void,
) {
  return new Promise<{ ok: boolean; result: unknown }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("POST", url);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let result: unknown = null;

      try {
        result = JSON.parse(xhr.responseText);
      } catch {
        result = null;
      }

      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        result,
      });
    };

    xhr.onerror = () => reject(new Error("اتصال به سرور برقرار نشد."));

    xhr.send(form);
  });
}

/* ───────────────────────── پلیر موج‌دار ───────────────────────── */

let activeWave: WaveSurfer | null = null;

const RATES = [1, 1.5, 2];

function WavePlayer({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<WaveSurfer | null>(null);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const ws = WaveSurfer.create({
      container,
      url: src,
      height: 36,
      waveColor: WAVE_COLOR,
      progressColor: WAVE_PROGRESS,
      cursorWidth: 0,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      normalize: true,
    });

    waveRef.current = ws;

    ws.on("ready", (d) => {
      setDuration(d);
      setReady(true);
    });

    ws.on("timeupdate", (t) => setTime(t));

    ws.on("play", () => {
      if (activeWave && activeWave !== ws) {
        activeWave.pause();
      }

      activeWave = ws;
      setPlaying(true);
    });

    ws.on("pause", () => setPlaying(false));

    ws.on("finish", () => {
      setPlaying(false);
      ws.setTime(0);
    });

    ws.on("error", () => setFailed(true));

    return () => {
      if (activeWave === ws) activeWave = null;

      ws.destroy();
      waveRef.current = null;
    };
  }, [src]);

  const cycleRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];

    setRate(next);
    waveRef.current?.setPlaybackRate(next);
  };

  if (failed) {
    return <audio controls src={src} className="h-10 w-full" />;
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-2.5 pe-3.5">
      <button
        type="button"
        onClick={() => waveRef.current?.playPause()}
        disabled={!ready}
        aria-label={playing ? "توقف" : "پخش"}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky text-black transition active:scale-95 disabled:opacity-40"
      >
        {!ready ? (
          <Loader2 className="size-4 animate-spin" />
        ) : playing ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
      </button>

      <div ref={containerRef} dir="ltr" className="min-w-0 flex-1" />

      <div className="flex shrink-0 flex-col items-center gap-1">
        <span className="text-xs font-bold tabular-nums text-muted">
          {formatTime(playing || time > 0 ? time : duration)}
        </span>

        <button
          type="button"
          onClick={cycleRate}
          className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-black text-muted transition hover:bg-white/10"
        >
          ×{fa.format(rate)}
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── وضعیت و بازخورد ───────────────────────── */

function StatusBadge({ status }: { status?: string | null }) {
  const normalized = normalizeStatus(status);

  const statusMap: Record<
    string,
    { label: string; className: string; icon: typeof Clock3 }
  > = {
    pending: {
      label: "در انتظار بررسی",
      className: "border-amber-500/20 bg-amber-500/10 text-amber-500",
      icon: Clock3,
    },
    approved: {
      label: "تأییدشده",
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
      icon: CheckCircle2,
    },
    rejected: {
      label: "ردشده",
      className: "border-red-500/20 bg-red-500/10 text-red-500",
      icon: AlertCircle,
    },
    "needs-revision": {
      label: "نیازمند اصلاح",
      className: "border-orange-500/20 bg-orange-500/10 text-orange-500",
      icon: AlertCircle,
    },
    revision: {
      label: "نیازمند اصلاح",
      className: "border-orange-500/20 bg-orange-500/10 text-orange-500",
      icon: AlertCircle,
    },
    "under-review": {
      label: "در حال بررسی",
      className: "border-sky/20 bg-sky/10 text-sky",
      icon: Clock3,
    },
    "in-review": {
      label: "در حال بررسی",
      className: "border-sky/20 bg-sky/10 text-sky",
      icon: Clock3,
    },
  };

  const config = statusMap[normalized];

  if (!normalized) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-500">
        <Clock3 className="size-3.5" />
        در انتظار بررسی
      </span>
    );
  }

  if (!config) {
    return (
      <span className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-muted">
        {status}
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${config.className}`}
    >
      <Icon className="size-3.5" />
      {config.label}
    </span>
  );
}

function RatingBadge({ rating }: { rating: number | null }) {
  if (rating === null || rating === undefined) return null;

  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
      <CheckCircle2 className="size-4" />
      امتیاز: {fa.format(rating)} از {fa.format(10)}
    </span>
  );
}

function AdminFeedback({ message }: { message?: string | null }) {
  if (!message?.trim()) return null;

  return (
    <div className="rounded-xl border border-sky/20 bg-sky/[0.06] p-3.5">
      <div className="mb-2 flex items-center gap-2 text-xs font-black text-sky">
        <MessageSquareText className="size-4" />
        بازخورد منتور
      </div>

      <p className="whitespace-pre-line text-sm leading-7 text-white/80">
        {message}
      </p>
    </div>
  );
}

function ProjectAttachments({
  attachments,
  title = "تصاویر پیوست",
}: {
  attachments?: (SubmissionAttachment | ReviewAttachment)[];
  title?: string;
}) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedImage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  if (!attachments?.length) return null;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white/85">
          <ImageIcon className="size-4 text-sky" />
          {title}

          <span className="text-xs text-muted">
            ({fa.format(attachments.length)})
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {attachments.map((image) => {
            const imageUrl = getFileUrl(image.url);

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedImage(imageUrl)}
                aria-label="مشاهده تصویر"
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-right transition hover:border-sky/50"
              >
                <img
                  src={imageUrl}
                  alt={title}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
                  <ImageIcon className="size-6 text-white opacity-0 transition group-hover:opacity-100" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-3 backdrop-blur-md sm:p-6"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="نمایش تصویر"
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            aria-label="بستن تصویر"
            className="absolute left-4 top-4 z-20 flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-90"
          >
            <X className="size-6" />
          </button>

          <div
            className="flex h-full w-full items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt={title}
              className="block max-h-[90dvh] max-w-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
/* ───────────────────────── سوابق بررسی ───────────────────────── */

function ReviewList({ item }: { item: Submission }) {
  const reviews: SubmissionReviewData[] = item.reviews?.length
    ? item.reviews
    : item.rating !== undefined || item.status || item.adminMessage
      ? [
          {
            id: `legacy-${item.id}`,
            rating: item.rating ?? null,
            status: item.status,
            adminMessage: item.adminMessage,
            created_at: item.updated_at,
            updated_at: item.updated_at,
          },
        ]
      : [];

  const sortedReviews = sortReviewsNewest(reviews);

  return (
    <div className="space-y-4 border-t border-white/[0.07] pt-4">
      {sortedReviews.length === 0 ? (
        <div className="flex items-center gap-2">
          <StatusBadge status="pending" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-black text-white/85">
              سوابق بررسی منتورها
            </p>

            <span className="text-xs text-muted">
              {fa.format(sortedReviews.length)} بررسی
            </span>
          </div>

          {sortedReviews.map((review) => (
            <div
              key={review.id}
              className="space-y-3 rounded-xl border border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-white/70">
                    بررسی‌کننده:
                  </span>

                  <span className="text-sm font-bold text-sky" dir="auto">
                    {review.nameAdmin?.trim() || "ادمین"}
                  </span>
                </div>

                <span className="text-[11px] text-muted">
                  {formatDate(review.created_at)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={review.status} />
                <RatingBadge rating={review.rating} />
              </div>

              <AdminFeedback message={review.adminMessage} />

              <ProjectAttachments
                attachments={review.attachments}
                title="تصاویر پیوست نظر منتور"
              />
            </div>
          ))}
        </>
      )}

      <ProjectAttachments
        attachments={item.attachments}
        title="تصاویر پیوست پروژه"
      />
    </div>
  );
}

/* ───────────────────────── کامپوننت‌های کوچک ───────────────────────── */

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
      <div
        className="h-full rounded-full bg-sky transition-all duration-200"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function EmptyState({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center text-muted">
      <div className="flex size-12 items-center justify-center rounded-full bg-white/[0.04]">
        {icon}
      </div>

      <p className="text-sm">{text}</p>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="h-16 animate-pulse rounded-2xl bg-white/[0.04]"
        />
      ))}
    </div>
  );
}

function ErrorLine({ text }: { text: string }) {
  if (!text) return null;

  return (
    <p className="rounded-xl border border-red-500/20 px-3 py-2 text-sm text-red-500">
      {text}
    </p>
  );
}

function SuccessLine({ text }: { text: string }) {
  if (!text) return null;

  return (
    <p className="flex items-center gap-2 rounded-xl border border-emerald-500/20 px-3 py-2 text-sm text-emerald-500">
      <CheckCircle2 className="size-4" />
      {text}
    </p>
  );
}

/* ───────────────────────── آکاردئون پروژه ───────────────────────── */

function ProjectAccordion({
  item,
  number,
}: {
  item: Submission;
  number: number;
}) {
  const [expanded, setExpanded] = useState(false);

  const latestReview = sortReviewsNewest(item.reviews ?? [])[0];

  const currentStatus = latestReview?.status ?? item.status;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:border-sky/30">
      <button
        type="button"
        onClick={() => setExpanded((previous) => !previous)}
        aria-expanded={expanded}
        className="flex w-full min-w-0 items-center justify-between gap-3 p-3.5 text-right transition hover:bg-white/[0.025] sm:p-4"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky/10 text-sky">
            <FileArchive className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-black">
              پروژه شماره {fa.format(number)}
            </p>

            <p className="mt-1 truncate text-xs text-muted" dir="auto">
              {getFileName(item.url)}
            </p>

            <p className="mt-1 text-[11px] text-muted">
              {formatDate(item.created_at)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!expanded && <StatusBadge status={currentStatus} />}

          <ChevronDown
            className={`size-4 text-muted transition-transform duration-500 ease-in-out ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 border-t border-white/[0.07] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3">
              <div className="flex min-w-0 items-center gap-2">
                <FileArchive className="size-4 shrink-0 text-sky" />

                <span className="truncate text-xs font-bold text-white/80">
                  {getFileName(item.url)}
                </span>
              </div>

              <a
                href={getFileUrl(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                title="دریافت فایل پروژه"
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-bold text-muted transition hover:border-sky/30 hover:bg-sky/10 hover:text-sky"
              >
                <Download className="size-4" />
                دریافت پروژه
              </a>
            </div>

            <ReviewList item={item} />
          </div>
        </div>
      </div>
    </article>
  );
}

/* ───────────────────────── لیست پروژه‌ها ───────────────────────── */

function ProjectList({ items }: { items: Submission[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<FileArchive className="size-5" />}
        text="هنوز پروژه‌ای ارسال نکرده‌ای."
      />
    );
  }

  const sortedItems = sortNewest(items);

  return (
    <div className="space-y-2.5">
      {sortedItems.map((item, index) => (
        <ProjectAccordion
          key={item.id}
          item={item}
          number={sortedItems.length - index}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── لیست کنفرانس‌ها ───────────────────────── */

function ConferenceAccordion({
  item,
  number,
}: {
  item: Submission;
  number: number;
}) {
  const [expanded, setExpanded] = useState(false);

  const fileUrl = getFileUrl(item.url);

  const latestReview = sortReviewsNewest(item.reviews ?? [])[0];

  const currentStatus = latestReview?.status ?? item.status;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:border-sky/30">
      <button
        type="button"
        onClick={() => setExpanded((previous) => !previous)}
        aria-expanded={expanded}
        className="flex w-full min-w-0 items-center justify-between gap-3 p-3.5 text-right transition hover:bg-white/[0.025] sm:p-4"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky/10 text-sky">
            <FileAudio className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-black">
              کنفرانس شماره {fa.format(number)}
            </p>

            <p className="mt-1 text-xs text-muted">
              {formatDate(item.created_at)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!expanded && <StatusBadge status={currentStatus} />}

          <ChevronDown
            className={`size-4 text-muted transition-transform duration-500 ease-in-out ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 border-t border-white/[0.07] p-3 sm:p-4">
            <WavePlayer key={item.url} src={fileUrl} />

            <div className="flex items-center justify-between gap-3">
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="دریافت فایل صوتی"
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-bold text-muted transition hover:border-sky/30 hover:bg-sky/10 hover:text-sky"
              >
                <Download className="size-4" />
                دریافت فایل
              </a>
            </div>

            <ReviewList item={item} />
          </div>
        </div>
      </div>
    </article>
  );
}

function ConferenceList({ items }: { items: Submission[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<AudioLines className="size-5" />}
        text="هنوز کنفرانسی ارسال نکرده‌ای."
      />
    );
  }

  const sortedItems = sortNewest(items);

  return (
    <div className="space-y-2.5">
      {sortedItems.map((item, index) => (
        <ConferenceAccordion
          key={item.id}
          item={item}
          number={sortedItems.length - index}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── پنل پروژه ───────────────────────── */

function ProjectPanel({
  items,
  loading,
  upload,
}: {
  items: Submission[];
  loading: boolean;
  upload: UploadFn;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pick = (selected: File | undefined) => {
    setSuccess("");

    if (!selected) return;

    const ext = selected.name.split(".").pop()?.toLowerCase();

    if (!["zip", "rar"].includes(ext ?? "")) {
      setError("فقط فایل ZIP و RAR مجاز هستند.");
      return;
    }

    if (selected.size > MAX_PROJECT_MB * 1024 * 1024) {
      setError(
        `حجم فایل نباید بیشتر از ${fa.format(MAX_PROJECT_MB)} مگابایت باشد.`,
      );
      return;
    }

    setError("");
    setFile(selected);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);

    if (sending) return;

    pick(event.dataTransfer.files?.[0]);
  };

  const send = async () => {
    if (!file) return;

    setError("");
    setSuccess("");
    setSending(true);
    setProgress(0);

    try {
      await upload(file, "project", setProgress);

      setFile(null);
      setSuccess("پروژه با موفقیت ارسال شد.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "ارسال پروژه ناموفق بود.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted">
        فایل پروژه‌ات را با فرمت ZIP یا RAR ارسال کن.
      </p>

      {!file ? (
        <label
          htmlFor="project-file"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-center transition ${
            dragging
              ? "border-sky bg-sky/10"
              : "border-white/15 bg-white/[0.02] hover:bg-white/[0.05]"
          }`}
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-sky/10">
            <Upload className="size-6 text-sky" />
          </div>

          <span className="text-sm font-bold">
            فایل را بکش و اینجا رها کن یا کلیک کن
          </span>

          <span className="text-xs text-muted">
            ZIP یا RAR · حداکثر {fa.format(MAX_PROJECT_MB)} مگابایت
          </span>
        </label>
      ) : (
        <div className="space-y-4 rounded-2xl border border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky/10">
              <FileArchive className="size-5 text-sky" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold" dir="auto">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-muted">{formatSize(file.size)}</p>
            </div>

            {!sending && (
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="حذف فایل"
                className="flex size-9 items-center justify-center rounded-xl border border-white/10 transition hover:bg-white/[0.06]"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {sending && (
            <div className="space-y-2">
              <ProgressBar value={progress} />

              <p className="text-xs text-muted">
                در حال ارسال… {fa.format(progress)}٪
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={send}
            disabled={sending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky text-sm font-black text-black transition active:scale-[0.98] disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}

            {sending ? "در حال ارسال" : "ارسال پروژه"}
          </button>
        </div>
      )}

      <input
        id="project-file"
        type="file"
        accept=".zip,.rar,application/zip,application/x-rar-compressed"
        className="hidden"
        disabled={sending}
        onChange={(event) => {
          const selected = event.target.files?.[0];

          event.target.value = "";

          pick(selected);
        }}
      />

      <ErrorLine text={error} />
      <SuccessLine text={success} />

      <div className="border-t border-white/10 pt-5">
        <h3 className="mb-3 text-sm font-black">ارسال‌های قبلی</h3>

        {loading ? <ListSkeleton /> : <ProjectList items={items} />}
      </div>
    </div>
  );
}

/* ───────────────────────── پنل کنفرانس ───────────────────────── */

function ConferencePanel({
  items,
  loading,
  upload,
}: {
  items: Submission[];
  loading: boolean;
  upload: UploadFn;
}) {
  const liveRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const [draft, setDraft] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const draftUrl = useMemo(
    () => (draft ? URL.createObjectURL(draft) : null),
    [draft],
  );

  useEffect(() => {
    return () => {
      if (draftUrl) URL.revokeObjectURL(draftUrl);
    };
  }, [draftUrl]);

  useEffect(() => {
    if (!recording) return;

    const container = liveRef.current;
    if (!container) return;

    let discarded = false;

    const ws = WaveSurfer.create({
      container,
      height: 56,
      waveColor: WAVE_PROGRESS,
      cursorWidth: 0,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      interact: false,
    });

    const mimeType = pickMimeType();

    const record = ws.registerPlugin(
      RecordPlugin.create({
        scrollingWaveform: true,
        scrollingWaveformWindow: 6,
        renderRecordedAudio: false,
        mimeType,
      }),
    );

    record.on("record-progress", (ms: number) => {
      if (discarded) return;

      setElapsed(ms);

      if (ms >= MAX_REC_MS) {
        record.stopRecording();
      }
    });

    record.on("record-end", (blob: Blob) => {
      if (discarded || blob.size === 0) return;

      const type = blob.type || mimeType || "audio/webm";

      const file = new File(
        [blob],
        `conference-${Date.now()}.${extensionFromMime(type)}`,
        { type },
      );

      setDraft(file);
      setRecording(false);
    });

    record.startRecording().catch((err: unknown) => {
      if (discarded) return;

      const name = err instanceof Error ? err.name : "";

      setError(
        name === "NotAllowedError"
          ? "دسترسی میکروفون داده نشد. از تنظیمات مرورگر اجازه بده."
          : name === "NotFoundError"
            ? "میکروفونی پیدا نشد."
            : "شروع ضبط ناموفق بود.",
      );

      setRecording(false);
    });

    stopRef.current = () => record.stopRecording();

    return () => {
      discarded = true;
      stopRef.current = null;

      try {
        record.stopRecording();
      } catch {
        /* Already stopped */
      }

      ws.destroy();
    };
  }, [recording]);

  const startRecording = () => {
    setError("");
    setSuccess("");

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "ضبط صدا در این مرورگر یا اتصال در دسترس نیست. از HTTPS یا localhost استفاده کن.",
      );
      return;
    }

    setElapsed(0);
    setRecording(true);
  };

  const cancelRecording = () => {
    setRecording(false);
  };

  const pickAudio = (selected: File | undefined) => {
    setSuccess("");

    if (!selected) return;

    if (selected.size > MAX_AUDIO_MB * 1024 * 1024) {
      setError(
        `حجم فایل نباید بیشتر از ${fa.format(MAX_AUDIO_MB)} مگابایت باشد.`,
      );
      return;
    }

    if (
      !selected.type.startsWith("audio/") &&
      !/\.(mp3|wav|ogg|oga|webm|aac|m4a|mp4|flac|aiff|aif|amr|3gp|3g2|mid|midi|au)$/i.test(
        selected.name,
      )
    ) {
      setError("فرمت فایل صوتی معتبر نیست.");
      return;
    }

    setError("");
    setDraft(selected);
  };

  const send = async () => {
    if (!draft) return;

    setError("");
    setSuccess("");
    setSending(true);
    setProgress(0);

    try {
      await upload(draft, "conference", setProgress);

      setDraft(null);
      setSuccess("کنفرانس با موفقیت ارسال شد.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "ارسال کنفرانس ناموفق بود.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* ضبط و ارسال کنفرانس */}
      <div className="rounded-2xl border border-white/10 p-4 sm:p-5">
        {recording && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-red-500">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-70" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
                </span>
                در حال ضبط
              </span>

              <span className="text-sm font-black tabular-nums">
                {formatTime(elapsed / 1000)}
              </span>
            </div>

            <div
              ref={liveRef}
              dir="ltr"
              className="min-h-14 rounded-xl bg-white/[0.04] px-3 py-2"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={cancelRecording}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-bold text-muted transition hover:bg-white/[0.06]"
              >
                <Trash2 className="size-4" />
                لغو
              </button>

              <button
                type="button"
                onClick={() => stopRef.current?.()}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky text-sm font-black text-black transition active:scale-[0.98]"
              >
                <Square className="size-4 fill-current" />
                پایان ضبط
              </button>
            </div>
          </div>
        )}

        {!recording && draft && draftUrl && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="font-bold">پیش‌نمایش؛ قبل از ارسال گوش بده</span>

              <span>{formatSize(draft.size)}</span>
            </div>

            <WavePlayer key={draftUrl} src={draftUrl} />

            {sending && (
              <div className="space-y-2">
                <ProgressBar value={progress} />

                <p className="text-xs text-muted">
                  در حال ارسال… {fa.format(progress)}٪
                </p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDraft(null)}
                disabled={sending}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-bold text-muted transition hover:bg-white/[0.06] disabled:opacity-50"
              >
                <RotateCcw className="size-4" />
                حذف
              </button>

              <button
                type="button"
                onClick={send}
                disabled={sending}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky text-sm font-black text-black transition active:scale-[0.98] disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}

                {sending ? "در حال ارسال" : "ارسال کنفرانس"}
              </button>
            </div>
          </div>
        )}

        {!recording && !draft && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <button
              type="button"
              onClick={startRecording}
              aria-label="شروع ضبط"
              className="flex size-20 items-center justify-center rounded-full border border-sky/30 bg-sky/10 text-sky transition hover:bg-sky/20 active:scale-95"
            >
              <Mic className="size-8" />
            </button>

            <div>
              <p className="text-sm font-bold">برای ضبط ویس بزن</p>

              <p className="mt-1 text-xs text-muted">
                حداکثر {fa.format(MAX_REC_MS / 60000)} دقیقه
              </p>
            </div>

            <label
              htmlFor="conference-file"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-muted transition hover:bg-white/[0.06]"
            >
              <Upload className="size-4" />
              یا فایل صوتی انتخاب کن
            </label>
          </div>
        )}

        <input
          id="conference-file"
          type="file"
          accept="audio/*,.m4a,.mp3,.wav,.ogg,.webm,.aac,.flac"
          className="hidden"
          disabled={sending || recording}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            event.target.value = "";
            pickAudio(selected);
          }}
        />
      </div>

      <ErrorLine text={error} />
      <SuccessLine text={success} />

      {/* کنفرانس‌های قبلی */}
      <div className="border-t border-white/10 pt-5">
        <h3 className="mb-3 text-sm font-black">کنفرانس‌های ارسال‌شده</h3>

        {loading ? <ListSkeleton /> : <ConferenceList items={items} />}
      </div>
    </div>
  );
}

/* ───────────────────────── کامپوننت اصلی ───────────────────────── */

export default function StepWorkspace({ courseId, stepId }: Props) {
  const [tab, setTab] = useState<"project" | "conference">("project");

  const numericCourseId = Number(courseId);
  const numericStepId = Number(stepId);

  const hasValidIds =
    Number.isInteger(numericCourseId) &&
    Number.isInteger(numericStepId) &&
    numericCourseId > 0 &&
    numericStepId > 0;

  const [userId, setUserId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Submission[]>([]);
  const [conferences, setConferences] = useState<Submission[]>([]);

  const [loading, setLoading] = useState(hasValidIds);
  const [generalError, setGeneralError] = useState("");

  const loadSubmissions = useCallback(
    async (id: string) => {
      const body = JSON.stringify({
        user_id: String(id),
        course_id: numericCourseId,
        step_id: numericStepId,
      });

      const request = (path: string) =>
        fetch(`${API_URL}/study_desk/steps/${path}`, {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body,
        });

      const [projectResponse, conferenceResponse] = await Promise.all([
        request("projects"),
        request("conferences"),
      ]);

      const [projectResult, conferenceResult]: [unknown, unknown] =
        await Promise.all([projectResponse.json(), conferenceResponse.json()]);

      if (!projectResponse.ok) {
        throw new Error(
          getMessage(projectResult, "دریافت پروژه‌ها ناموفق بود."),
        );
      }

      if (!conferenceResponse.ok) {
        throw new Error(
          getMessage(conferenceResult, "دریافت کنفرانس‌ها ناموفق بود."),
        );
      }

      const projectData = isObject(projectResult) ? projectResult.data : null;

      const conferenceData = isObject(conferenceResult)
        ? conferenceResult.data
        : null;

      setProjects(
        Array.isArray(projectData) ? (projectData as Submission[]) : [],
      );

      setConferences(
        Array.isArray(conferenceData) ? (conferenceData as Submission[]) : [],
      );
    },
    [numericCourseId, numericStepId],
  );

  useEffect(() => {
    if (!hasValidIds) return;

    let cancelled = false;

    async function initialize() {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const result: unknown = await response.json();

        if (!response.ok || !isObject(result)) {
          throw new Error(
            "برای استفاده از این بخش ابتدا وارد حساب کاربری شوید.",
          );
        }

        const data = result.data;

        if (!isObject(data) || !data.id) {
          throw new Error(
            "برای استفاده از این بخش ابتدا وارد حساب کاربری شوید.",
          );
        }

        if (cancelled) return;

        const id = String(data.id);

        setUserId(id);

        await loadSubmissions(id);
      } catch (error: unknown) {
        if (!cancelled) {
          setGeneralError(
            error instanceof Error
              ? error.message
              : "دریافت اطلاعات با خطا مواجه شد.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, [loadSubmissions, hasValidIds]);

  const upload: UploadFn = async (file, type, onProgress) => {
    if (!userId) {
      throw new Error("ابتدا وارد حساب کاربری شوید.");
    }

    const isProject = type === "project";
    const formData = new FormData();

    formData.append("user_id", String(userId));
    formData.append("course_id", String(numericCourseId));
    formData.append("step_id", String(numericStepId));
    formData.append(isProject ? "file" : "audio", file);

    const { ok, result } = await sendForm(
      `${API_URL}/study_desk/${
        isProject ? "upload_file" : "upload_conference"
      }`,
      formData,
      onProgress,
    );

    if (!ok) {
      throw new Error(
        getMessage(
          result,
          isProject ? "ارسال پروژه ناموفق بود." : "ارسال کنفرانس ناموفق بود.",
        ),
      );
    }

    await loadSubmissions(userId);
  };

  const displayedGeneralError =
    generalError || (!hasValidIds ? "شناسه دوره یا قدم معتبر نیست." : "");

  const isLoading = loading && hasValidIds;

  const tabs = [
    {
      key: "project" as const,
      label: "پروژه",
      icon: Archive,
      count: projects.length,
    },
    {
      key: "conference" as const,
      label: "کنفرانس",
      icon: AudioLines,
      count: conferences.length,
    },
  ];

  return (
    <section className="mt-8 space-y-5">
      <div
        role="tablist"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 p-1"
      >
        {tabs.map(({ key, label, icon: Icon, count }) => {
          const active = tab === key;

          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
                active
                  ? "bg-sky/15 text-sky"
                  : "text-muted hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="size-4" />

              {label}

              {count > 0 && (
                <span
                  className={`rounded-full px-1.5 text-[11px] font-black ${
                    active ? "bg-sky/20" : "bg-white/[0.08]"
                  }`}
                >
                  {fa.format(count)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" hidden={tab !== "project"}>
        <ProjectPanel items={projects} loading={isLoading} upload={upload} />
      </div>

      <div role="tabpanel" hidden={tab !== "conference"}>
        <ConferencePanel
          items={conferences}
          loading={isLoading}
          upload={upload}
        />
      </div>

      {displayedGeneralError && <ErrorLine text={displayedGeneralError} />}
    </section>
  );
}
