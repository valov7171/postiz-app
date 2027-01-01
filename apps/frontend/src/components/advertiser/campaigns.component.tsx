'use client';

import React, { FC } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

// Advertiser cabinet — Campaigns.
// UI/roles layer only: this screen reuses the same publishing mechanism underneath
// (channels, queue, scheduling). Figures shown here are placeholders until the
// campaign data layer is wired; nothing non-working is presented as working.

interface CampaignRow {
  name: string;
  goal: string;
  channels: string;
  format: string;
  period: string;
  status: 'live' | 'draft' | 'review';
}

const Tile: FC<{ k: string; v: React.ReactNode; d: string }> = ({ k, v, d }) => (
  <div className="flex-1 bg-newBgColor border border-newTableBorder rounded-[16px] p-[18px] min-w-0">
    <div className="text-[12.5px] text-textItemBlur font-[600] uppercase tracking-[.5px]">
      {k}
    </div>
    <div className="text-[28px] font-[800] mt-[8px] tracking-[-.5px]">{v}</div>
    <div className="text-[12.5px] text-textItemBlur mt-[6px]">{d}</div>
  </div>
);

const StatusBadge: FC<{ status: CampaignRow['status'] }> = ({ status }) => {
  const t = useT();
  const map = {
    live: {
      label: t('campaign_live', 'Running'),
      cls: 'bg-[#00a888]/15 text-[#39d3b4] border-[#00a888]/35',
    },
    draft: {
      label: t('campaign_draft', 'Draft'),
      cls: 'bg-newBgColorInner text-textItemBlur border-newTableBorder',
    },
    review: {
      label: t('campaign_review', 'In review'),
      cls: 'bg-[#d28e05]/15 text-[#e3b34d] border-[#d28e05]/35',
    },
  } as const;
  const m = map[status];
  return (
    <span
      className={`text-[11.5px] font-[700] px-[9px] py-[4px] rounded-full border inline-block ${m.cls}`}
    >
      {m.label}
    </span>
  );
};

export const CampaignsComponent: FC = () => {
  const t = useT();

  // Placeholder rows — demonstrate structure; real campaigns come from the data layer.
  const rows: CampaignRow[] = [
    {
      name: t('camp_demo_1', 'Summer line-up launch'),
      goal: t('goal_reach', 'Reach'),
      channels: 'YouTube, Telegram',
      format: t('format_integration', 'Integration'),
      period: t('period_may_jun', 'May–Jun'),
      status: 'live',
    },
    {
      name: t('camp_demo_2', 'App promo'),
      goal: t('goal_installs', 'Installs'),
      channels: 'Shorts',
      format: t('format_video', 'Video'),
      period: t('period_may', 'May'),
      status: 'live',
    },
    {
      name: t('camp_demo_3', 'Autumn sale'),
      goal: t('goal_sales', 'Sales'),
      channels: 'Telegram',
      format: t('format_post', 'Post'),
      period: t('period_sep', 'Sep'),
      status: 'draft',
    },
  ];

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      {/* KPI tiles */}
      <div className="flex gap-[16px] flex-wrap">
        <Tile k={t('active_campaigns', 'Active campaigns')} v={'2'} d={t('of_total', 'of 3 total')} />
        <Tile
          k={t('budget_in_use', 'Budget in use')}
          v={
            <>
              —<span className="text-[16px] text-textItemBlur font-[700]"> €</span>
            </>
          }
          d={t('connect_payment_to_top_up', 'connect payment to top up')}
        />
        <Tile k={t('placements', 'Placements')} v={'5'} d={t('at_bloggers', 'at 4 bloggers')} />
      </div>

      {/* Campaigns table */}
      <div className="flex items-center gap-[14px]">
        <div className="text-[20px] font-[700] tracking-[-.4px]">
          {t('my_campaigns', 'My campaigns')}
        </div>
        <div className="flex-1" />
        <button
          type="button"
          className="h-[42px] px-[18px] rounded-[12px] bg-[#d82d7e] text-white font-[700] text-[14px] inline-flex items-center gap-[9px] cursor-pointer hover:brightness-110"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {t('new_campaign', 'New campaign')}
        </button>
      </div>

      <div className="border border-newTableBorder rounded-[16px] overflow-hidden">
        <div className="grid grid-cols-[1.6fr_1fr_1fr_120px] gap-[12px] px-[18px] py-[12px] bg-newBgColor text-[12px] uppercase tracking-[.6px] text-textItemBlur font-[700] border-b border-newTableBorder">
          <div>{t('campaign', 'Campaign')}</div>
          <div>{t('format', 'Format')}</div>
          <div>{t('period', 'Period')}</div>
          <div>{t('status_col', 'Status')}</div>
        </div>
        {rows.map((r, i) => (
          <div
            key={i}
            className="grid grid-cols-[1.6fr_1fr_1fr_120px] gap-[12px] px-[18px] py-[14px] items-center border-b border-newTableBorder last:border-b-0 text-[13.5px]"
          >
            <div className="min-w-0">
              <div className="font-[700] truncate">{r.name}</div>
              <div className="text-[12px] text-textItemBlur truncate">
                {t('goal', 'Goal')}: {r.goal} · {r.channels}
              </div>
            </div>
            <div>{r.format}</div>
            <div>{r.period}</div>
            <div>
              <StatusBadge status={r.status} />
            </div>
          </div>
        ))}
      </div>

      <div className="text-[12px] text-textItemBlur flex items-center gap-[7px] mt-[4px]">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        {t(
          'advertiser_preview_note',
          'Advertiser cabinet preview. Real figures appear once the data layer and payment are connected.'
        )}
      </div>
    </div>
  );
};
