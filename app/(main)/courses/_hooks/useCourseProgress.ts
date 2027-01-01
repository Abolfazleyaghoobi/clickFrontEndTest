"use client";

import { useCallback, useEffect, useState } from "react";

type Stored = {
  completed: string[];
  last: string | null;
};

/**
 * پیشرفت کاربر در دوره (فعلاً داخل localStorage مرورگر).
 * وقتی بک‌اند آماده شد، فقط همین هوک رو با API عوض کن.
 */
export function useCourseProgress(courseId: string) {
  const storageKey = `cu-progress:${courseId}`;

  const [state, setState] = useState<Stored>({ completed: [], last: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);

      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Stored>;

        setState({
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
          last: parsed.last ?? null,
        });
      }
    } catch {
      /* localStorage در دسترس نیست */
    }

    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [ready, state, storageKey]);

  const toggle = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      completed: current.completed.includes(id)
        ? current.completed.filter((item) => item !== id)
        : [...current.completed, id],
    }));
  }, []);

  const setLast = useCallback((id: string) => {
    setState((current) =>
      current.last === id ? current : { ...current, last: id },
    );
  }, []);

  return {
    completed: state.completed,
    last: state.last,
    ready,
    toggle,
    setLast,
  };
}
