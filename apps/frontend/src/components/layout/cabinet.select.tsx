'use client';

import React, { FC, useCallback, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import {
  isSuperAdminUser,
  setCabinetView,
} from '@gitroom/frontend/components/layout/use.cabinet.view';

// Cabinet chooser — one sign-in, two workspaces (Blogger / Advertiser).
// UI/roles layer only: picking a cabinet sets the user's own accountType through a
// self endpoint; the publishing mechanism underneath is unchanged. Each cabinet
// routes to the same actions, only the entry points differ.

const Check: FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Arrow: FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CabinetSelect: FC = () => {
  const t = useT();
  const fetch = useFetch();
  const toaster = useToaster();
  const user = useUser();
  const isAdmin = isSuperAdminUser(user);
  const [pending, setPending] = useState<'' | 'ADMIN' | 'BLOGGER' | 'ADVERTISER'>(
    ''
  );

  const choose = useCallback(
    async (accountType: 'BLOGGER' | 'ADVERTISER', home: string) => {
      if (pending) return;
      // Super admin picks a client-only view (no backend, no account mutation).
      if (isAdmin) {
        setCabinetView(accountType);
        window.location.href = home;
        return;
      }
      setPending(accountType);
      try {
        const res = await fetch('/user/self/account-type', {
          method: 'POST',
          body: JSON.stringify({ accountType }),
        });
        if (!res.ok) {
          throw new Error('failed');
        }
        // full reload so /user/self (and the menu) pick up the new accountType
        window.location.href = home;
      } catch (e) {
        setPending('');
        toaster.show(
          t('cabinet_pick_failed', 'Could not switch cabinet, please try again.'),
          'warning'
        );
      }
    },
    [fetch, pending, toaster, t, isAdmin]
  );

  // Admin cabinet is a super-admin-only client view — straight to the admin workspace.
  const chooseAdmin = useCallback(() => {
    if (pending) return;
    setCabinetView('ADMIN');
    window.location.href = '/admin/moderation';
  }, [pending]);

  return (
    <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-textColor py-[40px] px-[20px]">
      <div className="text-[34px] font-[800] tracking-[-.8px] text-center">
        {t('choose_cabinet', 'Choose your workspace')}
      </div>
      <div className="text-textItemBlur mt-[10px] text-[15.5px] text-center max-w-[540px]">
        {isAdmin
          ? t(
              'choose_cabinet_sub_admin',
              'Pick a workspace to open. You can switch between admin, blogger and advertiser any time.'
            )
          : t(
              'choose_cabinet_sub',
              'One sign-in, two workspaces. Open the one that fits you: run your own channels or launch advertising.'
            )}
      </div>

      <div className="flex gap-[26px] mt-[46px] flex-wrap justify-center">
        {/* Blogger */}
        <button
          type="button"
          onClick={() => choose('BLOGGER', '/launches')}
          disabled={!!pending}
          className="w-[340px] max-w-full text-start bg-newBgColorInner border border-newTableBorder rounded-[22px] p-[30px] transition-transform hover:-translate-y-[6px] hover:border-forth disabled:opacity-60 cursor-pointer"
        >
          <div className="w-[62px] h-[62px] rounded-[16px] flex items-center justify-center mb-[20px] text-forth bg-[#0e7490]/15 border border-[#0e7490]/30">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M3 11l18-7-7 18-2.5-7.5L3 11z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="text-[12.5px] font-[700] uppercase tracking-[1.4px] text-forth mb-[6px]">
            {t('for_creator', 'For creators')}
          </div>
          <div className="text-[22px] font-[700] tracking-[-.4px]">{t('blogger', 'Blogger')}</div>
          <p className="text-textItemBlur text-[14px] leading-[1.55] mt-[12px] min-h-[66px]">
            {t('blogger_desc', 'Plan and publish content, run your channels and track analytics — all in one calendar.')}
          </p>
          <ul className="list-none my-[16px] flex flex-col gap-[9px]">
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-forth"><Check /></span>{t('blogger_f1', 'Calendar & auto-posting')}</li>
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-forth"><Check /></span>{t('blogger_f2', 'Channel analytics')}</li>
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-forth"><Check /></span>{t('blogger_f3', 'Media library & assistant')}</li>
          </ul>
          <div className="h-[46px] rounded-[12px] flex items-center justify-center gap-[9px] font-[700] text-[14.5px] bg-forth text-white">
            {pending === 'BLOGGER' ? t('opening', 'Opening…') : t('enter_as_blogger', 'Enter as blogger')}
            <Arrow />
          </div>
        </button>

        {/* Advertiser */}
        <button
          type="button"
          onClick={() => choose('ADVERTISER', '/campaigns')}
          disabled={!!pending}
          className="w-[340px] max-w-full text-start bg-newBgColorInner border border-newTableBorder rounded-[22px] p-[30px] transition-transform hover:-translate-y-[6px] hover:border-[#d82d7e] disabled:opacity-60 cursor-pointer"
        >
          <div className="w-[62px] h-[62px] rounded-[16px] flex items-center justify-center mb-[20px] text-[#ff74b0] bg-[#d82d7e]/12 border border-[#d82d7e]/30">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="1" fill="currentColor" />
            </svg>
          </div>
          <div className="text-[12.5px] font-[700] uppercase tracking-[1.4px] text-[#ff74b0] mb-[6px]">
            {t('for_business', 'For business')}
          </div>
          <div className="text-[22px] font-[700] tracking-[-.4px]">{t('advertiser', 'Advertiser')}</div>
          <p className="text-textItemBlur text-[14px] leading-[1.55] mt-[12px] min-h-[66px]">
            {t('advertiser_desc', 'Launch advertising campaigns, find bloggers for the task and manage the budget from one place.')}
          </p>
          <ul className="list-none my-[16px] flex flex-col gap-[9px]">
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#ff74b0]"><Check /></span>{t('advertiser_f1', 'Campaigns & placements')}</li>
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#ff74b0]"><Check /></span>{t('advertiser_f2', 'Bloggers catalogue')}</li>
            <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#ff74b0]"><Check /></span>{t('advertiser_f3', 'Budget & reports')}</li>
          </ul>
          <div className="h-[46px] rounded-[12px] flex items-center justify-center gap-[9px] font-[700] text-[14.5px] text-white bg-gradient-to-r from-[#c61f6e] to-[#e0437f]">
            {pending === 'ADVERTISER' ? t('opening', 'Opening…') : t('enter_as_advertiser', 'Enter as advertiser')}
            <Arrow />
          </div>
        </button>

        {/* Admin — super admin only, client-only view (no account mutation) */}
        {isAdmin && (
          <button
            type="button"
            onClick={chooseAdmin}
            disabled={!!pending}
            className="w-[340px] max-w-full text-start bg-newBgColorInner border border-newTableBorder rounded-[22px] p-[30px] transition-transform hover:-translate-y-[6px] hover:border-[#38617a] disabled:opacity-60 cursor-pointer"
          >
            <div className="w-[62px] h-[62px] rounded-[16px] flex items-center justify-center mb-[20px] text-[#8fb7cf] bg-[#0b2b3a]/40 border border-[#38617a]/40">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <path d="M12 2.5l8 3v6c0 4.5-3 8-8 9.5-5-1.5-8-5-8-9.5v-6l8-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8.5 12l2.4 2.4 4.6-4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="text-[12.5px] font-[700] uppercase tracking-[1.4px] text-[#8fb7cf] mb-[6px]">
              {t('for_platform', 'For the platform')}
            </div>
            <div className="text-[22px] font-[700] tracking-[-.4px]">{t('admin', 'Admin')}</div>
            <p className="text-textItemBlur text-[14px] leading-[1.55] mt-[12px] min-h-[66px]">
              {t('admin_cabinet_desc', 'Manage the platform: moderation, statistics, site settings and plans — the owner workspace.')}
            </p>
            <ul className="list-none my-[16px] flex flex-col gap-[9px]">
              <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#8fb7cf]"><Check /></span>{t('admin_f1', 'Moderation & users')}</li>
              <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#8fb7cf]"><Check /></span>{t('admin_f2', 'Statistics & errors')}</li>
              <li className="text-[13.5px] flex items-center gap-[9px]"><span className="text-[#8fb7cf]"><Check /></span>{t('admin_f3', 'Site settings & plans')}</li>
            </ul>
            <div className="h-[46px] rounded-[12px] flex items-center justify-center gap-[9px] font-[700] text-[14.5px] text-white bg-[#134b63]">
              {pending === 'ADMIN' ? t('opening', 'Opening…') : t('enter_as_admin', 'Enter as admin')}
              <Arrow />
            </div>
          </button>
        )}
      </div>

      <div className="mt-[40px] text-textItemBlur text-[13px]">
        {t('cabinet_switch_hint', 'You can switch cabinet any time in profile settings.')}
      </div>
    </div>
  );
};
