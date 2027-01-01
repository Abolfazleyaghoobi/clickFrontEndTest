"use client";

import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { FiEdit3 } from "react-icons/fi";
import type { Certificate, ProfileData } from "../../_types/profile";
import ProfileBanner from "./ProfileBanner";
import ProfileAvatar from "./ProfileAvatar";

type ProfileHeaderProps = Pick<
  ProfileData,
  | "name"
  | "username"
  | "bio"
  | "avatarUrl"
  | "bannerUrl"
  | "githubUrl"
  | "portfolioUrl"
  | "level"
  | "certificates"
> & {
  isOwner: boolean;
};

export default function ProfileHeader({
  name,
  username,
  bio,
  avatarUrl,
  bannerUrl,
  githubUrl,
  portfolioUrl,
  level,
  certificates,
  isOwner,
}: ProfileHeaderProps) {
  const settingsHref = `/profile/${encodeURIComponent(username)}/settings`;

  const hasGithub = Boolean(githubUrl?.trim());
  const hasPortfolio = Boolean(portfolioUrl?.trim());

  return (
    <section>
      <div className="relative z-0 mb-5">
        <ProfileBanner bannerUrl={bannerUrl} />

        <Link
          href="/"
          className="
            absolute right-3 top-3 z-10
            inline-flex items-center gap-1.5
            rounded-lg border border-border
            bg-navy px-3 py-1.5
            text-sm font-medium text-muted
            shadow-lg shadow-black/10
            transition-all duration-200
            hover:border-blue/40 hover:bg-navy-dark hover:text-white
            active:scale-95
          "
        >
          <span className="text-base leading-none">←</span>
          <span>خانه</span>
        </Link>
      </div>

      <div className="relative z-10 flex items-end gap-3 px-1 pb-3 sm:gap-6 sm:px-2 sm:pb-5">
        <div className="relative z-10 -mt-11 shrink-0 sm:-mt-14">
          <ProfileAvatar avatarUrl={avatarUrl} name={name} level={level} />
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-end gap-3 pb-1 sm:flex-nowrap sm:justify-between sm:pb-2">
          <h1 className="min-w-0 break-words text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {name}
          </h1>

          <div className="hidden shrink-0 flex-wrap items-center gap-2 sm:flex">
            {isOwner && (
              <Link
                href={settingsHref}
                className="
                  inline-flex h-9 items-center justify-center gap-2
                  rounded-lg border border-blue/30
                  bg-blue/10 px-3
                  text-sm font-medium text-blue
                  transition-all duration-200
                  hover:border-blue/50 hover:bg-blue/20
                  active:scale-95
                "
              >
                <FiEdit3 className="h-4 w-4" />
                <span>ویرایش پروفایل</span>
              </Link>
            )}

            {hasGithub && (
              <a
                href={githubUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex h-9 items-center gap-2
                  rounded-lg border border-border
                  bg-navy px-3
                  text-sm font-medium text-muted
                  transition-all duration-200
                  hover:border-blue/40 hover:bg-navy-dark hover:text-white
                  active:scale-95
                "
              >
                <FaGithub className="h-4 w-4" />
                <span>GitHub</span>
              </a>
            )}

            {hasPortfolio && (
              <a
                href={portfolioUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex h-9 items-center
                  rounded-lg border border-border
                  bg-navy px-3.5
                  text-sm font-medium text-muted
                  transition-all duration-200
                  hover:border-blue/40 hover:bg-navy-dark hover:text-white
                  active:scale-95
                "
              >
                Portfolio
              </a>
            )}
          </div>
        </div>
      </div>

      {bio?.trim() && (
        <div className="px-1 pb-3 sm:px-2 sm:pb-4">
          <p className="max-w-2xl break-words text-sm leading-7 text-foreground/70">
            {bio}
          </p>
        </div>
      )}

      <div className="flex flex-col items-start gap-2 px-1 pb-4 sm:hidden">
        {isOwner && (
          <Link
            href={settingsHref}
            className="
              inline-flex h-10 w-full items-center justify-center gap-2
              rounded-xl border border-blue/30
              bg-blue/10 px-4
              text-sm font-medium text-blue
              transition-all duration-200
              hover:border-blue/50 hover:bg-blue/20
              active:scale-[0.98]
            "
          >
            <FiEdit3 className="h-4 w-4" />
            <span>ویرایش پروفایل</span>
          </Link>
        )}

        {(hasGithub || hasPortfolio) && (
          <div className="flex w-full items-center gap-2">
            {hasGithub && (
              <a
                href={githubUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-2
                  rounded-xl border border-border
                  bg-navy px-3
                  text-sm font-medium text-muted
                  transition-all duration-200
                  hover:border-blue/40 hover:bg-navy-dark hover:text-white
                  active:scale-[0.98]
                "
              >
                <FaGithub className="h-4 w-4 shrink-0" />
                <span>GitHub</span>
              </a>
            )}

            {hasPortfolio && (
              <a
                href={portfolioUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex h-10 min-w-0 flex-1 items-center justify-center
                  rounded-xl border border-border
                  bg-navy px-3
                  text-sm font-medium text-muted
                  transition-all duration-200
                  hover:border-blue/40 hover:bg-navy-dark hover:text-white
                  active:scale-[0.98]
                "
              >
                Portfolio
              </a>
            )}
          </div>
        )}
      </div>

      {certificates.length > 0 && (
        <div className="border-b border-border px-1 pb-5 sm:px-2">
          <ToolkitRow certificates={certificates} />
        </div>
      )}
    </section>
  );
}

/* ---------- Toolkit (certificates) ---------- */

interface ToolkitRowProps {
  certificates: Certificate[];
}

function ToolkitRow({ certificates }: ToolkitRowProps) {
  if (certificates.length === 0) return null;

  return (
    <>
      <style jsx global>{`
        .certificate-badge .certificate-letter {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 200ms ease;
          will-change: transform;
        }

        .certificate-badge:hover .certificate-letter {
          transform: scale(1.25);
        }
      `}</style>

      <div className="flex flex-wrap items-center gap-2">
        {certificates.map((certificate) => (
          <ToolkitBadge key={certificate.id} certificate={certificate} />
        ))}
      </div>
    </>
  );
}

interface ToolkitBadgeProps {
  certificate: Certificate;
}

function ToolkitBadge({ certificate }: ToolkitBadgeProps) {
  const { letter, icon: Icon, bg } = certificate;

  // دقیقاً همان گرادیان نمونه
  const background =
    bg ?? "linear-gradient(32deg, rgb(1,255,1), rgb(12,66,12))";

  return (
    <div
      title={certificate.title}
      className="certificate-badge"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "wheat",
        position: "relative",
        background,
        width: 36,
        height: 36,
        borderRadius: "50%",
        fontSize: "18px",
        fontFamily: "'Tiny5 Duo', monospace",
        lineHeight: 1,
        userSelect: "none",
        cursor: "pointer",
      }}
    >
      <span className="certificate-letter">
        {Icon ? (
          <Icon style={{ width: 16, height: 16, color: "wheat" }} />
        ) : (
          letter
        )}
      </span>
    </div>
  );
}
