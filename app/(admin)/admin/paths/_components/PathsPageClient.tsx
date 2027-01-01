"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import PathsHeader from "./PathsHeader";
import PathsStats from "./PathsStats";
import PathsToolbar from "./PathsToolbar";
import PathsList from "./PathsList";

import { getPaths, deletePath } from "../_services/paths.service";

import type { Path, PathFilter } from "../_types/path.types";

export default function PathsPageClient() {
  const [paths, setPaths] = useState<Path[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PathFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadPaths = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getPaths();
      setPaths(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "دریافت مسیرها ناموفق بود.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handlePathDeleted = useCallback(async (pathId: string) => {
    await deletePath(pathId);

    setPaths((currentPaths) =>
      currentPaths.filter((path) => path.id !== pathId),
    );

    // تعداد دوره‌های این مسیر از بین رفته؛ آمار کلی رفرش شه
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchPaths() {
      setLoading(true);
      setError(null);

      try {
        const data = await getPaths();

        if (active) {
          setPaths(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "دریافت مسیرها ناموفق بود.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchPaths();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // وقتی کاربر به تب برمی‌گرده یا صفحه دوباره فوکوس می‌گیرد،
  // لیست را رفرش کن تا تغییرات دوره‌ها (coursesCount) دیده شود.
  useEffect(() => {
    function handleFocus() {
      setRefreshKey((k) => k + 1);
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        setRefreshKey((k) => k + 1);
      }
    }

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const filteredPaths = useMemo(() => {
    const query = search.trim().toLowerCase();

    return paths.filter((path) => {
      const matchesSearch =
        !query ||
        path.title.toLowerCase().includes(query) ||
        path.key.toLowerCase().includes(query) ||
        path.description.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && path.isPublished) ||
        (filter === "draft" && !path.isPublished);

      return matchesSearch && matchesFilter;
    });
  }, [paths, search, filter]);

  return (
    <main
      dir="rtl"
      className="min-h-[100dvh] bg-background px-4 py-7 text-foreground sm:px-6 sm:py-8 lg:px-8"
    >
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <PathsHeader />

        {!loading && !error && <PathsStats paths={paths} />}

        <PathsToolbar
          search={search}
          filter={filter}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
        />

        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-navy">
            <Loader2 className="size-7 animate-spin text-sky" />

            <p className="text-sm text-muted">در حال دریافت مسیرها...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-rose-400/15 bg-navy px-5 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl border border-rose-400/10 bg-rose-400/[0.07]">
              <AlertCircle className="size-5 text-rose-300" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                دریافت مسیرها با مشکل مواجه شد
              </p>

              <p className="mt-2 max-w-md text-xs leading-6 text-muted">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={loadPaths}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-navy-dark px-4 text-sm text-white/80 transition hover:border-blue/40 hover:bg-blue/10 hover:text-sky"
            >
              <RefreshCw size={15} />
              تلاش مجدد
            </button>
          </div>
        ) : (
          <PathsList paths={filteredPaths} onDelete={handlePathDeleted} />
        )}
      </div>
    </main>
  );
}