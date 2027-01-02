'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@gitroom/frontend/components/layout/user.context';

// Current cabinet "view" — UI/roles layer only, no backend and no account mutation.
// Regular users are locked to their accountType (ADMIN view is unavailable to them).
// Super admins get a client-only view kept in localStorage (default ADMIN), so the
// platform owner can look at the app "as a user" without changing their account.
export type CabinetView = 'ADMIN' | 'BLOGGER' | 'ADVERTISER';

const KEY = 'sailtok_cabinet_view';

export const isSuperAdminUser = (user: any) =>
  !!(user?.isSuperAdmin || user?.admin || user?.role === 'SUPERADMIN');

const readStoredView = (): CabinetView | null => {
  if (typeof window === 'undefined') return null;
  const v = window.localStorage.getItem(KEY);
  return v === 'BLOGGER' || v === 'ADVERTISER' || v === 'ADMIN' ? v : null;
};

export const useCabinetView = (): CabinetView => {
  const user = useUser();
  const isAdmin = isSuperAdminUser(user);
  const accountType = (user as any)?.accountType as
    | 'ADVERTISER'
    | 'BLOGGER'
    | null
    | undefined;

  // Super admin: read the stored view after mount to avoid a hydration mismatch
  // (the server has no localStorage). Until then we fall back to the ADMIN default.
  const [stored, setStored] = useState<CabinetView | null>(null);
  useEffect(() => {
    if (isAdmin) {
      setStored(readStoredView());
    }
  }, [isAdmin]);

  if (!isAdmin) {
    return accountType === 'ADVERTISER' ? 'ADVERTISER' : 'BLOGGER';
  }

  return stored ?? 'ADMIN';
};

export const setCabinetView = (v: CabinetView) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(KEY, v);
  }
};
