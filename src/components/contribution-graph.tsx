'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { localized } from '@/lib/i18n';
import calendar from '@/data/contributions.json';

const levels: Record<string, number> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
type Day = (typeof calendar.weeks)[number]['contributionDays'][number];

export function ContributionGraph({ githubUsername = 'TiamatXu', scale = 1, showGuide = true }: { githubUsername?: string; scale?: number; showGuide?: boolean }) {
  const en = useI18n().locale === 'en';
  const weekdays = en ? ['', 'Mon', '', 'Wed', '', 'Fri', ''] : ['', '一', '', '三', '', '五', ''];
  const activity = (day: Day) => en ? `${day.contributionCount} contribution${day.contributionCount === 1 ? '' : 's'}` : `${day.contributionCount} 次贡献`;
  const [tooltip, setTooltip] = useState<{ text: string; target: HTMLAnchorElement } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const target = tooltip?.target;
  useLayoutEffect(() => {
    const tip = tooltipRef.current;
    if (!target || !tip) return;
    const updatePosition = () => {
      const rect = target.getBoundingClientRect();
      const pad = tip.offsetWidth / 2 + 8;
      const center = rect.left + rect.width / 2;
      const above = rect.top - tip.offsetHeight - 8;
      tip.style.left = `${Math.max(pad, Math.min(center, document.documentElement.clientWidth - pad))}px`;
      tip.style.top = `${above >= 8 ? above : rect.bottom + 8}px`;
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [target]);
  if (githubUsername !== calendar.githubUsername) throw new Error(`贡献图数据对应 ${calendar.githubUsername}，请先获取 ${githubUsername} 的数据并重新构建。`);
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('贡献图 scale 必须是正数。');
  const months: { month: string; index: number; span: number }[] = [];
  calendar.weeks.forEach((week, index) => {
    const month = week.contributionDays[0]?.date.slice(0, 7);
    if (!month) throw new Error(`贡献图第 ${index} 周没有数据。`);
    if (month !== months.at(-1)?.month) months.push({ month, index, span: 0 });
  });
  months.forEach((month, index) => { month.span = (months[index + 1]?.index ?? calendar.weeks.length) - month.index; });
  function show(target: HTMLAnchorElement, day: Day) {
    setTooltip({ text: `${day.date} · ${activity(day)}`, target });
  }
  return <div className="contribution-calendar not-prose" style={{ '--cell-size': `${12 * scale}px` } as CSSProperties}>
    <div className="contribution-summary"><span>{calendar.totalContributions}{en ? ' public contributions' : ' 次公开贡献'}</span><span>{en ? 'As of ' : '截至 '}{calendar.weeks.at(-1)!.contributionDays.at(-1)!.date}</span></div>
    <div className="contribution-scroll"><table className="contribution-grid" aria-label={en ? `${githubUsername} GitHub contributions` : `${githubUsername} 的 GitHub 年度贡献`}><thead><tr><th aria-label={en ? 'Day' : '星期'} />{months.map(month => <th key={month.month} colSpan={month.span}>{month.span > 1 ? en ? new Date(month.month + '-01T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : `${Number(month.month.slice(5))}月` : ''}</th>)}</tr></thead><tbody>{Array.from({ length: 7 }, (_, weekday) => <tr key={weekday}><th scope="row">{weekdays[weekday]}</th>{calendar.weeks.map((week, index) => {
      const day = week.contributionDays.find(item => item.weekday === weekday);
      return <td key={index}>{day && <a data-level={levels[day.contributionLevel]} href={`https://github.com/${githubUsername}?tab=overview&from=${day.date}&to=${day.date}`} target="_blank" rel="noopener noreferrer" aria-label={`${day.date}${en ? ', ' : '，'}${activity(day)}`} onMouseEnter={event => show(event.currentTarget, day)} onMouseLeave={() => setTooltip(null)} onFocus={event => show(event.currentTarget, day)} onBlur={() => setTooltip(null)} />}</td>;
    })}</tr>)}</tbody></table></div>
    <div className="contribution-footer">{showGuide && <Link href={localized('/project/contribution-graph', en ? 'en' : 'zh')}>{en ? 'Contribution graph and guide' : '贡献图组件与集成教程'}</Link>}<div className="contribution-legend"><span>{en ? 'Less' : '少'}</span>{[0, 1, 2, 3, 4].map(level => <i aria-hidden key={level} data-level={level} />)}<span>{en ? 'More' : '多'}</span></div></div>
    {tooltip && createPortal(<div ref={tooltipRef} role="tooltip" className="contribution-tooltip">{tooltip.text}</div>, document.body)}
  </div>;
}
