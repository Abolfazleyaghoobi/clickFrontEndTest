"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FiLogOut, FiAlertCircle } from "react-icons/fi";

import ProfileHeader from "./_components/profile-header/ProfileHeader";
import TopProjectsSection from "./_components/projects/TopProjectsSection";
import AchievementsCabinet from "./_components/achievements/AchievementsCabinet";
import AccountToken from "./_components/account-token/AccountToken";
import StepBalanceCard from "./_components/step-balance/StepBalanceCard";
import ProfileStatus from "./_components/profile-status";

import { resolveStyle } from "./_components/certificates/icon-map";
import type {
  BackendCertificate,
  BackendProject,
  BackendUser,
} from "./api/profile.api";
import type { Certificate, ProfileData, Project } from "./_types/profile";

import {
  getProfile,
  getPublicProfile,
  logout,
  resolveAssetUrl,
  UserNotFoundError,
} from "./api/profile.api";

const PROJECT_PLACEHOLDER = "/images/project-placeholder.svg";

// Map backend project fields to the existing public-profile project card shape.
function mapProject(project: BackendProject): Project {
  return {
    id: String(project.id),
    title: project.title,
    description: project.description,
    imageUrl: PROJECT_PLACEHOLDER,
    tags: [],
    href: project.project_url,
  };
}

function mapCertificate(cert: BackendCertificate): Certificate {
  const type = cert.certificateType;
  const style = resolveStyle(type.key, type.iconKey, type.color);

  return {
    id: String(type.id),
    key: type.key,
    title: type.title,
    icon: style.icon,
    letter: style.letter,
    color: style.color,
    bg: style.bg,
    border: style.border,
  };
}

function mapProfile(
  user: BackendUser,
  accountToken: string | null,
): ProfileData {
  return {
    name: user.profile?.display_name || user.username,
    username: user.username,
    bio: user.profile?.bio || "",
    avatarUrl: resolveAssetUrl(user.profile?.avatar_url),
    bannerUrl: resolveAssetUrl(user.profile?.banner_url),
    githubUrl: user.profile?.github_url || null,
    portfolioUrl: user.profile?.portolio_url || null,
    level: user.level ?? 0,
    xp: user.xp ?? 0,
    xpToNextLevel: user.xp_to_next_level ?? 0,
    stepBalance: user.step_balance ?? 0,
    accountToken,
    certificates: Array.isArray(user.certificates)
      ? user.certificates.map(mapCertificate)
      : [],
    projects: Array.isArray(user.projects) ? user.projects.map(mapProject) : [],
    achievements: [],
  };
}

export default function ProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const username = params.username;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [stepBalances, setStepBalances] = useState<{
    green: number;
    purple: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);

  /* ----- Logout state ----- */
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchProfile() {
      setIsLoading(true);
      setError("");
      setIsNotFound(false);
      setProfile(null);
      setIsOwner(false);
      setStepBalances(null);

      try {
        const user = await getPublicProfile(username);
        if (!isMounted) return;

        if (!user) {
          setIsNotFound(true);
          return;
        }

        const currentUser = await getProfile().catch(() => null);
        if (!isMounted) return;

        const owner = Boolean(
          currentUser && String(currentUser.id) === String(user.id),
        );

        setIsOwner(owner);
        const ownerProfile = owner ? currentUser : null;
        setStepBalances(
          ownerProfile
            ? {
                green: Number(ownerProfile.step_balance_green) || 0,
                purple: Number(ownerProfile.step_balance_purple) || 0,
              }
            : null,
        );
        setProfile(
          mapProfile(user, ownerProfile?.AccountToken?.token_Raw || null),
        );
      } catch (err) {
        if (!isMounted) return;

        if (err instanceof UserNotFoundError) {
          setIsNotFound(true);
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "دریافت اطلاعات پروفایل با خطا مواجه شد.",
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (username) void fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [username]);

  /* ----- Logout handler ----- */
  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      router.replace("/");
      router.refresh();
    } catch (err) {
      setLogoutError(
        err instanceof Error
          ? err.message
          : "خروج از حساب انجام نشد. دوباره تلاش کنید.",
      );
      setIsLoggingOut(false);
    }
  }

  if (isLoading) {
    return (
      <>
        <style jsx global>{`
          @font-face {
            font-family: "Tiny5 Duo";
            src: url("/fonts/Geist,Tiny5_Duo/Tiny5_Duo/Tiny5Duo-VariableFont_BLED,JITT,ROND,wdth,wght.ttf")
              format("truetype");
            font-weight: 100 900;
            font-style: normal;
            font-display: swap;
          }
        `}</style>
        <main className="flex min-h-dvh items-center justify-center overflow-hidden bg-[#041126] px-4">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 animate-pulse bg-[#38bdf8]" />
            <span
              className="text-[11px] tracking-[0.2em] text-[#8ba0c2]"
              style={{ fontFamily: "'Tiny5 Duo', monospace" }}
            >
              LOADING PROFILE
            </span>
          </div>
        </main>
      </>
    );
  }

  if (isNotFound || error || !profile) {
    // اگر خطا مربوط به «کاربر پیدا نشد» باشد، صفحه not-found نشان بده
    const lowerError = (error || "").toLowerCase();
    const isUserNotFound =
      isNotFound ||
      lowerError.includes("not found") ||
      lowerError.includes("پیدا نشد") ||
      lowerError.includes("وجود ندارد") ||
      lowerError.includes("no user") ||
      lowerError.includes("user not found") ||
      lowerError.includes("404");

    if (isUserNotFound) {
      return <ProfileStatus variant="not-found" />;
    }

    return (
      <ProfileStatus
        variant="error"
        errorMessage={error || undefined}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 pb-8 pt-5 sm:px-6 sm:pb-16 sm:pt-0 md:pt-20">
      <ProfileHeader
        name={profile.name}
        username={profile.username}
        bio={profile.bio}
        avatarUrl={profile.avatarUrl}
        bannerUrl={profile.bannerUrl}
        githubUrl={profile.githubUrl}
        portfolioUrl={profile.portfolioUrl}
        level={profile.level}
        certificates={profile.certificates}
        isOwner={isOwner}
      />

      {isOwner && stepBalances && (
        <StepBalanceCard
          green={stepBalances.green}
          purple={stepBalances.purple}
        />
      )}

      {profile.projects.length > 0 && (
        <TopProjectsSection projects={profile.projects} />
      )}
      {profile.achievements.length > 0 && (
        <AchievementsCabinet achievements={profile.achievements} />
      )}
      {isOwner && profile.accountToken && (
        <AccountToken token={profile.accountToken} />
      )}

      {/* ----- Logout section (only for owner) ----- */}
      {isOwner && (
        <section className="mt-2 rounded-2xl border border-[#16305e] bg-white/[0.02] p-5 sm:mt-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white sm:text-base">
                خروج از حساب
              </h2>
              <p className="mt-1 text-[11px] leading-6 text-[#8ba0c2] sm:text-xs">
                با خروج از حساب، نشست فعلی شما پایان می‌یابد و برای دسترسی
                دوباره باید وارد شوید.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              disabled={isLoggingOut}
              className="group inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/[0.08] px-5 text-sm font-semibold text-red-300 transition-all duration-200 hover:border-red-400/60 hover:bg-red-500/[0.14] hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiLogOut size={16} />
              خروج از حساب
            </button>
          </div>

          {logoutError && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-3.5 py-2.5 text-xs leading-6 text-red-300"
            >
              <FiAlertCircle size={14} className="mt-0.5 shrink-0" />
              {logoutError}
            </p>
          )}
        </section>
      )}

      {/* ----- Logout confirmation dialog ----- */}
      {showLogoutConfirm && (
        <div
          dir="rtl"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <button
            type="button"
            aria-label="بستن"
            onClick={() => {
              if (!isLoggingOut) setShowLogoutConfirm(false);
            }}
            className="absolute inset-0 cursor-default"
          />

          <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#16305e] bg-[#041126] text-white shadow-[0_25px_60px_rgba(0,0,0,0.5)]">
            <div className="border-b border-[#16305e] px-5 py-4">
              <h2
                id="logout-dialog-title"
                className="text-sm font-bold sm:text-base"
              >
                خروج از حساب کاربری
              </h2>
              <p className="mt-1 text-[11px] leading-6 text-[#8ba0c2]">
                آیا مطمئنی می‌خواهی از حساب خودت خارج شوی؟
              </p>
            </div>

            <div className="flex items-center gap-2 px-5 py-4">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                disabled={isLoggingOut}
                className="h-10 flex-1 cursor-pointer rounded-xl border border-[#16305e] px-4 text-xs text-[#8ba0c2] transition-colors duration-200 hover:border-[#1769ff] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769ff]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={isLoggingOut}
                className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500/90 px-4 text-xs font-semibold text-white transition-colors duration-200 hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? (
                  <>
                    <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    در حال خروج...
                  </>
                ) : (
                  <>
                    <FiLogOut size={14} />
                    بله، خارج شو
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
