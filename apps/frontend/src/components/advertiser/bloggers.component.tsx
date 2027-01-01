'use client';

import React, { FC } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

// Advertiser cabinet — Bloggers catalogue.
// UI only. Audience / engagement figures are placeholders until the catalogue
// data source is connected; they are not presented as real numbers.

interface BloggerCard {
  initial: string;
  name: string;
  meta: string;
}

export const BloggersComponent: FC = () => {
  const t = useT();

  const cards: BloggerCard[] = [
    { initial: 'К', name: t('blg_cat_1', 'Cinema channel'), meta: 'YouTube · ' + t('topic_reviews', 'reviews') },
    { initial: 'Т', name: t('blg_cat_2', 'Tech reviews'), meta: 'Telegram · ' + t('topic_gadgets', 'gadgets') },
    { initial: 'Е', name: t('blg_cat_3', 'Food & recipes'), meta: 'YouTube · ' + t('topic_lifestyle', 'lifestyle') },
    { initial: 'А', name: t('blg_cat_4', 'Cars & drive'), meta: 'Shorts · ' + t('topic_auto', 'auto') },
  ];

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="flex items-center gap-[14px] flex-wrap">
        <div className="text-[20px] font-[700] tracking-[-.4px]">
          {t('find_bloggers', 'Find bloggers')}
        </div>
        <div className="flex-1" />
        <input
          type="text"
          placeholder={t('bloggers_search_ph', 'Search by topic or channel')}
          className="bg-newBgColorInner h-[40px] border border-newTableBorder rounded-[11px] px-[12px] text-[14px] text-textColor w-[260px] max-w-full"
        />
        <div className="h-[40px] px-[13px] rounded-[11px] border border-newTableBorder bg-newBgColorInner flex items-center gap-[8px] text-[13px] font-[600] text-textItemBlur">
          {t('all_topics', 'All topics')} ▾
        </div>
      </div>

      <div className="grid grid-cols-4 gap-[14px] mobile:grid-cols-2">
        {cards.map((c, i) => (
          <div
            key={i}
            className="border border-newTableBorder rounded-[14px] bg-newBgColorInner p-[16px] text-center"
          >
            <div className="w-[52px] h-[52px] rounded-full mx-auto mb-[10px] flex items-center justify-center font-[800] text-white bg-gradient-to-br from-[#1b3a44] to-[#0e7490]">
              {c.initial}
            </div>
            <div className="font-[700] text-[14px]">{c.name}</div>
            <div className="text-[12px] text-textItemBlur mt-[3px]">{c.meta}</div>
            <div className="text-[12px] text-textItemBlur mt-[10px] flex justify-center gap-[12px]">
              <span>{t('audience', 'Audience')} ·</span>
              <span>ER ·</span>
            </div>
            <div className="mt-[12px] h-[34px] rounded-[10px] border border-[#d82d7e]/40 text-[#ff74b0] flex items-center justify-center text-[12.5px] font-[700] cursor-pointer hover:bg-[#d82d7e]/10">
              {t('invite', 'Invite')}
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
          'bloggers_preview_note',
          'Catalogue preview. Audience and engagement figures appear once the data source is connected.'
        )}
      </div>
    </div>
  );
};
