'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Copy, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { allCommands, filterCommandGroups } from '@/features/bash/data';
import { generateExplanation, matchCommandNames, matchOptions, matchSubcommandNames, parseCommand } from '@/features/bash/builder';

const systems: Record<string, string> = { ubuntu: 'Ubuntu', centos: 'CentOS', bsd: 'macOS' };

export function BashBuilder({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => parseCommand(query, allCommands), [query]);
  const needsSubcommand = !!parsed.command?.subcommands?.length && !parsed.subcommand;
  const activeOptions = parsed.subcommand?.options ?? parsed.command?.options ?? [];
  const needle = parsed.tokens[0];
  const fragment = !parsed.tokens[1] && parsed.command ? '' : parsed.currentFragment;
  const suggestions = !parsed.command
    ? matchCommandNames(needle, allCommands).map(command => ({ name: command.name, desc: command.desc, kind: 'command' }))
    : needsSubcommand
      ? matchSubcommandNames(fragment, parsed.command.subcommands!).map(command => ({ name: command.name, desc: command.desc, kind: 'subcommand' }))
      : matchOptions(activeOptions, fragment, parsed.selectedOptions).map(option => ({ name: option.flag, desc: `${option.long ? option.long + '：' : ''}${option.desc}`, kind: 'option' }));
  const groups = filterCommandGroups(query);
  const expanded = open && suggestions.length > 0;
  const count = groups.reduce((sum, group) => sum + group.commands.length, 0);
  const showExplanation = !!parsed.command || count === 0;
  const hint = en
    ? 'Search by name or Chinese description. Choose a command below to see options.'
    : '可按命令名或中文说明搜索，选择下方命令可继续补全子命令和选项。';

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  useEffect(() => {
    if (expanded && active >= 0) {
      document.getElementById(`bash-option-${active}`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [active, expanded]);

  function update(value: string) {
    setQuery(value);
    setError('');
    setCopied(false);
    setActive(-1);
    setOpen(!!value.trim());
  }

  function select(name: string, kind: string) {
    input.current?.focus({ preventScroll: true });
    const tokens = query.trimEnd().split(/\s+/);
    if (kind === 'command') update(name + ' ');
    else {
      const prefixLength = kind === 'subcommand' ? 1 : parsed.subcommand ? 2 : 1;
      if (parsed.currentFragment && tokens.length > prefixLength) tokens[tokens.length - 1] = name;
      else tokens.push(name);
      update(tokens.join(' ') + ' ');
    }
    input.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (expanded && event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      select(suggestions[active].name, suggestions[active].kind);
    } else if (suggestions.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      setOpen(true);
      const last = suggestions.length - 1;
      setActive(event.key === 'ArrowDown' ? (active === last ? 0 : active + 1) : (active <= 0 ? last : active - 1));
    }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(query.trim()); setCopied(true); setError(''); }
    catch (cause) { setCopied(false); setError(`${en ? 'Copy failed: ' : '复制失败：'}${cause instanceof Error ? cause.message : String(cause)}`); }
  }

  return <div className="bash-builder not-prose">
    {en && <p role="note" className="translation-notice">Command descriptions and examples are shown in their original Chinese.</p>}
    <div className="bash-search">
      <label htmlFor="bash-query">{en ? 'Find a command or build a command line' : '搜索命令或构建命令行'}</label>
      <div className="bash-input">
        <span aria-hidden>$</span>
        <input id="bash-query" ref={input} value={query} role="combobox"
          aria-autocomplete="list" aria-expanded={expanded} aria-controls="bash-suggestions"
          aria-activedescendant={expanded && active >= 0 ? `bash-option-${active}` : undefined}
          onChange={event => update(event.target.value)} onKeyDown={navigate}
          onFocus={() => setOpen(!!query.trim())} onClick={() => setOpen(!!query.trim())}
          onBlur={() => { setOpen(false); setActive(-1); }}
          placeholder={en ? 'Try ls -l' : '例如 ls -l'}
          spellCheck={false} autoComplete="off" autoCapitalize="none" autoCorrect="off" />
        {query && <button className="bash-clear" aria-label={en ? 'Clear input' : '清空输入'}
          onClick={() => { input.current?.focus(); update(''); }}><X size={18} /></button>}
        <button className="bash-copy" onClick={copy} disabled={!query.trim()} aria-live="polite">
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span>{en ? (copied ? 'Copied' : 'Copy') : (copied ? '已复制' : '复制')}</span>
        </button>
      </div>
      <p role="status" className="bash-explanation" lang={showExplanation ? 'zh-CN' : undefined}>
        {showExplanation ? generateExplanation(parsed) : hint}
      </p>
      {error && <p role="alert" className="bash-error">{error}</p>}
      <ul id="bash-suggestions" role="listbox" className="bash-suggestions" hidden={!expanded}
        aria-label={en ? 'Command suggestions' : '命令补全'}>
        {expanded && suggestions.map((item, index) => (
          <li key={item.name} role="option" id={`bash-option-${index}`} aria-selected={active === index}
            onMouseDown={event => event.preventDefault()} onClick={() => select(item.name, item.kind)}>
            <code>{item.name}</code><span lang="zh-CN">{item.desc}</span>
          </li>
        ))}
      </ul>
    </div>
    <h2 className="bash-count">
      {query.trim() ? (en ? 'Matching commands' : '匹配的命令') : (en ? 'All commands' : '全部命令')}
      <span>{count}</span>
    </h2>
    <div className="bash-groups" key={needle}>
      {groups.map(group => <details key={group.categoryEn} open>
        <summary>
          {en ? group.categoryEn.replaceAll('-', ' ') : group.category}
          <span>{group.commands.length}</span>
          <ChevronDown size={18} />
        </summary>
        <ul>{group.commands.map(command => <li key={command.name}>
          <button onClick={() => select(command.name, 'command')}>
            <code>{command.name}</code>
            <span lang="zh-CN">{command.desc}</span>
            {command.variants && <span className="system-badges">
              {Object.entries(command.variants).map(([system, variant]) => (
                <span key={system} title={variant.note ?? (variant.supported === false ? '默认不支持' : '默认支持')}
                  data-supported={variant.supported !== false}>
                  {variant.supported === false && <X size={12} aria-label={en ? 'Unsupported' : '默认不支持'} />}
                  {systems[system] ?? system}
                </span>
              ))}
            </span>}
          </button>
        </li>)}</ul>
      </details>)}
    </div>
    {!groups.length && <p>{en ? 'No matching commands. Try a different keyword.' : '没有匹配的命令，请更换关键词。'}</p>}
  </div>;
}
