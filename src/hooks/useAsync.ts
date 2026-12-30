import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiResponse } from '@/types';

interface UseAsyncResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAsync<T>(
  fetcher: () => Promise<ApiResponse<T>>,
  initialData: T,
  deps: unknown[] = [],
): UseAsyncResult<T> {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refetch = useCallback(() => {
    setTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetcherRef
      .current()
      .then((res) => {
        if (!active) return;
        if (!res.ok) {
          setError(res.error || res.message || 'Failed to load data.');
          setData(initialData);
        } else if (res.status) {
          setData(res.data ?? initialData);
        } else if (res.error || /server error|database|failed|exception/i.test(res.message)) {
          // Backend returns HTTP 200 with { status: false, message: "Server Error: ..." }
          setError(res.error || res.message || 'Server error occurred.');
          setData(initialData);
        } else {
          setData(initialData);
        }
      })
      .catch(() => {
        if (!active) return;
        setError('Failed to load data.');
        setData(initialData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, trigger]);

  return { data, loading, error, refetch };
}
