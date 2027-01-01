"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchMentors,
  fetchRoles,
  fetchUsers,
} from "../_services/admins.service";
import type {
  CandidateUser,
  Mentor,
  RoleInfo,
} from "../_types/admin.types";

interface FetchResult {
  key: number;
  mentors: Mentor[];
  roles: RoleInfo[];
  users: CandidateUser[];
  error: string | null;
}

function isAbort(err: unknown) {
  return err instanceof DOMException && err.name === "AbortError";
}

export function useAdmins() {
  const [requestKey, setRequestKey] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);
  /** رمزهایی که همین‌جا ساخته شده‌اند (لیست ممکن است رمز را برنگرداند) */
  const [secrets, setSecrets] = useState<Record<string, string>>({});

  const isLoading = result?.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchMentors(controller.signal),
      // نقش‌ها و کاربران فقط برای مودال‌ها لازم‌اند؛ خطایشان کل صفحه را خراب نکند
      fetchRoles(controller.signal).catch((err: unknown) => {
        if (isAbort(err)) throw err;
        return [] as RoleInfo[];
      }),
      fetchUsers(controller.signal).catch((err: unknown) => {
        if (isAbort(err)) throw err;
        return [] as CandidateUser[];
      }),
    ])
      .then(([mentors, roles, users]) => {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, mentors, roles, users, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          mentors: [],
          roles: [],
          users: [],
          error:
            err instanceof Error ? err.message : "دریافت ادمین‌ها ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const mentors = useMemo(
    () => [...(result?.mentors ?? [])].sort((a, b) => Number(b.id) - Number(a.id)),
    [result],
  );

  const reload = useCallback(() => setRequestKey((k) => k + 1), []);

  const addLocal = useCallback((mentor: Mentor, password: string | null) => {
    setResult((prev) =>
      prev ? { ...prev, mentors: [mentor, ...prev.mentors] } : prev,
    );
    if (password) setSecrets((s) => ({ ...s, [mentor.id]: password }));
  }, []);

  const setRole = useCallback((id: string, role: RoleInfo | null) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            mentors: prev.mentors.map((m) => (m.id === id ? { ...m, role } : m)),
          }
        : prev,
    );
  }, []);

  const setSecret = useCallback((id: string, password: string) => {
    setSecrets((s) => ({ ...s, [id]: password }));
  }, []);

  const removeLocal = useCallback((id: string) => {
    setResult((prev) =>
      prev
        ? { ...prev, mentors: prev.mentors.filter((m) => m.id !== id) }
        : prev,
    );
  }, []);

  return {
    mentors,
    roles: result?.roles ?? [],
    users: result?.users ?? [],
    secrets,
    isLoading,
    error: isLoading ? null : (result?.error ?? null),
    reload,
    addLocal,
    setRole,
    setSecret,
    removeLocal,
  };
}
