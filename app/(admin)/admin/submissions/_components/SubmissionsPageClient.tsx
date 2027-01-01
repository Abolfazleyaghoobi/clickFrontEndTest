"use client";

import { useEffect, useMemo, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";

import { getSubmissions } from "../_services/submissions.service";
import type {
  ProjectSubmission,
  SubmissionFilter,
} from "../_types/submission.types";

import SubmissionsList from "./SubmissionsList";
import SubmissionsStats from "./SubmissionsStats";
import SubmissionsToolbar from "./SubmissionsToolbar";

export default function SubmissionsPageClient() {
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SubmissionFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSubmissions() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getSubmissions();

        if (isMounted) {
          setSubmissions(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "دریافت پروژه‌ها با خطا مواجه شد.",
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadSubmissions();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredSubmissions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return submissions.filter((submission) => {
      const matchesSearch =
        !normalizedQuery ||
        submission.studentUsername.toLowerCase().includes(normalizedQuery) ||
        submission.id.includes(normalizedQuery) ||
        submission.file.name.toLowerCase().includes(normalizedQuery);

      const matchesFilter = filter === "all" || submission.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [submissions, query, filter]);

  return (
    <>
      <SubmissionsStats submissions={submissions} />

      <SubmissionsToolbar
        query={query}
        filter={filter}
        onQueryChange={setQuery}
        onFilterChange={setFilter}
      />

      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-white/10 border-t-blue-400" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-6 text-center">
          <FiAlertCircle className="mx-auto mb-3 text-red-400" size={24} />

          <p className="text-sm font-medium text-white">
            دریافت پروژه‌ها ناموفق بود
          </p>

          <p className="mt-2 text-xs leading-6 text-red-300/70">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/5"
          >
            تلاش دوباره
          </button>
        </div>
      ) : (
        <SubmissionsList submissions={filteredSubmissions} />
      )}
    </>
  );
}
