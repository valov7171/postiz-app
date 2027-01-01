'use client';

import React, { FC } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

// Advertiser cabinet — Budget.
// UI only. Real top-up flows through the platform's own payment layer once it is
// enabled; this screen never moves money and shows no fabricated balance.

export const BudgetComponent: FC = () => {
  const t = useT();

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="border border-newTableBorder rounded-[16px] bg-newBgColor p-[22px] flex items-center gap-[20px] flex-wrap">
        <div>
          <div className="text-[12.5px] text-textItemBlur font-[600] uppercase tracking-[.5px]">
            {t('balance', 'Balance')}
          </div>
          <div className="text-[34px] font-[800] mt-[6px] tracking-[-.6px]">
            0 <span className="text-[20px] text-textItemBlur">€</span>
          </div>
        </div>
        <div className="flex-1" />
        <button
          type="button"
          className="h-[44px] px-[20px] rounded-[12px] bg-[#d82d7e] text-white font-[700] text-[14px] inline-flex items-center gap-[9px] cursor-pointer hover:brightness-110 disabled:opacity-50"
          disabled
          title={t('payment_not_connected', 'Payment is not connected yet')}
        >
          {t('top_up', 'Top up')}
        </button>
      </div>

      <div className="border border-newTableBorder rounded-[16px] bg-newBgColorInner p-[18px] flex items-start gap-[12px]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[#e3b34d] mt-[1px] flex-none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <div>
          <div className="font-[700] text-[14.5px]">
            {t('payment_soon_title', 'Payment is being connected')}
          </div>
          <div className="text-[13px] text-textItemBlur mt-[4px] leading-[1.55]">
            {t(
              'payment_soon_body',
              'Top-up and campaign spending will run through the platform payment once it is enabled. Until then the budget is shown as a placeholder.'
            )}
          </div>
        </div>
      </div>

      <div className="text-[20px] font-[700] tracking-[-.4px] mt-[4px]">
        {t('transactions', 'Transactions')}
      </div>
      <div className="border border-newTableBorder rounded-[16px] overflow-hidden">
        <div className="px-[18px] py-[14px] text-[13px] text-textItemBlur">
          {t('no_transactions', 'No transactions yet.')}
        </div>
      </div>
    </div>
  );
};
