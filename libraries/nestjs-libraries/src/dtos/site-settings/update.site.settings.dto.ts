import { IsArray, IsIn, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SITE_SETTING_KEYS } from '@gitroom/nestjs-libraries/database/prisma/site-settings/site-settings.catalog';

export class SiteSettingItemDto {
  // Only keys from the catalog are accepted, so the endpoint can never be used
  // to write arbitrary rows.
  @IsIn(SITE_SETTING_KEYS)
  key: string;

  // An empty string clears the stored value (falls back to the environment).
  @IsString()
  value: string;
}

export class UpdateSiteSettingsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SiteSettingItemDto)
  settings: SiteSettingItemDto[];
}
