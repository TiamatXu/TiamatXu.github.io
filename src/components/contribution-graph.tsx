'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { localized } from '@/lib/i18n';
import calendar from '@/data/contributions.json';

const levels: Record<string, number> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
type Day = (typeof calendar.weeks)[number]['contributionDays'][number];

const days = calendar.weeks.flatMap(week => week.contributionDays);
const latest = days.at(-1)!.date;

export function ContributionGraph({ githubUsername = 'TiamatXu', scale = 1, showGuide = true }: { githubUsername?: string; scale?: number; showGuide?: boolean }) {
  const en = useI18n().locale === 'en';
  const weekdays = en ? ['', 'Mon', '', 'Wed', '', 'Fri', ''] : ['', '一', '', '三', '', '五', ''];
  const activity = (day: Day) => en ? `${day.contributionCount} contribution${day.contributionCount === 1 ? '' : 's'}` : `${day.contributionCount} 次贡献`;
  const [tooltip, setTooltip] = useState<{ text: string; target: HTMLAnchorElement } | null>(null);
  const [focused, setFocused] = useState(latest);
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const grid = scroll.current!;
    grid.scrollLeft = grid.scrollWidth;
  }, []);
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
  function move(event: KeyboardEvent<HTMLAnchorElement>, day: Day) {
    const offset = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[event.key];
    if (!offset || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    const target = days[days.indexOf(day) + offset];
    if (target) scroll.current!.querySelector<HTMLAnchorElement>(`[data-date="${target.date}"]`)!.focus();
  }

  return <div className="contribution-calendar not-prose" style={{ '--cell-size': `${14 * scale}px`, '--weeks': calendar.weeks.length } as CSSProperties}>
    <div className="contribution-summary">
      <span>{calendar.totalContributions}{en ? ' public contributions' : ' 次公开贡献'}</span>
      <span>{en ? 'As of ' : '截至 '}{latest}</span>
    </div>
    <div className="contribution-scroll" ref={scroll}>
      <table className="contribution-grid" aria-label={en ? `${githubUsername} GitHub contributions` : `${githubUsername} 的 GitHub 年度贡献`}>
        <thead><tr>
          <th aria-label={en ? 'Day' : '星期'} />
          {months.map(({ month, span }) => <th key={month} colSpan={span}>
            {span > 1 && (en ? new Date(month + '-01T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : `${Number(month.slice(5))}月`)}
          </th>)}
        </tr></thead>
        <tbody>{weekdays.map((label, weekday) => <tr key={weekday}>
          <th scope="row">{label}</th>
          {calendar.weeks.map((week, index) => {
            const day = week.contributionDays.find(item => item.weekday === weekday);
            return <td key={index}>{day && <a
              data-level={levels[day.contributionLevel]} data-date={day.date} tabIndex={day.date === focused ? 0 : -1}
              href={`https://github.com/${githubUsername}?tab=overview&from=${day.date}&to=${day.date}`}
              target="_blank" rel="noopener noreferrer" aria-label={`${day.date}${en ? ', ' : '，'}${activity(day)}`}
              onMouseEnter={event => show(event.currentTarget, day)} onMouseLeave={() => setTooltip(null)}
              onFocus={event => { setFocused(day.date); show(event.currentTarget, day); }} onBlur={() => setTooltip(null)}
              onKeyDown={event => move(event, day)}
            />}</td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="contribution-footer">{showGuide && <Link href={localized('/project/contribution-graph', en ? 'en' : 'zh')}>{en ? 'Contribution graph and guide' : '贡献图组件与集成教程'}</Link>}<div className="contribution-legend"><span>{en ? 'Less' : '少'}</span>{[0, 1, 2, 3, 4].map(level => <i aria-hidden key={level} data-level={level} />)}<span>{en ? 'More' : '多'}</span></div></div>
    {tooltip && createPortal(<div ref={tooltipRef} role="tooltip" className="contribution-tooltip">{tooltip.text}</div>, document.body)}
  </div>;
}
