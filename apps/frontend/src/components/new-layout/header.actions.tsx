'use client';

import { FC, ReactNode } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

interface HeaderAction {
  name: string;
  path: string;
  icon: ReactNode;
  primary?: boolean;
}

// Quick actions that fill the empty area of the top bar and keep it balanced.
// Plain navigation links only (no calendar context), so this is safe anywhere
// the header renders. Hidden on phones, where the top bar is already tight.
export const HeaderActions: FC = () => {
  const t = useT();
  const currentPath = usePathname();

  const actions: HeaderAction[] = [
    {
      name: t('create_new_post', 'Create Post'),
      path: '/launches',
      primary: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 21 20"
          fill="none"
        >
          <path
            d="M10.5001 4.16699V15.8337M4.66675 10.0003H16.3334"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      name: t('analytics', 'Analytics'),
      path: '/analytics',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="17"
          viewBox="0 0 20 19"
          fill="none"
        >
          <path
            d="M18.5 18H3.01111C2.48217 18 2.2177 18 2.01568 17.8971C1.83797 17.8065 1.69349 17.662 1.60294 17.4843C1.5 17.2823 1.5 17.0178 1.5 16.4889V1M18.5 4.77778L13.3676 9.91019C13.1806 10.0972 13.0871 10.1907 12.9793 10.2257C12.8844 10.2565 12.7823 10.2565 12.6874 10.2257C12.5796 10.1907 12.4861 10.0972 12.2991 9.91019L10.5343 8.14537C10.3472 7.95836 10.2537 7.86486 10.1459 7.82982C10.0511 7.79901 9.94892 7.79901 9.85407 7.82982C9.74625 7.86486 9.65275 7.95836 9.46574 8.14537L5.27778 12.3333M18.5 4.77778H14.7222M18.5 4.77778V8.55556"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      name: t('media', 'Media'),
      path: '/media',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 20 21"
          fill="none"
        >
          <path
            d="M7.50008 3L6.66675 7.16667M13.3334 3L12.5001 7.16667M18.3334 7.16667H1.66675M5.66675 18H14.3334C15.7335 18 16.4336 18 16.9684 17.7275C17.4388 17.4878 17.8212 17.1054 18.0609 16.635C18.3334 16.1002 18.3334 15.4001 18.3334 14V7C18.3334 5.59987 18.3334 4.8998 18.0609 4.36502C17.8212 3.89462 17.4388 3.51217 16.9684 3.27248C16.4336 3 15.7335 3 14.3334 3H5.66675C4.26662 3 3.56655 3 3.03177 3.27248C2.56137 3.51217 2.17892 3.89462 1.93923 4.36502C1.66675 4.8998 1.66675 5.59987 1.66675 7V14C1.66675 15.4001 1.66675 16.1002 1.93923 16.635C2.17892 17.1054 2.56137 17.4878 3.03177 17.7275C3.56655 18 4.26662 18 5.66675 18Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex mobile:hidden flex-1 justify-center items-center gap-[8px] px-[12px]">
      {actions.map((action) => {
        const isActive = currentPath.indexOf(action.path) === 0;
        return (
          <Link
            key={action.path}
            href={action.path}
            prefetch={true}
            title={action.name}
            // brand-teal gradient + soft glow for the primary CTA so the bar
            // has a fresh focal point instead of a flat button
            style={
              action.primary
                ? {
                    background:
                      'linear-gradient(135deg, #0e7490 0%, #0ea5a4 100%)',
                    boxShadow: '0 4px 16px -2px rgba(14, 165, 164, 0.45)',
                  }
                : undefined
            }
            className={clsx(
              'h-[40px] px-[14px] rounded-[10px] flex items-center gap-[8px] text-[14px] font-[600] whitespace-nowrap transition-all outline-none',
              action.primary
                ? 'text-white hover:brightness-110 hover:-translate-y-[1px]'
                : isActive
                  ? 'text-textItemFocused bg-boxFocused'
                  : 'text-textItemBlur hover:text-newTextColor hover:bg-boxFocused'
            )}
          >
            {action.icon}
            {/* full label on wide screens; icon-only on narrower desktops so
                the right-hand icon cluster is never crowded */}
            <span className="iconBreak:hidden">{action.name}</span>
          </Link>
        );
      })}
    </div>
  );
};
