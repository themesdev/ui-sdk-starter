'use client';

import * as React from 'react';
import { createSelection } from '@ui-sdk/core';
import { defineAgentBehavior } from '@ui-sdk/core/agent';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

export interface UiSdkAccordionProps {
  heading?: string;
  multiple?: boolean;
  items?: AccordionEntry[];
  defaultExpanded?: string[];
  className?: string;
}

export const uiSdkAccordionDefaults: Required<Omit<UiSdkAccordionProps, 'className'>> = {
  heading: 'Frequently asked questions',
  multiple: true,
  defaultExpanded: ['what-is-ui-sdk'],
  items: [
    {
      id: 'what-is-ui-sdk',
      question: 'How does @ui-sdk/core differ from Base UI, Radix, and React Aria?',
      answer: 'Instead of shipping locked-in wrapper components, @ui-sdk/core provides tiny composable behavior primitives paired with @ui-sdk/core/agent descriptors.',
    },
    {
      id: 'agent-control',
      question: 'How can AI agents inspect and control these components?',
      answer: 'Each block registers a defineAgentBehavior descriptor exposing current state and typed WebMCP-compatible actions.',
    },
    {
      id: 'license',
      question: 'Can I use this starter in commercial projects?',
      answer: 'Yes. This starter package and its 5 blocks are MIT-licensed and install cleanly with the shadcn CLI.',
    },
  ],
};

export function UiSdkAccordion(props: UiSdkAccordionProps) {
  const heading = props.heading ?? uiSdkAccordionDefaults.heading;
  const multiple = props.multiple ?? uiSdkAccordionDefaults.multiple;
  const items = props.items ?? uiSdkAccordionDefaults.items;
  const [expanded, setExpanded] = React.useState<string[]>(props.defaultExpanded ?? uiSdkAccordionDefaults.defaultExpanded);

  const selection = React.useMemo(
    () =>
      createSelection({
        mode: multiple ? 'multiple' : 'single',
        selected: expanded,
        onSelectionChange: setExpanded,
      }),
    [multiple, expanded],
  );

  const agent = React.useMemo(
    () =>
      defineAgentBehavior({
        id: 'ui-sdk-accordion',
        name: heading,
        description: 'Disclosure accordion supporting single/multiple expansion and agent expand/collapse actions.',
        getState: () => ({ expanded, multiple }),
        actions: {
          toggleItem: {
            description: 'Toggle an accordion item by id.',
            parameters: { id: { type: 'string', description: 'Item id.', required: true } },
            handler: ({ id }: { id: string }) => selection.toggle(id),
          },
          expandAll: {
            description: 'Expand all items (in multiple mode).',
            handler: () => setExpanded(items.map((it) => it.id)),
          },
          collapseAll: {
            description: 'Collapse all items.',
            handler: () => setExpanded([]),
          },
        },
      }),
    [heading, expanded, multiple, selection, items],
  );

  return (
    <section className={cn('w-full max-w-2xl space-y-4', props.className)} {...agent.getDataAttributes()}>
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{heading}</h2>
      <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
        {items.map((item) => {
          const isOpen = selection.isSelected(item.id);
          return (
            <div key={item.id} className="px-5 py-4">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => selection.toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-zinc-950 outline-none dark:text-zinc-50"
              >
                <span>{item.question}</span>
                <ChevronDown className={cn('size-4 shrink-0 text-zinc-500 transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
              </button>
              {isOpen ? <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.answer}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
