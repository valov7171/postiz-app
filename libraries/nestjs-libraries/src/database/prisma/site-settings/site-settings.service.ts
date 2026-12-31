import { Injectable } from '@nestjs/common';
import { SiteSettingsRepository } from '@gitroom/nestjs-libraries/database/prisma/site-settings/site-settings.repository';
import { EncryptionService } from '@gitroom/nestjs-libraries/services/encryption.service';
import {
  SITE_SETTINGS,
  SITE_SETTINGS_BY_KEY,
  SITE_SETTING_CATEGORIES,
} from '@gitroom/nestjs-libraries/database/prisma/site-settings/site-settings.catalog';

export interface SiteSettingValueView {
  key: string;
  // Whether a value is stored in the database for this key.
  isSet: boolean;
  // Whether the environment already provides a value of the same name.
  envSet: boolean;
  // Only present for non-secret settings; a secret value is never returned.
  value?: string;
}

@Injectable()
export class SiteSettingsService {
  constructor(
    private _siteSettingsRepository: SiteSettingsRepository,
    private _encryptionService: EncryptionService
  ) {}

  // Everything the admin page needs: the catalog (what can be set) and a safe
  // view of the current values (secrets reduced to a boolean).
  async getAdminView() {
    const rows = await this._siteSettingsRepository.list();
    const stored = new Map(rows.map((row) => [row.key, row]));

    const values: SiteSettingValueView[] = [];
    for (const definition of SITE_SETTINGS) {
      const row = stored.get(definition.key);
      const view: SiteSettingValueView = {
        key: definition.key,
        isSet: !!row,
        envSet: !!process.env[definition.key],
      };

      // Non-secret settings (public ids, hosts, from-addresses) are shown so
      // the admin can read and edit them; secrets only report that they exist.
      if (row && !definition.secret) {
        view.value = await this._encryptionService.decrypt(row.value);
      }

      values.push(view);
    }

    return {
      categories: SITE_SETTING_CATEGORIES,
      settings: SITE_SETTINGS,
      values,
      // Tells the UI whether at-rest encryption is actually active on the
      // server, so it can warn the admin if secrets would be stored plain.
      encryptionActive: this._encryptionService.canEncrypt(),
    };
  }

  async update(
    items: { key: string; value: string }[],
    updatedBy?: string
  ) {
    for (const item of items) {
      const definition = SITE_SETTINGS_BY_KEY[item.key];
      // The DTO already guards the keys; this is a second line of defence.
      if (!definition) {
        continue;
      }

      await this._siteSettingsRepository.upsert(
        definition.key,
        item.value.trim(),
        definition.category,
        definition.secret,
        updatedBy
      );
    }

    return this.getAdminView();
  }

  // The resolved value for server side use: the stored value first, then the
  // environment variable of the same name. This is the hook future connection
  // code reads instead of process.env directly.
  async getValue(key: string): Promise<string | undefined> {
    const stored = await this._siteSettingsRepository.getDecrypted(key);
    if (stored) {
      return stored;
    }

    return process.env[key] || undefined;
  }
}
