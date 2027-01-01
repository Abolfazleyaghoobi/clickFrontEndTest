"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AnimationEvent } from "react";

import {
  fetchLeaderboard,
  fetchMyLeaderboardRank,
} from "../_services/leaderboard";

import type { LeaderboardPeriod, LeaderboardUser } from "../_types/leaderboard";

import { getMetricUnit } from "../_utils/leaderboard";
import EmptySearchState from "./EmptySearchState";
import LeaderboardPodium from "./LeaderboardPodium";
import LeaderboardRow from "./LeaderboardRow";
import MyRankBar from "./MyRankBar";
import { getCurrentUserId } from "../../notifications/_services/notification.service";
import PeriodFilter from "./PeriodFilter";
import SearchBar from "./SearchBar";

interface LeaderboardListProps {
  currentUserId?: string;
}

interface LeaderboardResult {
  key: string;
  users: LeaderboardUser[];
  page: number;
  hasMore: boolean;
  failed: boolean;
}

type TransitionPhase = "idle" | "exit" | "enter";

const HIGHLIGHT_DURATION_MS = 1600;

export default function LeaderboardList({
  currentUserId,
}: LeaderboardListProps) {
  const [period, setPeriod] = useState<LeaderboardPeriod>("weekly");

  const [selectedPeriod, setSelectedPeriod] =
    useState<LeaderboardPeriod>("weekly");

  const [pendingPeriod, setPendingPeriod] = useState<LeaderboardPeriod | null>(
    null,
  );

  const [transitionPhase, setTransitionPhase] =
    useState<TransitionPhase>("idle");

  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  const [authenticatedUserId, setAuthenticatedUserId] = useState<
    string | undefined
  >();

  const resolvedCurrentUserId = currentUserId ?? authenticatedUserId;

  const [myRankResult, setMyRankResult] = useState<{
    key: string;
    user: LeaderboardUser;
    rank: number;
    users: LeaderboardUser[];
  } | null>(null);

  const [myRankFailureKey, setMyRankFailureKey] = useState<string | null>(null);

  const [pendingLocate, setPendingLocate] = useState(false);

  const myRankKey = `${period}:${resolvedCurrentUserId ?? ""}:${attempt}`;

  const currentMyRank = myRankResult?.key === myRankKey ? myRankResult : null;

  const myRankFailed = myRankFailureKey === myRankKey;

  const [result, setResult] = useState<LeaderboardResult | null>(null);

  const [loadingMoreKey, setLoadingMoreKey] = useState<string | null>(null);

  const [moreFailedKey, setMoreFailedKey] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadingMoreRef = useRef(false);

  const moreControllerRef = useRef<AbortController | null>(null);

  const requestKeyRef = useRef(`${period}:${attempt}`);

  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const requestKey = `${period}:${attempt}`;

  // Resolve authenticated user.
  useEffect(() => {
    if (currentUserId) return;

    let active = true;

    getCurrentUserId()
      .then((id) => {
        if (active) {
          setAuthenticatedUserId(id);
        }
      })
      .catch(() => {
        if (active) {
          setAuthenticatedUserId(undefined);
        }
      });

    return () => {
      active = false;
    };
  }, [currentUserId]);

  // Fetch current user's rank.
  useEffect(() => {
    if (!resolvedCurrentUserId) return;

    const controller = new AbortController();

    fetchMyLeaderboardRank(period, resolvedCurrentUserId, controller.signal)
      .then((rankResult) => {
        if (controller.signal.aborted) return;

        if (!rankResult) {
          setMyRankFailureKey(myRankKey);
          return;
        }

        setMyRankResult({
          key: myRankKey,
          user: rankResult.user,
          rank: rankResult.rank,
          users: rankResult.users,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setMyRankFailureKey(myRankKey);
        }
      });

    return () => controller.abort();
  }, [period, resolvedCurrentUserId, myRankKey]);

  // Fetch leaderboard.
  useEffect(() => {
    const controller = new AbortController();

    moreControllerRef.current?.abort();
    moreControllerRef.current = null;

    loadingMoreRef.current = false;

    fetchLeaderboard(period, 1, controller.signal)
      .then(({ users, hasMore }) => {
        if (controller.signal.aborted) return;

        setResult({
          key: requestKey,
          users,
          page: 1,
          hasMore,
          failed: false,
        });
      })
      .catch(() => {
        if (controller.signal.aborted) return;

        setResult({
          key: requestKey,
          users: [],
          page: 1,
          hasMore: false,
          failed: true,
        });
      });

    return () => {
      controller.abort();
      moreControllerRef.current?.abort();
    };
  }, [period, requestKey]);

  // Cleanup highlight timeout.
  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  // Handle period change.
  const handlePeriodChange = useCallback(
    (nextPeriod: LeaderboardPeriod) => {
      if (nextPeriod === selectedPeriod) return;

      setSelectedPeriod(nextPeriod);
      setPendingPeriod(nextPeriod);
      setSearchQuery("");

      if (transitionPhase !== "exit") {
        setTransitionPhase("exit");
      }
    },
    [selectedPeriod, transitionPhase],
  );

  // Handle animation completion.
  const handleTransitionEnd = useCallback(
    (event: AnimationEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;

      if (
        transitionPhase === "exit" &&
        event.animationName === "leaderboard-exit"
      ) {
        if (pendingPeriod) {
          requestKeyRef.current = `${pendingPeriod}:${attempt}`;

          setPeriod(pendingPeriod);
          setPendingPeriod(null);
        }

        setTransitionPhase("enter");
        return;
      }

      if (
        transitionPhase === "enter" &&
        event.animationName === "leaderboard-enter"
      ) {
        setTransitionPhase("idle");
      }
    },
    [transitionPhase, pendingPeriod, attempt],
  );

  const isLoading = result?.key !== requestKey;

  const users = isLoading ? [] : (result?.users ?? []);

  const hasMore = !isLoading && (result?.hasMore ?? false);

  const isLoadingMore = loadingMoreKey === requestKey;

  const moreFailed = moreFailedKey === requestKey;

  const unit = getMetricUnit(period);

  // Load more users.
  const loadMore = useCallback(async () => {
    if (
      !result ||
      result.key !== requestKey ||
      !result.hasMore ||
      result.failed ||
      loadingMoreRef.current
    ) {
      return;
    }

    loadingMoreRef.current = true;

    setLoadingMoreKey(requestKey);
    setMoreFailedKey(null);

    const controller = new AbortController();

    moreControllerRef.current = controller;

    const nextPage = result.page + 1;

    try {
      const { users: nextUsers, hasMore: nextHasMore } = await fetchLeaderboard(
        period,
        nextPage,
        controller.signal,
      );

      if (controller.signal.aborted || requestKeyRef.current !== requestKey) {
        return;
      }

      setResult((current) => {
        if (!current || current.key !== requestKey) {
          return current;
        }

        const existingIds = new Set(current.users.map((user) => user.id));

        const uniqueUsers = nextUsers.filter(
          (user) => !existingIds.has(user.id),
        );

        return {
          ...current,
          users: [...current.users, ...uniqueUsers],
          page: nextPage,
          hasMore: nextHasMore,
        };
      });
    } catch {
      if (!controller.signal.aborted && requestKeyRef.current === requestKey) {
        setMoreFailedKey(requestKey);
      }
    } finally {
      if (moreControllerRef.current === controller) {
        loadingMoreRef.current = false;
        moreControllerRef.current = null;

        setLoadingMoreKey((current) =>
          current === requestKey ? null : current,
        );
      }
    }
  }, [period, requestKey, result]);

  // Infinite scroll observer.
  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMore || isLoading || moreFailed) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, isLoading, isLoadingMore, loadMore, moreFailed]);

  // Search.
  const normalizedQuery = searchQuery.trim().toLowerCase().replace(/^@/, "");

  const isSearching = normalizedQuery.length > 0;

  const filteredUsers = isSearching
    ? users.filter((user) =>
        user.username.toLowerCase().includes(normalizedQuery),
      )
    : users;

  const topThree = isSearching ? [] : filteredUsers.slice(0, 3);

  const rest = isSearching ? filteredUsers : filteredUsers.slice(3);

  // Locate current user.
  const locateCurrentUser = useCallback(() => {
    if (!resolvedCurrentUserId || !currentMyRank) return;

    setSearchQuery("");

    setResult({
      key: requestKey,
      users: currentMyRank.users,
      page: Math.max(1, Math.ceil(currentMyRank.users.length / 20)),
      hasMore: false,
      failed: false,
    });

    setPendingLocate(true);
  }, [currentMyRank, requestKey, resolvedCurrentUserId]);

  // Scroll to current user.
  useEffect(() => {
    if (!pendingLocate || !resolvedCurrentUserId || searchQuery.trim()) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      const element = document.getElementById(
        `leaderboard-user-${resolvedCurrentUserId}`,
      );

      if (!element) {
        setPendingLocate(false);
        return;
      }

      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }

      setHighlightedId(resolvedCurrentUserId);

      highlightTimeoutRef.current = setTimeout(
        () => setHighlightedId(null),
        HIGHLIGHT_DURATION_MS,
      );

      setPendingLocate(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [pendingLocate, resolvedCurrentUserId, searchQuery, users]);

  function renderContent() {
    if (result?.failed && !isLoading) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border border-border py-14 text-center"
        >
          <p className="text-sm text-muted">دریافت لیدربورد انجام نشد.</p>

          <button
            type="button"
            onClick={() => {
              requestKeyRef.current = `${period}:${attempt + 1}`;
              setAttempt((value) => value + 1);
            }}
            className="rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-white"
          >
            تلاش دوباره
          </button>
        </div>
      );
    }

    if (users.length === 0) {
      return (
        <p className="rounded-2xl border border-border py-14 text-center text-sm text-muted">
          هنوز کسی در این رتبه‌بندی ثبت نشده است.
        </p>
      );
    }

    if (filteredUsers.length === 0) {
      return <EmptySearchState query={searchQuery.trim()} />;
    }

    return (
      <>
        <LeaderboardPodium
          users={topThree}
          unit={unit}
          currentUserId={resolvedCurrentUserId}
          highlightedId={highlightedId}
        />

        <div className="flex flex-col gap-2.5">
          {rest.map((user) => (
            <LeaderboardRow
              key={user.id}
              {...user}
              rank={users.findIndex((item) => item.id === user.id) + 1}
              unit={unit}
              isCurrentUser={user.id === resolvedCurrentUserId}
              isHighlighted={user.id === highlightedId}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <div>
      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <PeriodFilter value={selectedPeriod} onChange={handlePeriodChange} />

      <div
        key={requestKey}
        onAnimationEnd={handleTransitionEnd}
        className={
          transitionPhase === "exit"
            ? "animate-[leaderboard-exit_250ms_ease-out_both]"
            : transitionPhase === "enter"
              ? "animate-[leaderboard-enter_350ms_ease-out_both]"
              : ""
        }
      >
        {isLoading ? (
          <div
            role="status"
            aria-label="در حال بارگذاری"
            className="flex flex-col gap-2.5"
          >
            {[0, 1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-[76px] animate-pulse rounded-2xl border border-border bg-white/[0.02]"
              />
            ))}
          </div>
        ) : (
          renderContent()
        )}
      </div>

      {!isLoading && hasMore && (
        <div
          ref={sentinelRef}
          className="flex min-h-16 items-center justify-center py-4"
        >
          {isLoadingMore && (
            <p role="status" className="text-xs text-muted">
              در حال دریافت کاربران بیشتر...
            </p>
          )}

          {moreFailed && (
            <button
              type="button"
              onClick={() => void loadMore()}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-blue"
            >
              دریافت دوباره
            </button>
          )}
        </div>
      )}

      <MyRankBar
        user={currentMyRank?.user}
        rank={currentMyRank?.rank}
        loading={!resolvedCurrentUserId || (!currentMyRank && !myRankFailed)}
        failed={myRankFailed}
        onLocate={locateCurrentUser}
      />
    </div>
  );
}
