'use client';

import React, { FC, useCallback, useState } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useChannelCheckStatus } from '@gitroom/frontend/components/blogger/use.channel.check';

// Shape of the TikStop answer the backend (279) proxies back to us.
interface CheckResult {
  ok: boolean;
  reason?: string;
  health?: { score: number | null; grade?: string; label?: string };
  stats?: Record<string, number>;
  risks?: { key: string; level: 'high' | 'medium' | 'low'; title: string; detail?: string }[];
  recommendations?: string[];
  report_url?: string;
}

// "Check your channel" — the creator pastes their @handle or a profile link and
// gets a plain-language health read of the channel. A secondary action on the
// blogger home; only rendered when the instance has the feature enabled.
export const BloggerChannelCheck = () => {
  const t = useT();
  const fetch = useFetch();
  const { data: status } = useChannelCheckStatus();

  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async () => {
    const url = value.trim();
    if (!url || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/tikstop/check', {
        method: 'POST',
        body: JSON.stringify({ url, lang: 'ru' }),
      });
      let body: CheckResult | null = null;
      try {
        body = (await res.json()) as CheckResult;
      } catch {
        body = null;
      }
      if (!res.ok || !body?.ok) {
        setError(reasonText(t, body?.reason));
        return;
      }
      setResult(body);
    } catch {
      setError(
        t('blogger_check_failed', 'Не удалось проверить. Попробуйте позже.')
      );
    } finally {
      setLoading(false);
    }
  }, [value, loading, fetch, t]);

  // feature off for this instance — render nothing
  if (!status?.enabled) return null;

  return (
    <div className="flex flex-col gap-[12px] rounded-[12px] border border-newTableBorder bg-newColColor p-[16px]">
      <div className="flex flex-col gap-[2px]">
        <div className="text-[16px] font-[600] text-textColor">
          {t('blogger_check_title', 'Проверить свой канал')}
        </div>
        <div className="text-[13px] text-textColor/60">
          {t(
            'blogger_check_subtitle',
            'Посмотрите, насколько здоров ваш канал.'
          )}
        </div>
      </div>

      <div className="flex gap-[8px] mobile:flex-col">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && check()}
          placeholder={t('blogger_check_placeholder', '＠ник или ссылка')}
          className="flex-1 h-[44px] px-[14px] rounded-[8px] bg-newBgColor border border-newTableBorder text-textColor text-[14px] outline-none focus:border-btnPrimary"
        />
        <button
          onClick={check}
          disabled={loading || !value.trim()}
          className="h-[44px] px-[20px] rounded-[8px] bg-btnPrimary text-white text-[14px] font-[500] disabled:opacity-50 whitespace-nowrap"
        >
          {loading
            ? t('loading', 'Загрузка…')
            : t('blogger_check_button', 'Проверить')}
        </button>
      </div>

      {error && (
        <div className="text-[13px] text-red-400 bg-red-500/10 rounded-[8px] px-[12px] py-[10px]">
          {error}
        </div>
      )}

      {result && <ResultCard t={t} result={result} />}
    </div>
  );
};

// Maps a backend reason code to a friendly Russian line.
const reasonText = (t: (k: string, d: string) => string, reason?: string) => {
  switch (reason) {
    case 'notfound':
      return t('blogger_check_notfound', 'Канал не найден. Проверьте ник или ссылку.');
    case 'rate':
      return t('blogger_check_rate', 'Слишком много запросов. Попробуйте чуть позже.');
    case 'blocked':
      return t('blogger_check_blocked', 'Канал закрыт или недоступен для проверки.');
    case 'unsupported':
      return t('blogger_check_unsupported', 'Эта площадка пока не поддерживается.');
    case 'bad':
      return t('blogger_check_bad', 'Не удалось распознать ник или ссылку.');
    default:
      return t('blogger_check_failed', 'Не удалось проверить. Попробуйте позже.');
  }
};

const GRADE_COLORS: Record<string, string> = {
  A: 'bg-green-500',
  B: 'bg-green-500',
  C: 'bg-yellow-500',
  D: 'bg-orange-500',
  E: 'bg-red-500',
};

const RISK_COLORS: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-orange-500',
  low: 'bg-yellow-500',
};

const ResultCard: FC<{
  t: (k: string, d: string) => string;
  result: CheckResult;
}> = ({ t, result }) => {
  const { health, stats, risks, recommendations, report_url } = result;
  return (
    <div className="flex flex-col gap-[14px] pt-[4px]">
      {/* health score */}
      {health && typeof health.score === 'number' && (
        <div className="flex items-center gap-[12px]">
          <div
            className={`w-[48px] h-[48px] rounded-full flex items-center justify-center text-white text-[18px] font-[700] ${
              GRADE_COLORS[health.grade || ''] || 'bg-btnPrimary'
            }`}
          >
            {health.score}
          </div>
          <div className="flex flex-col">
            {health.label && (
              <div className="text-[15px] font-[600] text-textColor">
                {health.label}
              </div>
            )}
            {health.grade && (
              <div className="text-[12px] text-textColor/60">
                {t('blogger_check_grade', 'Оценка')} {health.grade}
              </div>
            )}
          </div>
        </div>
      )}

      {/* a few key numbers */}
      {stats && (
        <div className="flex flex-wrap gap-[8px]">
          {STAT_FIELDS.map(([key, label]) =>
            typeof stats[key] === 'number' ? (
              <div
                key={key}
                className="flex flex-col px-[12px] py-[8px] rounded-[8px] bg-newBgColor border border-newTableBorder min-w-[84px]"
              >
                <span className="text-[16px] font-[600] text-textColor">
                  {formatNumber(stats[key])}
                </span>
                <span className="text-[11px] text-textColor/60">
                  {t(label[0], label[1])}
                </span>
              </div>
            ) : null
          )}
        </div>
      )}

      {/* risks */}
      {!!risks?.length && (
        <div className="flex flex-col gap-[8px]">
          {risks.map((risk) => (
            <div key={risk.key} className="flex gap-[8px]">
              <span
                className={`mt-[6px] w-[8px] h-[8px] rounded-full shrink-0 ${
                  RISK_COLORS[risk.level] || 'bg-yellow-500'
                }`}
              />
              <div className="flex flex-col">
                <span className="text-[13px] font-[500] text-textColor">
                  {risk.title}
                </span>
                {risk.detail && (
                  <span className="text-[12px] text-textColor/60">
                    {risk.detail}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* what to do */}
      {!!recommendations?.length && (
        <ul className="flex flex-col gap-[6px] list-disc ps-[18px]">
          {recommendations.map((rec, i) => (
            <li key={i} className="text-[13px] text-textColor/80">
              {rec}
            </li>
          ))}
        </ul>
      )}

      {report_url && (
        <a
          href={report_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] text-btnPrimary hover:underline"
        >
          {t('blogger_check_full_report', 'Подробный отчёт →')}
        </a>
      )}
    </div>
  );
};

// Stats we surface, with their labels. The rest of the payload is ignored.
const STAT_FIELDS: [string, [string, string]][] = [
  ['followers', ['blogger_check_followers', 'Подписчики']],
  ['likes', ['blogger_check_likes', 'Лайки']],
  ['videos', ['blogger_check_videos', 'Ролики']],
];

// 12300 -> 12.3K, keeping it short like a phone app
const formatNumber = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
};
