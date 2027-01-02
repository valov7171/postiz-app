// The catalog of platform-wide settings the super admin manages from the
// "Site Settings" admin page. The `key` is the exact environment variable the
// code already reads, so a value stored here can later be resolved with an
// env fallback without renaming anything.
//
// `secret: true` values are never sent back to the browser (only whether they
// are set); `secret: false` values (public ids, hosts, from-addresses) are
// returned as they are so the admin can see and edit them.
export interface SiteSettingDefinition {
  key: string;
  label: string;
  category: string;
  secret: boolean;
  placeholder?: string;
}

export interface SiteSettingCategory {
  id: string;
  title: string;
  description?: string;
}

export const SITE_SETTING_CATEGORIES: SiteSettingCategory[] = [
  { id: 'ai', title: 'ИИ-ассистент' },
  { id: 'email', title: 'Email delivery' },
  { id: 'facebook', title: 'Facebook & Instagram' },
  { id: 'x', title: 'X' },
  { id: 'linkedin', title: 'LinkedIn' },
  { id: 'youtube', title: 'YouTube (Google)' },
  { id: 'tiktok', title: 'TikTok' },
  { id: 'pinterest', title: 'Pinterest' },
  { id: 'threads', title: 'Threads' },
  { id: 'discord', title: 'Discord' },
  { id: 'telegram', title: 'Telegram' },
  { id: 'reddit', title: 'Reddit' },
  { id: 'mastodon', title: 'Mastodon' },
  {
    id: 'tikstop',
    title: 'TikStop — проверка каналов',
    description:
      'Кнопка «Проверить свой канал» в кабинете. Пока выключено — кнопка не показывается.',
  },
];

export const SITE_SETTINGS: SiteSettingDefinition[] = [
  // AI
  {
    key: 'ANTHROPIC_API_KEY',
    label: 'Ключ Claude (ИИ-ассистент)',
    category: 'ai',
    secret: true,
    placeholder: 'sk-ant-...',
  },
  // Still used for AI image generation, which has no Claude equivalent.
  {
    key: 'OPENAI_API_KEY',
    label: 'Ключ OpenAI (генерация изображений)',
    category: 'ai',
    secret: true,
  },

  // Email delivery
  {
    key: 'EMAIL_PROVIDER',
    label: 'Email provider (e.g. resend)',
    category: 'email',
    secret: false,
    placeholder: 'resend',
  },
  {
    key: 'EMAIL_FROM_ADDRESS',
    label: 'From address',
    category: 'email',
    secret: false,
  },
  {
    key: 'EMAIL_FROM_NAME',
    label: 'From name',
    category: 'email',
    secret: false,
  },
  { key: 'RESEND_API_KEY', label: 'Resend API key', category: 'email', secret: true },

  // Facebook & Instagram (Instagram uses the same app credentials)
  { key: 'FACEBOOK_APP_ID', label: 'App ID', category: 'facebook', secret: false },
  { key: 'FACEBOOK_APP_SECRET', label: 'App secret', category: 'facebook', secret: true },

  // X
  { key: 'X_API_KEY', label: 'API key', category: 'x', secret: true },
  { key: 'X_API_SECRET', label: 'API secret', category: 'x', secret: true },
  { key: 'X_CLIENT_ID', label: 'OAuth 2.0 client id', category: 'x', secret: false },
  { key: 'X_CLIENT_SECRET', label: 'OAuth 2.0 client secret', category: 'x', secret: true },

  // LinkedIn
  { key: 'LINKEDIN_CLIENT_ID', label: 'Client id', category: 'linkedin', secret: false },
  { key: 'LINKEDIN_CLIENT_SECRET', label: 'Client secret', category: 'linkedin', secret: true },

  // YouTube (Google)
  { key: 'YOUTUBE_CLIENT_ID', label: 'Client id', category: 'youtube', secret: false },
  { key: 'YOUTUBE_CLIENT_SECRET', label: 'Client secret', category: 'youtube', secret: true },

  // TikTok
  { key: 'TIKTOK_CLIENT_ID', label: 'Client key', category: 'tiktok', secret: false },
  { key: 'TIKTOK_CLIENT_SECRET', label: 'Client secret', category: 'tiktok', secret: true },

  // Pinterest
  { key: 'PINTEREST_CLIENT_ID', label: 'App id', category: 'pinterest', secret: false },
  { key: 'PINTEREST_CLIENT_SECRET', label: 'App secret', category: 'pinterest', secret: true },

  // Threads
  { key: 'THREADS_APP_ID', label: 'App id', category: 'threads', secret: false },
  { key: 'THREADS_APP_SECRET', label: 'App secret', category: 'threads', secret: true },

  // Discord
  { key: 'DISCORD_CLIENT_ID', label: 'Client id', category: 'discord', secret: false },
  { key: 'DISCORD_CLIENT_SECRET', label: 'Client secret', category: 'discord', secret: true },
  { key: 'DISCORD_BOT_TOKEN_ID', label: 'Bot token', category: 'discord', secret: true },

  // Telegram
  { key: 'TELEGRAM_TOKEN', label: 'Bot token', category: 'telegram', secret: true },

  // Reddit
  { key: 'REDDIT_CLIENT_ID', label: 'Client id', category: 'reddit', secret: false },
  { key: 'REDDIT_CLIENT_SECRET', label: 'Client secret', category: 'reddit', secret: true },

  // Mastodon
  { key: 'MASTODON_URL', label: 'Instance URL', category: 'mastodon', secret: false },
  { key: 'MASTODON_CLIENT_ID', label: 'Client id', category: 'mastodon', secret: false },
  { key: 'MASTODON_CLIENT_SECRET', label: 'Client secret', category: 'mastodon', secret: true },

  // TikStop (channel health check)
  {
    key: 'TIKSTOP_ENABLED',
    label: 'Включить проверку каналов (true/false)',
    category: 'tikstop',
    secret: false,
    placeholder: 'true',
  },
  {
    key: 'TIKSTOP_API_URL',
    label: 'URL проверки TikStop',
    category: 'tikstop',
    secret: false,
    placeholder: 'https://tikstop.online/api/check.php',
  },
  {
    key: 'TIKSTOP_API_KEY',
    label: 'Ключ TikStop (если требуется)',
    category: 'tikstop',
    secret: true,
  },
];

export const SITE_SETTINGS_BY_KEY: Record<string, SiteSettingDefinition> =
  SITE_SETTINGS.reduce((all, item) => {
    all[item.key] = item;
    return all;
  }, {} as Record<string, SiteSettingDefinition>);

// The keys the update endpoint accepts; anything else is rejected by the DTO.
export const SITE_SETTING_KEYS = SITE_SETTINGS.map((item) => item.key);
