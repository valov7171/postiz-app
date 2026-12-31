import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { EncryptionService } from '@gitroom/nestjs-libraries/services/encryption.service';

@Injectable()
export class SiteSettingsRepository {
  constructor(
    private _siteSettings: PrismaRepository<'siteSetting'>,
    private _encryptionService: EncryptionService
  ) {}

  // Only the key and metadata leave the repository here; the encrypted value
  // never goes out as it is. The service decides what to expose.
  list() {
    return this._siteSettings.model.siteSetting.findMany({
      select: { key: true, value: true, category: true, secret: true },
      orderBy: { key: 'asc' },
    });
  }

  // The plain value for server side consumers (never a controller response).
  async getDecrypted(key: string): Promise<string | undefined> {
    const row = await this._siteSettings.model.siteSetting.findUnique({
      where: { key },
      select: { value: true },
    });

    if (!row) {
      return undefined;
    }

    return this._encryptionService.decrypt(row.value);
  }

  // An empty value clears the stored setting so the code falls back to the
  // environment variable of the same name.
  async upsert(
    key: string,
    value: string,
    category: string,
    secret: boolean,
    updatedBy?: string
  ) {
    if (!value) {
      await this._siteSettings.model.siteSetting.deleteMany({ where: { key } });
      return;
    }

    const encrypted = await this._encryptionService.encrypt(value);
    await this._siteSettings.model.siteSetting.upsert({
      where: { key },
      create: { key, value: encrypted, category, secret, updatedBy },
      update: { value: encrypted, category, secret, updatedBy },
      select: { id: true },
    });
  }
}
