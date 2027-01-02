'use client';

import { useCallback } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

// Whether the "check your channel" feature is switched on for this instance.
// The button is shown only when the backend reports enabled=true.
export const useChannelCheckStatus = () => {
  const fetch = useFetch();
  const load = useCallback(async () => {
    try {
      const res = await fetch('/tikstop/status');
      if (!res.ok) return { enabled: false };
      return (await res.json()) as { enabled: boolean };
    } catch {
      return { enabled: false };
    }
  }, [fetch]);

  return useSWR('/tikstop/status', load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    revalidateOnMount: true,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
    fallbackData: { enabled: false },
  });
};
