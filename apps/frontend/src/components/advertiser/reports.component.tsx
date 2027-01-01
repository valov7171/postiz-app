'use client';

import React, { FC } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

// Advertiser cabinet — Reports.
// UI only. Real figures are filled in once campaigns run and the data layer is
// connected; the empty state below is honest about there being no data yet.

const Metric: FC<{ k: string }> = ({ k }) => (
  <div className="flex-1 bg-newBgColor border border-newTableBorder rounded-[16px] p-[18px] min-w-0">
    <div className="text-[12.5px] text-textItemBlur font-[600] uppercase tracking-[.5px]">{k}</div>
    <div className="text-[28px] font-[800] mt-[8px] tracking-[-.5px]">—</div>
  </div>
);

export const ReportsComponent: FC = () => {
  const t = useT();
  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="flex gap-[16px] flex-wrap">
        <Metric k={t('reach', 'Reach')} />
        <Metric k={t('clicks', 'Clicks')} />
        <Metric k={t('conversions', 'Conversions')} />
        <Metric k={t('spend', 'Spend')} />
      </div>

      <div className="border border-newTableBorder rounded-[16px] bg-newBgColorInner p-[40px] flex flex-col items-center justify-center text-center gap-[10px] min-h-[260px]">
        <svg width="40" height="40" viewBox="0 0 20 19" fill="none" className="text-textItemBlur">
          <path
            d="M18.5 18H3.01111C2.48 18 2.21 18 2.01 17.89C1.83 17.8 1.69 17.66 1.6 17.48C1.5 17.28 1.5 17.01 1.5 16.48V1M18.5 4.77L13.36 9.91C13.18 10.09 13.08 10.19 12.97 10.22C12.88 10.25 12.78 10.25 12.68 10.22C12.57 10.19 12.48 10.09 12.29 9.91L10.53 8.14C10.34 7.95 10.25 7.86 10.14 7.82C10.05 7.79 9.94 7.79 9.85 7.82C9.74 7.86 9.65 7.95 9.46 8.14L5.27 12.33M18.5 4.77H14.72M18.5 4.77V8.55"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="text-[16px] font-[700]">
          {t('reports_empty_title', 'No report data yet')}
        </div>
        <div className="text-[13px] text-textItemBlur max-w-[420px] leading-[1.55]">
          {t(
            'reports_empty_body',
            'Once campaigns start running, reach, clicks and spend will be shown here per campaign and per blogger.'
          )}
        </div>
      </div>
    </div>
  );
};
