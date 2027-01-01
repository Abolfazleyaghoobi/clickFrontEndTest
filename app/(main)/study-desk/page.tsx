"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  Code2,
  FileCode2,
  FolderKanban,
  Headphones,
  Layers3,
  Mic,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  TriangleAlert,
  Upload,
  Video,
  X,
  XCircle,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import Bucket from "./components/Bucket";
import ConfidentialFolder from "./components/ConfidentialFolder";

type StepStatus = "active" | "completed" | "needs-work" | "locked";

type ProjectStatus = "approved" | "review" | "rejected";

type ConferenceStatus = "approved" | "pending" | "not-submitted";

type StudyStep = {
  id: string;
  number: number;
  title: string;
  course: string;
  duration: string;
  progress: number;
  status: StepStatus;
  issue?: string;
  projectRequired: boolean;
  projectStatus?: ProjectStatus;
};

type Project = {
  id: string;
  step: string;
  course: string;
  submittedAt: string;
  status: ProjectStatus;
  feedback?: string;
};

type Conference = {
  id: string;
  step: string;
  course: string;
  status: ConferenceStatus;
  submittedAt?: string;
};

const STUDY_STEPS: StudyStep[] = [
  {
    id: "js-functions",
    number: 12,
    title: "توابع در JavaScript",
    course: "JavaScript از صفر تا پروژه",
    duration: "۴۵ دقیقه",
    progress: 100,
    status: "completed",
    projectRequired: true,
    projectStatus: "approved",
  },
  {
    id: "js-objects",
    number: 13,
    title: "Object ها و متدهای آن‌ها",
    course: "JavaScript از صفر تا پروژه",
    duration: "۵۲ دقیقه",
    progress: 68,
    status: "needs-work",
    issue: "در destructuring و کار با nested object نیاز به تمرین بیشتر داری.",
    projectRequired: true,
    projectStatus: "review",
  },
  {
    id: "react-components",
    number: 7,
    title: "Component Architecture",
    course: "React حرفه‌ای",
    duration: "۳۸ دقیقه",
    progress: 34,
    status: "active",
    projectRequired: true,
  },
  {
    id: "react-state",
    number: 8,
    title: "مدیریت State",
    course: "React حرفه‌ای",
    duration: "۴۶ دقیقه",
    progress: 0,
    status: "active",
    projectRequired: true,
  },
];

const PROJECTS: Project[] = [
  {
    id: "project-1",
    step: "توابع در JavaScript",
    course: "JavaScript از صفر تا پروژه",
    submittedAt: "۲ روز پیش",
    status: "approved",
    feedback: "ساختار پروژه خوبه و منطق توابع درست پیاده شده.",
  },
  {
    id: "project-2",
    step: "Object ها و متدهای آن‌ها",
    course: "JavaScript از صفر تا پروژه",
    submittedAt: "۳ ساعت پیش",
    status: "review",
  },
  {
    id: "project-3",
    step: "Component Architecture",
    course: "React حرفه‌ای",
    submittedAt: "۵ روز پیش",
    status: "rejected",
    feedback: "ساختار کامپوننت‌ها نیاز به تفکیک بهتر دارد.",
  },
];

const CONFERENCES: Conference[] = [
  {
    id: "conference-1",
    step: "توابع در JavaScript",
    course: "JavaScript از صفر تا پروژه",
    status: "approved",
    submittedAt: "۴ روز پیش",
  },
  {
    id: "conference-2",
    step: "Object ها و متدهای آن‌ها",
    course: "JavaScript از صفر تا پروژه",
    status: "pending",
    submittedAt: "امروز",
  },
  {
    id: "conference-3",
    step: "Component Architecture",
    course: "React حرفه‌ای",
    status: "not-submitted",
  },
];

const stats = [
  {
    label: "استپ‌های میز",
    value: "۴",
    icon: Layers3,
  },
  {
    label: "تکمیل‌شده",
    value: "۱",
    icon: CheckCircle2,
  },
  {
    label: "نیازمند تمرین",
    value: "۱",
    icon: TriangleAlert,
  },
  {
    label: "پروژه‌ها",
    value: "۳",
    icon: FolderKanban,
  },
];

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getStepStatusLabel(status: StepStatus) {
  const labels: Record<StepStatus, string> = {
    active: "در حال یادگیری",
    completed: "تکمیل شده",
    "needs-work": "نیازمند تمرین",
    locked: "قفل شده",
  };

  return labels[status];
}

function getProjectStatus(status: ProjectStatus) {
  const data: Record<
    ProjectStatus,
    {
      label: string;
      className: string;
      icon: LucideIcon;
    }
  > = {
    approved: {
      label: "تأیید شده",
      className: "border-emerald-400/15 bg-emerald-400/7 text-emerald-300",
      icon: CheckCircle2,
    },
    review: {
      label: "در حال بررسی",
      className: "border-amber-400/15 bg-amber-400/7 text-amber-300",
      icon: Clock3,
    },
    rejected: {
      label: "رد شده",
      className: "border-red-400/15 bg-red-400/7 text-red-300",
      icon: XCircle,
    },
  };

  return data[status];
}

function getConferenceStatus(status: ConferenceStatus) {
  const data: Record<
    ConferenceStatus,
    {
      label: string;
      className: string;
      icon: LucideIcon;
    }
  > = {
    approved: {
      label: "تأیید شده",
      className: "border-emerald-400/15 bg-emerald-400/7 text-emerald-300",
      icon: CheckCircle2,
    },
    pending: {
      label: "در حال بررسی",
      className: "border-amber-400/15 bg-amber-400/7 text-amber-300",
      icon: Clock3,
    },
    "not-submitted": {
      label: "ارسال نشده",
      className: "border-white/8 bg-white/4 text-white/45",
      icon: Mic,
    },
  };

  return data[status];
}

export default function StudyDeskPage() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "projects" | "conferences"
  >("overview");

  const [selectedStep, setSelectedStep] = useState<StudyStep | null>(
    STUDY_STEPS[1],
  );

  const [showProjectModal, setShowProjectModal] = useState(false);

  const [showConferenceModal, setShowConferenceModal] = useState(false);

  const [projectFile, setProjectFile] = useState<File | null>(null);

  const [conferenceFile, setConferenceFile] = useState<File | null>(null);

  const completedSteps = useMemo(
    () => STUDY_STEPS.filter((step) => step.status === "completed").length,
    [],
  );

  const averageProgress = useMemo(() => {
    if (!STUDY_STEPS.length) return 0;

    return Math.round(
      STUDY_STEPS.reduce((sum, step) => sum + step.progress, 0) /
        STUDY_STEPS.length,
    );
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#07090d] text-white">
      {/* Background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 top-0 size-[420px] rounded-full bg-cyan-500/6 blur-[130px]" />
        <div className="absolute -left-40 top-[35%] size-[360px] rounded-full bg-blue-600/5 blur-[120px]" />
        <div className="absolute bottom-0 right-[25%] size-[300px] rounded-full bg-cyan-400/4 blur-[110px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-5 flex items-center gap-2 text-[11px] text-white/40 sm:mb-7">
          <Link href="/" className="transition-colors hover:text-white">
            خانه
          </Link>

          <ChevronLeft className="size-3 text-white/20" />

          <span className="text-white/70">میز مطالعه</span>
        </nav>

        {/* Hero */}
        <section className="relative overflow-hidden py-8 sm:py-12 lg:py-16">
          <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
            <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              میز مطالعه
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/50 sm:text-[15px]">
              اینجا جاییه که استپ‌های مهمت رو جمع می‌کنی، تمرین می‌کنی، پروژه
              می‌فرستی و مسیر پیشرفتت رو قدم‌به‌قدم دنبال می‌کنی.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="group inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-300 px-5 text-xs font-bold text-black transition hover:bg-cyan-200 active:scale-[0.98]"
              >
                <BookOpen className="size-4" />
                ادامه مطالعه
                <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-1" />
              </button>

              <div className="flex items-center gap-2 rounded-xl border border-white/9 bg-white/5 px-4 py-2.5">
                <div className="flex size-7 items-center justify-center rounded-lg bg-white/7">
                  <Target className="size-3.5 text-cyan-300" />
                </div>

                <div className="text-right">
                  <p className="text-[9px] text-white/35">پیشرفت میز</p>

                  <p className="mt-0.5 text-xs font-bold text-white">
                    {averageProgress}٪
                  </p>
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="mt-8 grid w-full max-w-xl grid-cols-2 gap-2 sm:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/8 bg-white/5 px-3 py-3 text-right backdrop-blur-xl"
                  >
                    <Icon className="size-4 text-white/45" />

                    <p className="mt-3 text-lg font-black">{stat.value}</p>

                    <p className="mt-0.5 text-[9px] text-white/35">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mobile Bucket */}
        <section className="mt-4 overflow-hidden rounded-[26px] border border-white/8 bg-[#10141b]/80 lg:hidden">
          <div className="scale-[0.82] sm:scale-100">
            <Bucket />
          </div>
        </section>

        <div className="mt-5 flex justify-center">
          <div className="flex w-fit max-w-full overflow-x-auto rounded-2xl border border-white/9 bg-[#10141b]/80 p-1.5 backdrop-blur-xl">
            {[
              {
                id: "overview" as const,
                label: "میز من",
                icon: Layers3,
              },
              {
                id: "projects" as const,
                label: "پروژه‌ها",
                icon: FolderKanban,
              },
              {
                id: "conferences" as const,
                label: "کنفرانس‌ها",
                icon: Mic,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-[11px] font-medium transition sm:min-w-[130px]",
                    active
                      ? "bg-white/10 text-white shadow-sm"
                      : "text-white/40 hover:bg-white/6 hover:text-white/75",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              transition={{
                duration: 0.25,
              }}
              className="mt-5 space-y-5"
            >
              {/* Current issue */}
              {selectedStep?.issue && (
                <section className="relative overflow-hidden rounded-[24px] border border-amber-300/12 bg-[#17140e] p-5 backdrop-blur-xl sm:p-6">
                  <div className="absolute right-0 top-0 size-40 rounded-full bg-amber-300/6 blur-[70px]" />

                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/12 bg-amber-300/8">
                        <TriangleAlert className="size-5 text-amber-300" />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-amber-300/70">
                            Attention
                          </span>

                          <span className="text-white/20">•</span>

                          <span className="text-[10px] text-white/40">
                            {selectedStep.title}
                          </span>
                        </div>

                        <h2 className="mt-1.5 text-sm font-bold">
                          این استپ هنوز جای تمرین داره
                        </h2>

                        <p className="mt-1.5 max-w-2xl text-[11px] leading-6 text-white/45">
                          {selectedStep.issue}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-300/12 bg-amber-300/8 px-4 text-[10px] font-bold text-amber-200 transition hover:bg-amber-300/12"
                    >
                      <RotateCcw className="size-3.5" />
                      تمرین دوباره
                    </button>
                  </div>
                </section>
              )}

              {/* Steps + Folder */}
              <section className="grid gap-5 xl:grid-cols-[1fr_330px]">
                {/* Steps */}
                <div className="rounded-[26px] border border-white/9 bg-[#10141b]/80 p-4 backdrop-blur-2xl sm:p-5">
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Layers3 className="size-4 text-cyan-300" />

                        <h2 className="text-base font-black">
                          استپ‌های میز مطالعه
                        </h2>
                      </div>

                      <p className="mt-1 text-[10px] text-white/35">
                        استپ‌هایی که برای تمرین انتخاب کردی
                      </p>
                    </div>

                    <span className="rounded-full border border-white/8 bg-white/5 px-3 py-1.5 text-[9px] text-white/45">
                      {STUDY_STEPS.length} استپ
                    </span>
                  </div>

                  <div className="space-y-2">
                    {STUDY_STEPS.map((step, index) => {
                      const active = selectedStep?.id === step.id;

                      const statusColor =
                        step.status === "completed"
                          ? "text-emerald-300"
                          : step.status === "needs-work"
                            ? "text-amber-300"
                            : "text-cyan-300";

                      return (
                        <motion.button
                          key={step.id}
                          type="button"
                          onClick={() => setSelectedStep(step)}
                          whileHover={{
                            x: -3,
                          }}
                          whileTap={{
                            scale: 0.995,
                          }}
                          className={cn(
                            "group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border p-3 text-right transition",
                            active
                              ? "border-cyan-300/15 bg-cyan-300/7"
                              : "border-white/7 bg-white/4 hover:border-white/12 hover:bg-white/6",
                          )}
                        >
                          <div
                            className={cn(
                              "flex size-10 shrink-0 items-center justify-center rounded-xl border text-[10px] font-black",
                              active
                                ? "border-cyan-300/15 bg-cyan-300/9 text-cyan-300"
                                : "border-white/8 bg-white/5 text-white/40",
                            )}
                          >
                            {String(step.number).padStart(2, "0")}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="truncate text-xs font-bold text-white/90">
                                {step.title}
                              </h3>

                              {step.status === "completed" && (
                                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-300" />
                              )}
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-white/30">
                              <span>{step.course}</span>

                              <span className="flex items-center gap-1">
                                <Clock3 className="size-3" />
                                {step.duration}
                              </span>
                            </div>

                            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/8">
                              <motion.div
                                initial={{
                                  width: 0,
                                }}
                                animate={{
                                  width: `${step.progress}%`,
                                }}
                                transition={{
                                  duration: 0.8,
                                  delay: index * 0.08,
                                }}
                                className={cn(
                                  "h-full rounded-full",
                                  step.status === "completed"
                                    ? "bg-emerald-300"
                                    : step.status === "needs-work"
                                      ? "bg-amber-300"
                                      : "bg-cyan-300",
                                )}
                              />
                            </div>
                          </div>

                          <div className="hidden shrink-0 text-left sm:block">
                            <span
                              className={cn(
                                "text-[9px] font-medium",
                                statusColor,
                              )}
                            >
                              {getStepStatusLabel(step.status)}
                            </span>

                            <p className="mt-1 text-[9px] text-white/25">
                              {step.progress}٪
                            </p>
                          </div>

                          <ChevronLeft className="size-4 shrink-0 text-white/20 transition group-hover:text-white/50" />
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-dashed border-white/10 bg-white/4 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-white/6">
                        <Plus className="size-3.5 text-white/35" />
                      </div>

                      <div>
                        <p className="text-[10px] font-medium text-white/55">
                          استپ جدید اضافه کن
                        </p>

                        <p className="mt-0.5 text-[8px] text-white/25">
                          از صفحه دوره‌ها استپ‌ها را وارد میز کن
                        </p>
                      </div>
                    </div>

                    <span className="text-[9px] text-white/25">بعداً</span>
                  </div>
                </div>

                {/* Confidential Folder */}
                <div className="relative xl:mt-14">
                  <div className="relative flex min-h-[500px] items-center justify-center px-6 py-4 sm:px-5 sm:py-5">
                    <ConfidentialFolder
                      title="Study Desk"
                      subtitle="Your private learning room."
                      badge="DESK / 001"
                      message="اینجا جاییه که مسیر یادگیریت رو جدی دنبال می‌کنی؛ تمرین، پروژه، بازخورد و کنفرانس."
                      punchline="Learn. Build. Submit. Improve."
                      stage={false}
                      width={270}
                      height={338}
                    />
                  </div>
                </div>
              </section>

              {/* Selected step detail */}
              {selectedStep && (
                <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
                  <div className="rounded-[26px] border border-white/9 bg-[#10141b]/80 p-5 backdrop-blur-2xl sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-300/70">
                          Current step
                        </span>

                        <h2 className="mt-2 text-xl font-black tracking-tight">
                          {selectedStep.title}
                        </h2>

                        <p className="mt-1.5 text-[11px] text-white/35">
                          {selectedStep.course}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "w-fit rounded-full border px-3 py-1.5 text-[9px]",
                          selectedStep.status === "completed"
                            ? "border-emerald-400/15 bg-emerald-400/7 text-emerald-300"
                            : selectedStep.status === "needs-work"
                              ? "border-amber-400/15 bg-amber-400/7 text-amber-300"
                              : "border-cyan-400/15 bg-cyan-400/7 text-cyan-300",
                        )}
                      >
                        {getStepStatusLabel(selectedStep.status)}
                      </span>
                    </div>

                    <div className="mt-7">
                      <div className="mb-2 flex items-center justify-between text-[9px]">
                        <span className="text-white/30">پیشرفت</span>

                        <span className="font-bold text-white/65">
                          {selectedStep.progress}٪
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/8">
                        <motion.div
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width: `${selectedStep.progress}%`,
                          }}
                          className="h-full rounded-full bg-gradient-to-l from-cyan-300 to-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-7 grid gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan-300 text-[10px] font-bold text-black transition hover:bg-cyan-200"
                      >
                        <Play className="size-3.5 fill-current" />
                        ادامه استپ
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowProjectModal(true)}
                        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/9 bg-white/5 text-[10px] font-medium text-white/70 transition hover:bg-white/8 hover:text-white"
                      >
                        <Upload className="size-3.5" />
                        ارسال پروژه
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowConferenceModal(true)}
                        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/9 bg-white/5 text-[10px] font-medium text-white/70 transition hover:bg-white/8 hover:text-white"
                      >
                        <Mic className="size-3.5" />
                        ارائه کنفرانس
                      </button>
                    </div>
                  </div>

                  {/* Step tools */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        icon: Video,
                        label: "ویدیوهای استپ",
                        value: "۱۲",
                      },
                      {
                        icon: FileCode2,
                        label: "منابع",
                        value: "۸",
                      },
                      {
                        icon: Code2,
                        label: "پروژه",
                        value: selectedStep.projectRequired ? "دارد" : "ندارد",
                      },
                      {
                        icon: Mic,
                        label: "کنفرانس",
                        value: "آماده",
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-white/8 bg-[#10141b]/80 p-4 backdrop-blur-xl"
                        >
                          <Icon className="size-4 text-white/40" />

                          <p className="mt-5 text-[10px] text-white/35">
                            {item.label}
                          </p>

                          <p className="mt-1 text-sm font-bold text-white/80">
                            {item.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Progress */}
              <section className="rounded-[26px] border border-white/9 bg-[#10141b]/80 p-5 backdrop-blur-2xl sm:p-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap className="size-4 text-cyan-300" />

                      <h2 className="text-sm font-black">وضعیت کلی مسیر</h2>
                    </div>

                    <p className="mt-1.5 text-[10px] text-white/35">
                      از استپ‌های انتخاب‌شده، {completedSteps} مورد را کامل
                      کردی.
                    </p>
                  </div>

                  <div className="w-full max-w-xl">
                    <div className="mb-2 flex items-center justify-between text-[9px]">
                      <span className="text-white/30">پیشرفت کلی</span>

                      <span className="font-bold text-cyan-300">
                        {averageProgress}٪
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/8">
                      <motion.div
                        initial={{
                          width: 0,
                        }}
                        animate={{
                          width: `${averageProgress}%`,
                        }}
                        transition={{
                          duration: 1,
                        }}
                        className="h-full rounded-full bg-gradient-to-l from-cyan-300 via-blue-500 to-blue-600"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* PROJECTS */}
          {activeTab === "projects" && (
            <motion.section
              key="projects"
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              className="mt-5 rounded-[26px] border border-white/9 bg-[#10141b]/80 p-4 backdrop-blur-2xl sm:p-6"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <FolderKanban className="size-4 text-cyan-300" />

                    <h2 className="text-base font-black">پروژه‌های من</h2>
                  </div>

                  <p className="mt-1 text-[10px] text-white/35">
                    پروژه‌های استپ‌ها را از اینجا ارسال و پیگیری کن.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProjectModal(true)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 text-[10px] font-bold text-black transition hover:bg-cyan-200"
                >
                  <Plus className="size-3.5" />
                  ارسال پروژه
                </button>
              </div>

              <div className="mt-6 space-y-2">
                {PROJECTS.map((project) => {
                  const status = getProjectStatus(project.status);

                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={project.id}
                      className="rounded-2xl border border-white/8 bg-white/4 p-4 transition hover:border-white/12 hover:bg-white/5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/6">
                            <Code2 className="size-4 text-white/40" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-xs font-bold text-white/85">
                              {project.step}
                            </h3>

                            <p className="mt-1 text-[9px] text-white/30">
                              {project.course} • {project.submittedAt}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px]",
                            status.className,
                          )}
                        >
                          <StatusIcon className="size-3" />
                          {status.label}
                        </span>
                      </div>

                      {project.feedback && (
                        <div className="mt-3 rounded-xl border border-white/7 bg-black/20 px-3 py-2.5 text-[9px] leading-5 text-white/40">
                          <span className="text-white/60">بازخورد:</span>{" "}
                          {project.feedback}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* CONFERENCES */}
          {activeTab === "conferences" && (
            <motion.section
              key="conferences"
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              className="mt-5 rounded-[26px] border border-white/9 bg-[#10141b]/80 p-4 backdrop-blur-2xl sm:p-6"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Mic className="size-4 text-cyan-300" />

                  <h2 className="text-base font-black">کنفرانس‌های صوتی</h2>
                </div>

                <p className="mt-1 text-[10px] text-white/35">
                  برای استپ‌هایی که نیاز به ارائه دارند، صدات رو ارسال کن.
                </p>
              </div>

              <div className="mt-6 grid gap-3 lg:grid-cols-2">
                {CONFERENCES.map((conference) => {
                  const status = getConferenceStatus(conference.status);

                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={conference.id}
                      className="group rounded-2xl border border-white/8 bg-white/4 p-4 transition hover:border-white/12 hover:bg-white/5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300/8 text-cyan-300">
                            <Headphones className="size-4" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-xs font-bold text-white/85">
                              {conference.step}
                            </h3>

                            <p className="mt-1 text-[9px] text-white/30">
                              {conference.course}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[8px]",
                            status.className,
                          )}
                        >
                          <StatusIcon className="size-3" />
                          {status.label}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/7 pt-3">
                        <span className="text-[9px] text-white/25">
                          {conference.submittedAt ?? "هنوز ارائه نشده"}
                        </span>

                        <button
                          type="button"
                          onClick={() => setShowConferenceModal(true)}
                          className="flex h-8 items-center gap-1.5 rounded-lg bg-white/6 px-3 text-[9px] font-medium text-white/55 transition hover:bg-cyan-300 hover:text-black"
                        >
                          <Mic className="size-3" />

                          {conference.status === "not-submitted"
                            ? "ارسال ارائه"
                            : "مشاهده"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* PROJECT MODAL */}
      <AnimatePresence>
        {showProjectModal && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6"
            onClick={() => setShowProjectModal(false)}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 30,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 20,
                scale: 0.98,
              }}
              transition={{
                duration: 0.25,
              }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#11161e] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.6)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-cyan-300/70">
                    Project submission
                  </span>

                  <h2 className="mt-2 text-lg font-black">ارسال پروژه</h2>

                  <p className="mt-1 text-[10px] leading-5 text-white/40">
                    پروژه استپ را انتخاب کن و برای بررسی ارسالش کن.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="flex size-9 items-center justify-center rounded-xl bg-white/6 text-white/45 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-6">
                <label className="text-[10px] text-white/45">استپ</label>

                <div className="mt-2 rounded-xl border border-white/9 bg-white/5 px-3 py-3 text-xs text-white/75">
                  {selectedStep?.title ?? "انتخاب استپ"}
                </div>
              </div>

              <label className="mt-5 block cursor-pointer rounded-2xl border border-dashed border-white/12 bg-white/4 p-8 text-center transition hover:border-cyan-300/20 hover:bg-cyan-300/3">
                <input
                  type="file"
                  className="hidden"
                  onChange={(event) =>
                    setProjectFile(event.target.files?.[0] ?? null)
                  }
                />

                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/7">
                  <Upload className="size-5 text-white/40" />
                </div>

                <p className="mt-3 text-xs font-medium text-white/70">
                  {projectFile ? projectFile.name : "فایل پروژه را انتخاب کن"}
                </p>

                <p className="mt-1 text-[9px] text-white/30">
                  ZIP / RAR / Git repository
                </p>
              </label>

              <button
                type="button"
                onClick={() => setShowProjectModal(false)}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 text-xs font-bold text-black transition hover:bg-cyan-200"
              >
                <Send className="size-3.5" />
                ارسال برای بررسی
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONFERENCE MODAL */}
      <AnimatePresence>
        {showConferenceModal && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6"
            onClick={() => setShowConferenceModal(false)}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 30,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 20,
                scale: 0.98,
              }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#11161e] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.6)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-cyan-300/70">
                    Voice conference
                  </span>

                  <h2 className="mt-2 text-lg font-black">ارائه کنفرانس</h2>

                  <p className="mt-1 text-[10px] leading-5 text-white/40">
                    درباره چیزی که در این استپ یاد گرفتی صحبت کن.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowConferenceModal(false)}
                  className="flex size-9 items-center justify-center rounded-xl bg-white/6 text-white/45 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-6 rounded-2xl border border-cyan-300/12 bg-cyan-300/6 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-300/9">
                    <Mic className="size-4 text-cyan-300" />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-white/80">
                      {selectedStep?.title}
                    </p>

                    <p className="mt-1 text-[9px] text-white/30">
                      ارائه صوتی این استپ
                    </p>
                  </div>
                </div>
              </div>

              <label className="mt-4 block cursor-pointer rounded-2xl border border-dashed border-white/12 bg-white/4 p-8 text-center transition hover:border-cyan-300/20 hover:bg-cyan-300/3">
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(event) =>
                    setConferenceFile(event.target.files?.[0] ?? null)
                  }
                />

                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-cyan-300/8">
                  <Headphones className="size-5 text-cyan-300" />
                </div>

                <p className="mt-3 text-xs font-medium text-white/70">
                  {conferenceFile
                    ? conferenceFile.name
                    : "فایل صوتی را انتخاب کن"}
                </p>

                <p className="mt-1 text-[9px] text-white/30">MP3 / WAV / M4A</p>
              </label>

              <button
                type="button"
                onClick={() => setShowConferenceModal(false)}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 text-xs font-bold text-black transition hover:bg-cyan-200"
              >
                <Send className="size-3.5" />
                ارسال کنفرانس
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
