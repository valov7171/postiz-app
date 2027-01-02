'use client';

import React from 'react';
import { useCabinetView } from '@gitroom/frontend/components/layout/use.cabinet.view';
import { LaunchesComponent } from '@gitroom/frontend/components/launches/launches.component';
import { BloggerHome } from '@gitroom/frontend/components/blogger/blogger.home.component';

// The /launches route is shared by every cabinet view. For a blogger it is the
// phone-app style home — their wall of 9:16 clips plus "create post" / "check
// your channel". Every other view (admin's working surface, and advertiser
// before the gate redirects them) keeps the full calendar (LaunchesComponent).
//
// View selection only; no backend, no routing changes. The route guards live in
// the cabinet gate (Phase 1); this just picks what /launches renders.
export const LaunchesViewSwitch = () => {
  const view = useCabinetView();
  if (view === 'BLOGGER') {
    return <BloggerHome />;
  }
  return <LaunchesComponent />;
};
