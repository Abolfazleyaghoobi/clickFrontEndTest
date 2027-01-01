import { UserRound } from "lucide-react";

interface ProfileBannerProps {
  bannerUrl: string | null;
}

export default function ProfileBanner({ bannerUrl }: ProfileBannerProps) {
  return (
    <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-border bg-navy-dark sm:h-56">
      {bannerUrl ? (
        <img
          src={bannerUrl}
          alt="بنر پروفایل"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <>
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-navy-dark via-navy to-blue/40" />

          {/* Abstract shapes */}
          <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full border border-sky/10" />

          <div className="absolute -right-8 -top-32 h-80 w-80 rounded-full border border-sky/10" />

          <div className="absolute -right-16 -bottom-48 h-96 w-96 rounded-full bg-blue/10 blur-3xl" />

          <div className="absolute -left-20 -bottom-40 h-80 w-80 rounded-full border border-sky/10" />

          {/* Geometric detail */}
          <div className="absolute right-[20%] top-0 h-full w-px bg-gradient-to-b from-transparent via-sky/10 to-transparent" />

          <div className="absolute right-[40%] top-0 h-full w-px bg-gradient-to-b from-transparent via-sky/5 to-transparent" />

          {/* Avatar placeholder */}
          <UserRound
            className="absolute bottom-5 left-6 h-10 w-10 text-sky/60 sm:bottom-7 sm:left-8 sm:h-12 sm:w-12"
            strokeWidth={1}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}
