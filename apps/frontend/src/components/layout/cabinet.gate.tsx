'use client';

import { FC, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import {
  useCabinetView,
  isSuperAdminUser,
} from '@gitroom/frontend/components/layout/use.cabinet.view';

// Cabinet gate (UI/roles only): a signed-in user who has not picked a workspace
// yet (accountType is empty) is sent to the chooser at /cabinet, and each view is
// kept to its own routes so nobody lands on another cabinet's screens by URL.
// Utility routes (settings, billing, oauth, …) stay reachable from every view so
// nobody is trapped. No mechanism is touched — this only redirects the browser.
const ALLOW_PREFIXES = [
  '/cabinet',
  '/settings',
  '/billing',
  '/integrations',
  '/oauth',
  '/auth',
  '/plugs',
  '/third-party',
];

// Routes that belong to a single cabinet. Everything else is shared/utility.
const ADVERTISER_PATHS = ['/campaigns', '/bloggers', '/budget', '/reports'];
const BLOGGER_PATHS = [
  '/launches',
  '/agents',
  '/analytics',
  '/automations',
  '/media',
];

export const CabinetGate: FC = () => {
  const user = useUser();
  const view = useCabinetView();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    if (!pathname) return;

    const accountType = (user as any)?.accountType as string | null | undefined;
    const isAdmin = isSuperAdminUser(user);

    // Not chosen a cabinet yet (regular user) → chooser. Super admins are never
    // forced: their view defaults to ADMIN, so there is no "mixed" screen to trap.
    if (!accountType && !isAdmin) {
      if (ALLOW_PREFIXES.some((p) => pathname.startsWith(p))) return;
      router.replace('/cabinet');
      return;
    }

    // Utility routes stay reachable from every view.
    if (ALLOW_PREFIXES.some((p) => pathname.startsWith(p))) return;

    const inAdmin = pathname.startsWith('/admin');
    const inAdvertiser = ADVERTISER_PATHS.some((p) => pathname.startsWith(p));
    const inBlogger = BLOGGER_PATHS.some((p) => pathname.startsWith(p));
    const home = view === 'ADVERTISER' ? '/campaigns' : '/launches';

    // Admin screens only in the admin view.
    if (inAdmin && view !== 'ADMIN') {
      router.replace(home);
      return;
    }
    // Blogger view cannot open advertiser screens, and vice versa.
    if (view === 'BLOGGER' && inAdvertiser) {
      router.replace('/launches');
      return;
    }
    if (view === 'ADVERTISER' && inBlogger) {
      router.replace('/campaigns');
      return;
    }
  }, [user, view, pathname, router]);

  return null;
};
