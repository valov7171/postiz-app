'use client';

import React, { FC, useCallback, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { Button } from '@gitroom/react/form/button';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

type AccountType = 'ADVERTISER' | 'BLOGGER' | null;

interface ModUser {
  id: string;
  email: string;
  name: string | null;
  lastName: string | null;
  accountType: AccountType;
  verified: boolean;
  blocked: boolean;
  isSuperAdmin: boolean;
  createdAt: string;
  _count: { organizations: number };
}

interface UsersResponse {
  items: ModUser[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

interface LogItem {
  id: string;
  actorUserId: string;
  targetUserId: string;
  action: string;
  details: string | null;
  createdAt: string;
  actorEmail: string | null;
  targetEmail: string | null;
}

interface LogResponse {
  items: LogItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

const useUsers = (query: string) => {
  const fetch = useFetch();
  return useSWR<UsersResponse>(
    `/admin/moderation/users?${query}`,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load users');
      }
      return res.json();
    },
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );
};

const useLog = (query: string) => {
  const fetch = useFetch();
  return useSWR<LogResponse>(
    `/admin/moderation/log?${query}`,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load log');
      }
      return res.json();
    },
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );
};

export const AdminModerationComponent: FC = () => {
  const user = useUser();
  const fetch = useFetch();
  const toaster = useToaster();
  const t = useT();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<string>('');
  const [logTarget, setLogTarget] = useState<{ id: string; email: string } | null>(
    null
  );

  const usersQuery = new URLSearchParams({
    page: String(page),
    limit: '20',
    ...(search ? { search } : {}),
    ...(type ? { type } : {}),
    ...(status ? { status } : {}),
  }).toString();

  const { data, isLoading, error, mutate } = useUsers(usersQuery);

  const logQuery = new URLSearchParams({
    limit: '30',
    ...(logTarget ? { targetUserId: logTarget.id } : {}),
  }).toString();
  const { data: logData, mutate: mutateLog } = useLog(logQuery);

  const applySearch = useCallback(() => {
    setPage(0);
    setSearch(searchInput.trim());
  }, [searchInput]);

  const act = useCallback(
    async (url: string, body: object, key: string) => {
      setPending(key);
      try {
        const res = await fetch(url, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || 'failed');
        }
        await mutate();
        await mutateLog();
        toaster.show(t('moderation_done', 'Done'), 'success');
      } catch (e: any) {
        toaster.show(
          e?.message
            ? `${t('moderation_failed', 'Action failed')}: ${e.message}`
            : t('moderation_failed', 'Action failed'),
          'warning'
        );
      } finally {
        setPending('');
      }
    },
    [fetch, mutate, mutateLog, toaster, t]
  );

  if (!user?.isSuperAdmin) {
    return (
      <div className="text-textColor p-[20px]">
        {t('no_access', 'You do not have access to this page.')}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="text-[20px] font-[600]">
        {t('moderation', 'Account moderation')}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-[8px] items-end bg-newBgColorInner border border-newTableBorder rounded-[8px] p-[12px]">
        <div className="flex flex-col gap-[6px]">
          <div className="text-[12px] opacity-70">{t('search', 'Search')}</div>
          <input
            type="text"
            value={searchInput}
            placeholder={t('moderation_search_ph', 'email or name')}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            className="bg-newBgColorInner h-[38px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor"
          />
        </div>
        <div className="flex flex-col gap-[6px]">
          <div className="text-[12px] opacity-70">{t('type', 'Type')}</div>
          <select
            value={type}
            onChange={(e) => {
              setPage(0);
              setType(e.target.value);
            }}
            className="bg-newBgColorInner h-[38px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor"
          >
            <option value="">{t('all', 'All')}</option>
            <option value="ADVERTISER">{t('advertiser', 'Advertiser')}</option>
            <option value="BLOGGER">{t('blogger', 'Blogger')}</option>
          </select>
        </div>
        <div className="flex flex-col gap-[6px]">
          <div className="text-[12px] opacity-70">{t('status', 'Status')}</div>
          <select
            value={status}
            onChange={(e) => {
              setPage(0);
              setStatus(e.target.value);
            }}
            className="bg-newBgColorInner h-[38px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor"
          >
            <option value="">{t('all', 'All')}</option>
            <option value="active">{t('active', 'Active')}</option>
            <option value="blocked">{t('blocked', 'Blocked')}</option>
            <option value="verified">{t('verified', 'Verified')}</option>
            <option value="unverified">{t('unverified', 'Unverified')}</option>
          </select>
        </div>
        <Button onClick={applySearch}>{t('apply', 'Apply')}</Button>
      </div>

      {/* Users table */}
      {isLoading ? (
        <LoadingComponent />
      ) : error || !data ? (
        <div className="text-red-400">
          {t('moderation_load_failed', 'Failed to load users.')}
        </div>
      ) : (
        <div className="border border-newTableBorder rounded-[8px] overflow-hidden">
          <div className="grid grid-cols-[1.6fr_1fr_140px_120px_120px_90px] gap-[8px] px-[12px] py-[10px] bg-newBgColorInner text-[12px] uppercase opacity-70 border-b border-newTableBorder">
            <div>{t('user', 'User')}</div>
            <div>{t('type', 'Type')}</div>
            <div>{t('verified', 'Verified')}</div>
            <div>{t('blocked', 'Blocked')}</div>
            <div>{t('orgs', 'Orgs')}</div>
            <div className="text-right">{t('log', 'Log')}</div>
          </div>

          {data.items.length === 0 ? (
            <div className="px-[12px] py-[14px] text-[13px] opacity-70">
              {t('moderation_no_users', 'No users for this filter.')}
            </div>
          ) : (
            data.items.map((u) => (
              <div
                key={u.id}
                className="grid grid-cols-[1.6fr_1fr_140px_120px_120px_90px] gap-[8px] px-[12px] py-[10px] text-[13px] border-b border-newTableBorder last:border-b-0 items-center"
              >
                <div className="flex flex-col min-w-0">
                  <div className="truncate">{u.email}</div>
                  <div className="text-[11px] opacity-60 truncate">
                    {[u.name, u.lastName].filter(Boolean).join(' ') || '—'}
                    {u.isSuperAdmin && (
                      <span className="ml-[6px] text-forth">
                        {t('super_admin', 'super admin')}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <select
                    value={u.accountType || ''}
                    disabled={pending === `type:${u.id}`}
                    onChange={(e) =>
                      act(
                        '/admin/moderation/type',
                        {
                          userId: u.id,
                          accountType: e.target.value || null,
                        },
                        `type:${u.id}`
                      )
                    }
                    className="w-full bg-newBgColorInner h-[32px] border border-newTableBorder rounded-[8px] px-[8px] text-[13px] text-textColor"
                  >
                    <option value="">—</option>
                    <option value="ADVERTISER">
                      {t('advertiser', 'Advertiser')}
                    </option>
                    <option value="BLOGGER">{t('blogger', 'Blogger')}</option>
                  </select>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={pending === `verify:${u.id}`}
                    onClick={() =>
                      act(
                        '/admin/moderation/verify',
                        { userId: u.id, verified: !u.verified },
                        `verify:${u.id}`
                      )
                    }
                    className={`h-[30px] px-[10px] rounded-[8px] text-[12px] border cursor-pointer whitespace-nowrap ${
                      u.verified
                        ? 'bg-forth text-white border-forth'
                        : 'bg-newBgColorInner text-textColor border-newTableBorder hover:bg-tableBorder'
                    }`}
                  >
                    {u.verified
                      ? t('moderation_verified', 'Verified')
                      : t('moderation_verify', 'Verify')}
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={
                      pending === `block:${u.id}` || u.isSuperAdmin
                    }
                    title={
                      u.isSuperAdmin
                        ? t(
                            'moderation_cant_block_admin',
                            'A super admin cannot be blocked'
                          )
                        : ''
                    }
                    onClick={() =>
                      act(
                        '/admin/moderation/block',
                        { userId: u.id, blocked: !u.blocked },
                        `block:${u.id}`
                      )
                    }
                    className={`h-[30px] px-[10px] rounded-[8px] text-[12px] border whitespace-nowrap ${
                      u.isSuperAdmin
                        ? 'opacity-40 border-newTableBorder'
                        : u.blocked
                        ? 'bg-red-500 text-white border-red-500 cursor-pointer'
                        : 'bg-newBgColorInner text-textColor border-newTableBorder hover:bg-tableBorder cursor-pointer'
                    }`}
                  >
                    {u.blocked
                      ? t('moderation_blocked', 'Blocked')
                      : t('moderation_block', 'Block')}
                  </button>
                </div>

                <div>{u._count?.organizations ?? 0}</div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setLogTarget({ id: u.id, email: u.email })}
                    className="h-[28px] px-[8px] rounded-[8px] text-[12px] border border-newTableBorder bg-newBgColorInner text-textColor hover:bg-tableBorder cursor-pointer"
                  >
                    {t('history', 'History')}
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between px-[12px] py-[10px] bg-newBgColorInner border-t border-newTableBorder text-[13px]">
            <div className="opacity-70">
              {t('total', 'Total')}: {data.total}
            </div>
            <div className="flex gap-[8px]">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="h-[30px] px-[10px] rounded-[8px] text-[12px] border border-newTableBorder bg-newBgColorInner disabled:opacity-40 cursor-pointer"
              >
                {t('prev', 'Prev')}
              </button>
              <div className="h-[30px] px-[8px] flex items-center opacity-70">
                {page + 1}
              </div>
              <button
                type="button"
                disabled={!data.hasMore}
                onClick={() => setPage((p) => p + 1)}
                className="h-[30px] px-[10px] rounded-[8px] text-[12px] border border-newTableBorder bg-newBgColorInner disabled:opacity-40 cursor-pointer"
              >
                {t('next', 'Next')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Moderation log */}
      <div className="border border-newTableBorder rounded-[8px] overflow-hidden">
        <div className="flex items-center justify-between px-[12px] py-[10px] bg-newBgColorInner border-b border-newTableBorder">
          <div className="text-[13px] uppercase opacity-70">
            {t('moderation_log', 'Moderation log')}
            {logTarget && (
              <span className="ml-[8px] normal-case opacity-100">
                — {logTarget.email}
              </span>
            )}
          </div>
          {logTarget && (
            <button
              type="button"
              onClick={() => setLogTarget(null)}
              className="h-[28px] px-[8px] rounded-[8px] text-[12px] border border-newTableBorder bg-newBgColorInner text-textColor hover:bg-tableBorder cursor-pointer"
            >
              {t('show_all', 'Show all')}
            </button>
          )}
        </div>
        {!logData || logData.items.length === 0 ? (
          <div className="px-[12px] py-[12px] text-[13px] opacity-70">
            {t('moderation_no_log', 'No moderation actions yet.')}
          </div>
        ) : (
          logData.items.map((item) => (
            <div
              key={item.id}
              className="px-[12px] py-[8px] text-[13px] border-b border-newTableBorder last:border-b-0 flex flex-wrap gap-x-[8px]"
            >
              <span className="opacity-60">
                {new Date(item.createdAt).toLocaleString()}
              </span>
              <span className="text-forth">{item.actorEmail || item.actorUserId}</span>
              <span className="font-[600]">{item.action}</span>
              {item.details && <span className="opacity-80">({item.details})</span>}
              <span className="opacity-60">→</span>
              <span>{item.targetEmail || item.targetUserId}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
