"use client";

import {
  startTransition,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";

type ResourceState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export function useApiResource<T>(
  url: string,
  transform?: (payload: unknown) => T,
) {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const resolvedTransform = useMemo(
    () =>
      transform ??
      ((payload: unknown) => {
        const typed = payload as { data?: unknown };
        return (typed.data ?? payload) as T;
      }),
    [transform],
  );

  const load = useEffectEvent(async (signal?: AbortSignal) => {
    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    const response = await fetch(url, {
      cache: "no-store",
      signal,
    });

    const payload = (await response.json()) as {
      data?: unknown;
      error?: { message?: string };
    };

    if (!response.ok) {
      throw new Error(payload.error?.message ?? "通信に失敗しました。");
    }

    setState({
      data: resolvedTransform(payload),
      loading: false,
      error: null,
    });
  });

  useEffect(() => {
    const controller = new AbortController();

    load(controller.signal).catch((error: unknown) => {
      if (controller.signal.aborted) {
        return;
      }

      setState({
        data: null,
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : "通信に失敗しました。時間をおいて再試行してください。",
      });
    });

    return () => controller.abort();
  }, [refreshKey, url]);

  return {
    ...state,
    reload: () => {
      startTransition(() => {
        setRefreshKey((current) => current + 1);
      });
    },
  };
}
