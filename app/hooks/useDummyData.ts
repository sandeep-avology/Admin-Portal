"use client";

import { useEffect, useState } from "react";

type AsyncData<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unable to load data.";
}

export function useDummyData<T>(load: () => Promise<T>): AsyncData<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    load()
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(getErrorMessage(loadError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [load]);

  return { data, error, loading };
}
