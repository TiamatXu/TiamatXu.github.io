'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import { allCommands, filterCommandGroups } from '@/features/bash/data';
import { generateExplanation, matchCommandNames, matchOptions, matchSubcommandNames, parseCommand } from '@/features/bash/builder';

const systems: Record<string, string> = { ubuntu: 'Ubuntu', centos: 'CentOS', bsd: 'macOS' };

export function BashBuilder({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => parseCommand(query, allCommands), [query]);
  const needsSubcommand = !!parsed.command?.subcommands?.length && !parsed.subcommand;
  const activeOptions = parsed.subcommand?.options ?? parsed.command?.options ?? [];
  const fragment = query.trim().split(/\s+/).length === 1 && parsed.command ? '' : parsed.currentFragment;
  const suggestions = !parsed.command
    ? matchCommandNames(query.trim().split(/\s+/)[0] || '', allCommands).map(command => ({ name: command.name, desc: command.desc, kind: 'command' }))
    : needsSubcommand
      ? matchSubcommandNames(fragment, parsed.command.subcommands!).map(command => ({ name: command.name, desc: command.desc, kind: 'subcommand' }))
      : matchOptions(activeOptions, fragment, parsed.selectedOptions).map(option => ({ name: option.flag, desc: `${option.long ? option.long + '：' : ''}${option.desc}`, kind: 'option' }));
  const groups = filterCommandGroups(query);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  function update(value: string) { setQuery(value); setError(''); setCopied(false); setOpen(!!value.trim()); }
  function select(name: string, kind: string) {
    const tokens = query.trimEnd().split(/\s+/);
    if (kind === 'command') update(name + ' ');
    else {
      const prefixLength = kind === 'subcommand' ? 1 : parsed.subcommand ? 2 : 1;
      if (parsed.currentFragment && tokens.length > prefixLength) tokens[tokens.length - 1] = name;
      else tokens.push(name);
      update(tokens.join(' ') + ' ');
    }
    input.current?.focus();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(query.trim()); setCopied(true); setError(''); }
    catch (cause) { setCopied(false); setError(`${en ? 'Copy failed: ' : '复制失败：'}${cause instanceof Error ? cause.message : String(cause)}`); }
  }

  return <div className="bash-builder not-prose">
    {en && <p role="note" className="translation-notice">Command descriptions and examples are shown in their original Chinese.</p>}
    <div className="bash-search" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <label htmlFor="bash-query">{en ? 'Find a command or build a command line' : '搜索命令或构建命令行'}</label>
      <div className="bash-input"><span aria-hidden>$</span><input id="bash-query" ref={input} value={query} onChange={event => update(event.target.value)} onFocus={() => setOpen(!!query.trim())} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }} placeholder={en ? 'Try ls -l or git status' : '例如 ls -l，git status，或搜索中文说明'} spellCheck={false} autoComplete="off" aria-expanded={open} aria-controls="bash-suggestions" /><button onClick={copy} disabled={!query.trim()}>{en ? (copied ? 'Copied' : 'Copy') : (copied ? '已复制' : '复制')}</button></div>
      <p aria-live="polite" className="bash-explanation">{en && !query.trim() ? 'Start typing to build a command.' : generateExplanation(parsed)}</p>
      {error && <p role="alert" className="interaction-error">{error}</p>}
      {open && <div id="bash-suggestions" className="bash-suggestions" aria-label={en ? 'Command suggestions' : '命令补全'}>
        {suggestions.length ? suggestions.map(item => <button key={item.name} onClick={() => select(item.name, item.kind)}><code>{item.name}</code><span>{item.desc}</span></button>) : <p>{en ? 'No more matches' : '没有更多匹配项'}</p>}
      </div>}
    </div>
    <p className="bash-count">{allCommands.length}{en ? ' commands by category. Select a command to explore subcommands and options.' : ' 个命令，按用途分类。选择命令后可继续补全子命令和选项。'}</p>
    <div className="bash-groups">{groups.map(group => <section key={group.categoryEn}><h2>{en ? group.categoryEn.replaceAll('-', ' ') : group.category}</h2><ul>{group.commands.map(command => <li key={command.name}><button onClick={() => select(command.name, 'command')}><code>{command.name}</code><span>{command.desc}</span><span className="system-badges">{Object.entries(command.variants ?? {}).map(([system, variant]) => <span key={system} data-supported={variant.supported !== false} title={variant.note ?? `${systems[system] ?? system}${variant.supported === false ? '默认不支持' : '默认支持'}`}>{systems[system] ?? system}</span>)}</span></button></li>)}</ul></section>)}</div>
    {!groups.length && <p>{en ? 'No matching commands.' : '未找到匹配的命令。'}</p>}
  </div>;
}
