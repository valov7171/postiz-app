'use client';

import React, { FC, useEffect, useMemo } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { useIntegrationList } from '@gitroom/frontend/components/launches/helpers/use.integration.list';
import {
  CalendarWeekProvider,
  useCalendar,
} from '@gitroom/frontend/components/launches/calendar.context';
import { ListView } from '@gitroom/frontend/components/launches/calendar';
import { NewPost } from '@gitroom/frontend/components/launches/new.post';
import { BloggerChannelCheck } from '@gitroom/frontend/components/blogger/blogger.channel.check.component';

// The blogger cabinet home. It is meant to feel like a phone app: the creator
// opens it and sees their own clips as a wall of vertical 9:16 tiles (the same
// TikTok-style gallery the calendar list view already renders), with one big
// teal button to make a new post. No calendar, no filters, minimal wording.
//
// 304 wires this component into the cabinet shell (it renders it for the
// BLOGGER view through useCabinetView); this file owns only the home screen.
export const BloggerHome = () => {
  // the creator's connected channels, same source the calendar uses
  const { data: integrations } = useIntegrationList();
  const sortedIntegrations = useMemo(
    () => (integrations || []).filter((i: any) => !i.disabled),
    [integrations]
  );

  return (
    <CalendarWeekProvider integrations={sortedIntegrations}>
      <BloggerHomeInner hasChannels={sortedIntegrations.length > 0} />
    </CalendarWeekProvider>
  );
};

const BloggerHomeInner: FC<{ hasChannels: boolean }> = ({ hasChannels }) => {
  const t = useT();
  const user = useUser();
  const {
    loading,
    listPosts,
    display,
    startDate,
    endDate,
    customer,
    setFilters,
  } = useCalendar();

  // the home is always the gallery (the "list" view), never the calendar grid.
  // Switch the provider to list so it loads /posts/list; it converges to list
  // if something ever puts it on another display.
  useEffect(() => {
    if (display !== 'list') {
      setFilters({ startDate, endDate, display: 'list', customer });
    }
  }, [display, startDate, endDate, customer, setFilters]);

  return (
    <div className="flex flex-col flex-1 min-w-0 gap-[16px] p-[16px] mobile:p-[12px]">
      {/* greeting + one big action, like a phone app's top */}
      <div className="flex flex-col gap-[12px]">
        <div className="flex items-baseline gap-[10px]">
          <h1 className="text-[24px] mobile:text-[20px] font-[600] text-textColor">
            {t('blogger_home_title', 'Мои ролики')}
          </h1>
          {user?.name && (
            <span className="text-[14px] text-textColor/60 truncate">
              {user.name}
            </span>
          )}
        </div>
        {hasChannels && (
          // reuse the canonical "create post" flow (teal btnPrimary, opens the
          // composer); it fills the row so it reads as the main action
          <div className="flex max-w-[360px] mobile:max-w-none">
            <NewPost />
          </div>
        )}
        {/* secondary: "check your channel" (self-hides when the feature is off) */}
        <BloggerChannelCheck />
      </div>

      {/* the wall of clips */}
      {!hasChannels ? (
        <EmptyState
          title={t('blogger_no_channel_title', 'Сначала подключите канал')}
          text={t(
            'blogger_no_channel_text',
            'Добавьте свой аккаунт, чтобы начать выкладывать ролики.'
          )}
        />
      ) : loading ? (
        <div className="flex flex-1 items-center justify-center text-textColor/70">
          {t('loading', 'Загрузка…')}
        </div>
      ) : listPosts.length === 0 ? (
        <EmptyState
          title={t('blogger_no_clips_title', 'Пока нет роликов')}
          text={t(
            'blogger_no_clips_text',
            'Нажмите «Создать пост», чтобы выложить первый.'
          )}
        />
      ) : (
        <div className="flex-1 flex min-h-0">
          <ListView />
        </div>
      )}
    </div>
  );
};

// A quiet, centered hint — the empty/first-run state of the home.
const EmptyState: FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="flex flex-1 flex-col items-center justify-center text-center gap-[8px] p-[24px]">
    <div className="text-[18px] font-[600] text-textColor">{title}</div>
    <div className="text-[14px] text-textColor/60 max-w-[320px]">{text}</div>
  </div>
);
