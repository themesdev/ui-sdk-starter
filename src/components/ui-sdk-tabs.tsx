'use client';

import * as React from 'react';
import { createRovingFocus, createSelection } from '@ui-sdk/core';
import { defineAgentBehavior } from '@ui-sdk/core/agent';
import { cn } from '../lib/utils';

export interface UiSdkTabItem {
  id: string;
  label: string;
  summary: string;
  code: string;
}

export interface UiSdkTabsProps {
  items?: UiSdkTabItem[];
  defaultTabId?: string;
  className?: string;
}

export const uiSdkTabsDefaults: Required<Omit<UiSdkTabsProps, 'className'>> = {
  defaultTabId: 'behaviors',
  items: [
    {
      id: 'behaviors',
      label: 'Headless Behaviors',
      summary: 'Composable selection, roving focus, typeahead, and popup controllers without locking you into a DOM tree.',
      code: `const tabs = createSelection({ mode: 'single', defaultSelected: ['behaviors'] })`,
    },
    {
      id: 'agent',
      label: 'Agent Ready',
      summary: 'Expose live state and typed actions via @ui-sdk/core/agent so assistants drive UI safely.',
      code: `const agent = defineAgentBehavior({ id: 'tabs', getState: ..., actions: ... })`,
    },
    {
      id: 'portable',
      label: 'Design System Portable',
      summary: 'Drop directly into Tailwind v4 and shadcn registries across Next.js, Astro, and Vite.',
      code: `npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-tabs.json`,
    },
  ],
};

export function UiSdkTabs(props: UiSdkTabsProps) {
  const items = props.items ?? uiSdkTabsDefaults.items;
  const [activeId, setActiveId] = React.useState(props.defaultTabId ?? uiSdkTabsDefaults.defaultTabId);

  const selection = React.useMemo(
    () =>
      createSelection({
        mode: 'single',
        disallowEmpty: true,
        selected: [activeId],
        onSelectionChange: (next) => next[0] && setActiveId(next[0]),
      }),
    [activeId],
  );

  const activeIndex = Math.max(
    0,
    items.findIndex((it) => it.id === activeId),
  );

  const roving = React.useMemo(
    () =>
      createRovingFocus({
        count: items.length,
        orientation: 'horizontal',
        initialIndex: activeIndex,
        onIndexChange: (idx) => items[idx] && setActiveId(items[idx].id),
      }),
    [items, activeIndex],
  );

  const agent = React.useMemo(
    () =>
      defineAgentBehavior({
        id: 'ui-sdk-tabs',
        name: 'UI SDK Tabs',
        description: 'Accessible roving-focus tabs with agent-selectable panels.',
        getState: () => ({ activeId, tabs: items.map((t) => t.id) }),
        actions: {
          selectTab: {
            description: 'Activate a tab by id.',
            parameters: { id: { type: 'string', description: 'Tab id.', required: true } },
            handler: ({ id }: { id: string }) => selection.select(id),
          },
        },
      }),
    [activeId, items, selection],
  );

  const active = items[activeIndex] ?? items[0];

  return (
    <div className={cn('w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950', props.className)} {...agent.getDataAttributes()}>
      <div role="tablist" aria-label="UI SDK capabilities" className="flex flex-wrap gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
        {items.map((item, idx) => {
          const selected = selection.isSelected(item.id);
          const focusProps = roving.getItemProps(idx);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={focusProps.tabIndex}
              onFocus={focusProps.onFocus}
              onKeyDown={focusProps.onKeyDown}
              onClick={() => selection.select(item.id)}
              className={cn(
                'flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-zinc-950',
                selected ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {active ? (
        <div role="tabpanel" className="mt-4 space-y-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{active.summary}</p>
          <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-zinc-100">{active.code}</pre>
        </div>
      ) : null}
    </div>
  );
}
