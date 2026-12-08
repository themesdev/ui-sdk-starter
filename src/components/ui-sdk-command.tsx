'use client';

import * as React from 'react';
import { createPopup, createRovingFocus, createTypeahead } from '@ui-sdk/core';
import { defineAgentBehavior } from '@ui-sdk/core/agent';
import { Search, Sparkles, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';

export interface CommandEntry {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  href?: string;
}

export interface UiSdkCommandProps {
  title?: string;
  placeholder?: string;
  items?: CommandEntry[];
  defaultOpen?: boolean;
  onSelectItem?: (item: CommandEntry) => void;
  className?: string;
}

export const uiSdkCommandDefaults: Required<Omit<UiSdkCommandProps, 'onSelectItem' | 'className'>> = {
  title: 'Workspace Command Palette',
  placeholder: 'Search commands, routes, or agent actions…',
  defaultOpen: true,
  items: [
    { id: 'new-project', label: 'Create Next.js + Sanity project', group: 'Workspace', shortcut: '⌘N' },
    { id: 'switch-base', label: 'Switch primitive base (Base / Radix / Aria / UI SDK)', group: 'Registry', shortcut: '⌘B' },
    { id: 'open-kits', label: 'Browse cohesive Style Kits', group: 'Design System', href: '/kits/' },
    { id: 'run-audit', label: 'Run accessibility & agent readiness check', group: 'Agent' },
    { id: 'export-tokens', label: 'Export OKLCH design tokens', group: 'Design System' },
  ],
};

export function UiSdkCommand(props: UiSdkCommandProps) {
  const title = props.title ?? uiSdkCommandDefaults.title;
  const placeholder = props.placeholder ?? uiSdkCommandDefaults.placeholder;
  const items = props.items ?? uiSdkCommandDefaults.items;

  const [open, setOpen] = React.useState(props.defaultOpen ?? uiSdkCommandDefaults.defaultOpen);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [lastSelected, setLastSelected] = React.useState<string | null>(null);

  const popup = React.useMemo(
    () => createPopup({ id: 'ui-sdk-command-palette', open, onOpenChange: setOpen }),
    [open],
  );

  const typeahead = React.useMemo(
    () => createTypeahead({ items, getText: (item) => `${item.label} ${item.group}` }),
    [items],
  );

  const filtered = React.useMemo(() => typeahead.search(query), [typeahead, query]);

  const roving = React.useMemo(
    () =>
      createRovingFocus({
        count: filtered.length,
        orientation: 'vertical',
        initialIndex: Math.min(activeIndex, Math.max(0, filtered.length - 1)),
        onIndexChange: setActiveIndex,
      }),
    [filtered.length, activeIndex],
  );

  const selectEntry = React.useCallback(
    (entry: CommandEntry) => {
      setLastSelected(entry.id);
      props.onSelectItem?.(entry);
    },
    [props],
  );

  const agent = React.useMemo(
    () =>
      defineAgentBehavior({
        id: 'ui-sdk-command',
        name: title,
        description: 'Command palette with keyboard roving focus, typeahead filtering, and agent-invocable selection.',
        getState: () => ({ open, query, activeIndex, lastSelected, visibleCount: filtered.length }),
        actions: {
          setOpen: {
            description: 'Open or close the command palette.',
            parameters: { open: { type: 'boolean', description: 'Target open state.', required: true } },
            handler: ({ open: next }: { open: boolean }) => setOpen(Boolean(next)),
          },
          filter: {
            description: 'Filter commands by search query.',
            parameters: { query: { type: 'string', description: 'Search terms.', required: true } },
            handler: ({ query: next }: { query: string }) => {
              setQuery(String(next));
              setActiveIndex(0);
            },
          },
          runCommand: {
            description: 'Invoke a command by id.',
            parameters: { id: { type: 'string', description: 'Command ID.', required: true } },
            handler: ({ id }: { id: string }) => {
              const found = items.find((it) => it.id === id);
              if (found) selectEntry(found);
              return found ?? null;
            },
          },
        },
      }),
    [title, open, query, activeIndex, lastSelected, filtered.length, items, selectEntry],
  );

  const popupProps = popup.getPopupProps();

  return (
    <section
      className={cn('w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950', props.className)}
      {...agent.getDataAttributes()}
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Terminal className="size-4 text-zinc-500" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <button
          {...popup.getTriggerProps()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          {open ? 'Hide palette' : 'Open palette'}
        </button>
      </div>

      {open ? (
        <div
          id={popupProps.id}
          data-state={popupProps['data-state']}
          onKeyDown={popupProps.onKeyDown}
          className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <div className="flex items-center gap-2 border-b border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Search className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
            />
          </div>
          <ul role="listbox" aria-label={title} className="max-h-72 divide-y divide-zinc-100 overflow-y-auto p-1.5 dark:divide-zinc-800/80">
            {filtered.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-zinc-500">No commands match “{query}”.</li>
            ) : (
              filtered.map((item, idx) => {
                const itemProps = roving.getItemProps(idx);
                const selected = lastSelected === item.id;
                return (
                  <li key={item.id} className="py-0.5">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      tabIndex={itemProps.tabIndex}
                      data-focused={itemProps['data-focused']}
                      onFocus={itemProps.onFocus}
                      onKeyDown={(e) => {
                        itemProps.onKeyDown(e);
                        if (e.key === 'Enter') selectEntry(item);
                      }}
                      onClick={() => selectEntry(item)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors outline-none',
                        idx === activeIndex ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70',
                      )}
                    >
                      <span className="flex flex-col">
                        <span className="font-medium">{item.label}</span>
                        <span className={cn('text-xs', idx === activeIndex ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500')}>{item.group}</span>
                      </span>
                      {item.shortcut ? (
                        <kbd className="rounded border border-current/20 px-1.5 py-0.5 font-mono text-[11px]">{item.shortcut}</kbd>
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
