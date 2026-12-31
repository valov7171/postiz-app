'use client';

import React, { FC, useCallback, useMemo, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { Button } from '@gitroom/react/form/button';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

interface SettingDefinition {
  key: string;
  label: string;
  category: string;
  secret: boolean;
  placeholder?: string;
}

interface CategoryDefinition {
  id: string;
  title: string;
  description?: string;
}

interface SettingValue {
  key: string;
  isSet: boolean;
  envSet: boolean;
  value?: string;
}

interface SiteSettingsResponse {
  categories: CategoryDefinition[];
  settings: SettingDefinition[];
  values: SettingValue[];
  encryptionActive: boolean;
}

const useSiteSettings = () => {
  const fetch = useFetch();
  return useSWR<SiteSettingsResponse>(
    '/admin/site-settings',
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load site settings');
      }
      return res.json();
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );
};

export const AdminSiteSettingsComponent: FC = () => {
  const user = useUser();
  const fetch = useFetch();
  const toaster = useToaster();
  const t = useT();
  const { data, isLoading, error, mutate } = useSiteSettings();

  // Only the fields the admin has actually edited are kept here, so an
  // untouched secret is never sent (and therefore never cleared) on save.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const valueByKey = useMemo(() => {
    const map: Record<string, SettingValue> = {};
    (data?.values || []).forEach((value) => {
      map[value.key] = value;
    });
    return map;
  }, [data]);

  const setDraft = useCallback((key: string, value: string) => {
    setDrafts((current) => ({ ...current, [key]: value }));
  }, []);

  const save = useCallback(async () => {
    const settings = Object.keys(drafts).map((key) => ({
      key,
      value: drafts[key],
    }));

    if (settings.length === 0) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/admin/site-settings', {
        method: 'POST',
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) {
        throw new Error('save failed');
      }
      const fresh = (await res.json()) as SiteSettingsResponse;
      await mutate(fresh, { revalidate: false });
      setDrafts({});
      toaster.show(t('settings_updated', 'Settings updated'), 'success');
    } catch {
      toaster.show(t('settings_save_failed', 'Could not save settings'), 'warning');
    } finally {
      setSaving(false);
    }
  }, [drafts, fetch, mutate, toaster, t]);

  if (!user?.isSuperAdmin) {
    return (
      <div className="text-textColor p-[20px]">
        {t('no_access', 'You do not have access to this page.')}
      </div>
    );
  }

  if (isLoading) {
    return <LoadingComponent />;
  }

  if (error || !data) {
    return (
      <div className="text-red-400">
        {t('site_settings_load_failed', 'Failed to load site settings.')}
      </div>
    );
  }

  const dirty = Object.keys(drafts).length > 0;

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="flex items-center justify-between gap-[12px]">
        <div className="text-[20px] font-[600]">
          {t('site_settings', 'Site Settings')}
        </div>
        <Button onClick={save} disabled={!dirty || saving}>
          {saving ? t('saving', 'Saving...') : t('save_changes', 'Save changes')}
        </Button>
      </div>

      <div className="text-[13px] opacity-70 max-w-[720px]">
        {t(
          'site_settings_intro',
          'Platform keys and connection credentials. Values are stored encrypted on the server and are never sent back to the browser — a secret only shows whether it is set.'
        )}
      </div>

      {!data.encryptionActive && (
        <div className="border border-yellow-500/50 bg-yellow-500/10 text-[13px] rounded-[8px] p-[12px]">
          {t(
            'site_settings_encryption_off',
            'Warning: at-rest encryption is not active on the server (ENCRYPTION_PROVIDER / ENCRYPTION_KEY are not set). Secrets entered here would be stored without encryption. Set them up before saving secrets.'
          )}
        </div>
      )}

      {data.categories.map((category) => {
        const items = data.settings.filter(
          (setting) => setting.category === category.id
        );
        if (items.length === 0) {
          return null;
        }

        return (
          <div
            key={category.id}
            className="border border-newTableBorder rounded-[8px] overflow-hidden"
          >
            <div className="px-[12px] py-[10px] bg-newBgColorInner text-[13px] uppercase opacity-70 border-b border-newTableBorder">
              {category.title}
            </div>
            <div className="flex flex-col">
              {items.map((setting) => {
                const value = valueByKey[setting.key];
                const isSet = !!value?.isSet;
                const envSet = !!value?.envSet;
                const draftValue = drafts[setting.key];
                const inputValue =
                  draftValue !== undefined
                    ? draftValue
                    : setting.secret
                    ? ''
                    : value?.value || '';

                return (
                  <div
                    key={setting.key}
                    className="grid grid-cols-[minmax(200px,280px)_1fr] gap-[12px] items-center px-[12px] py-[10px] border-b border-newTableBorder last:border-b-0"
                  >
                    <div className="flex flex-col gap-[2px]">
                      <div className="text-[14px]">{setting.label}</div>
                      <div className="text-[11px] opacity-50 font-mono break-all">
                        {setting.key}
                      </div>
                      <div className="flex gap-[6px] text-[11px]">
                        {isSet && (
                          <span className="text-forth">
                            {t('site_settings_saved', 'saved')}
                          </span>
                        )}
                        {!isSet && envSet && (
                          <span className="opacity-60">
                            {t('site_settings_from_env', 'from environment')}
                          </span>
                        )}
                        {!isSet && !envSet && (
                          <span className="opacity-40">
                            {t('site_settings_not_set', 'not set')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-[8px]">
                      <input
                        type={setting.secret ? 'password' : 'text'}
                        autoComplete="off"
                        value={inputValue}
                        placeholder={
                          setting.secret && isSet
                            ? t(
                                'site_settings_secret_placeholder',
                                'saved — type to replace'
                              )
                            : setting.placeholder || ''
                        }
                        onChange={(e) => setDraft(setting.key, e.target.value)}
                        className="flex-1 bg-newBgColorInner h-[38px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor"
                      />
                      {isSet && (
                        <button
                          type="button"
                          onClick={() => setDraft(setting.key, '')}
                          className="h-[32px] px-[10px] rounded-[8px] text-[12px] border border-newTableBorder bg-newBgColorInner text-textColor hover:bg-tableBorder cursor-pointer whitespace-nowrap"
                        >
                          {t('site_settings_clear', 'Clear')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
