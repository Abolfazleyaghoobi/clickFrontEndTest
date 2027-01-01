"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchPermissions, fetchRoles } from "../_services/roles.service";
import type { Permission, Role } from "../_types/roles.types";

interface FetchResult {
  key: number;
  roles: Role[];
  permissions: Permission[];
  error: string | null;
}

export function useRoles() {
  const [requestKey, setRequestKey] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);

  const isLoading = result?.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchRoles(controller.signal),
      fetchPermissions(controller.signal),
    ])
      .then(([roles, permissions]) => {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, roles, permissions, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          roles: [],
          permissions: [],
          error:
            err instanceof Error
              ? err.message
              : "دریافت اطلاعات نقش‌ها ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const roles = useMemo(
    () =>
      [...(result?.roles ?? [])].sort(
        (a, b) => Number(b.id) - Number(a.id),
      ),
    [result],
  );

  const permissions = useMemo(
    () =>
      [...(result?.permissions ?? [])].sort(
        (a, b) => Number(b.id) - Number(a.id),
      ),
    [result],
  );

  const reload = useCallback(() => setRequestKey((k) => k + 1), []);

  return {
    roles,
    permissions,
    isLoading,
    error: isLoading ? null : (result?.error ?? null),
    reload,
  };
}
