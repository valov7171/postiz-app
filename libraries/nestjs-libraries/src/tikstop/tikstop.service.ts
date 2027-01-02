import { HttpException, Injectable } from '@nestjs/common';
import { SiteSettingsService } from '@gitroom/nestjs-libraries/database/prisma/site-settings/site-settings.service';

// TikStop channel-health check. This is a thin, super-admin-configurable proxy
// to the TikStop service (tikstop.online): the panel never stores TikStop data,
// it forwards the request and returns the JSON the service answers with. All
// configuration (on/off, endpoint, key) is read through SiteSettingsService, so
// it can be set either in the Site Settings admin page or via environment
// variables of the same name — exactly like the other platform integrations.
@Injectable()
export class TikStopService {
  private static readonly DEFAULT_URL = 'https://tikstop.online/api/check.php';
  private static readonly TIMEOUT_MS = 15000;

  constructor(private _siteSettings: SiteSettingsService) {}

  // Whether the feature is turned on. The "Check my channel" button in the user
  // cabinet is shown only when this is true.
  async isEnabled(): Promise<boolean> {
    const value = await this._siteSettings.getValue('TIKSTOP_ENABLED');
    return (value || '').trim().toLowerCase() === 'true';
  }

  async status(): Promise<{ enabled: boolean }> {
    return { enabled: await this.isEnabled() };
  }

  // Run a channel check through TikStop and return its JSON verbatim. `url` is
  // the channel handle or profile link; `platform`/`lang` are optional hints.
  async check(input: {
    url: string;
    platform?: string;
    lang?: string;
  }): Promise<any> {
    if (!(await this.isEnabled())) {
      throw new HttpException('TikStop integration is disabled', 400);
    }

    const base =
      (await this._siteSettings.getValue('TIKSTOP_API_URL')) ||
      TikStopService.DEFAULT_URL;
    const key = await this._siteSettings.getValue('TIKSTOP_API_KEY');

    let endpoint: URL;
    try {
      endpoint = new URL(base);
    } catch {
      throw new HttpException('TikStop endpoint is misconfigured', 500);
    }

    endpoint.searchParams.set('url', input.url);
    if (input.platform) {
      endpoint.searchParams.set('platform', input.platform);
    }
    if (input.lang) {
      endpoint.searchParams.set('lang', input.lang);
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      TikStopService.TIMEOUT_MS
    );

    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        // The key travels in a header (not the query string) so it never lands
        // in the TikStop web-server logs. check.php keeps ?key= as a fallback.
        ...(key ? { 'X-Check-Key': key } : {}),
      },
      signal: controller.signal,
    }).catch(() => null);
    clearTimeout(timeout);

    if (!response) {
      throw new HttpException('TikStop is unavailable, please try again', 502);
    }

    // TikStop answers with a structured { ok, ... } body on both success and
    // handled errors (reason: notfound / rate / blocked / bad / unsupported),
    // so forward that body verbatim — the cabinet reads `ok`/`reason` to decide
    // what to show. Only fail hard when the upstream gives nothing usable.
    const data = await response.json().catch(() => null);
    if (data && typeof data === 'object') {
      return data;
    }

    throw new HttpException(`TikStop check failed (${response.status})`, 502);
  }
}
