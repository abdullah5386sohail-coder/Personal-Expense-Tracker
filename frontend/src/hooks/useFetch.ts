import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../services/api';

type Load<T> = (signal: AbortSignal) => Promise<T>;

interface Result<T> {
  load: Load<T>;
  version: number;
  data?: T;
  error?: string;
}

/**
 * Loads data on mount, whenever `load` changes and on `reload()`. `load` must be stable
 * (module-level or useCallback). `data` stays available while the same thing reloads.
 */
export function useFetch<T>(load: Load<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const settle = (outcome: { data: T } | { error: string }) => {
      // Ignore answers that arrive after a newer request started.
      if (!controller.signal.aborted) setResult({ load, version, ...outcome });
    };
    load(controller.signal).then(
      (data) => settle({ data }),
      (error) => settle({ error: errorMessage(error) }),
    );
    return () => controller.abort();
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result?.load === load ? result : null;
  const loading = current?.version !== version;
  return { data: current?.data, error: loading ? undefined : current?.error, loading, reload };
}
