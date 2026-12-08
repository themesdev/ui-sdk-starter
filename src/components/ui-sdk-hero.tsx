'use client';

import * as React from 'react';
import { createSelection } from '@ui-sdk/core';
import { defineAgentBehavior } from '@ui-sdk/core/agent';
import { ArrowRight, Bot, Layers } from 'lucide-react';
import { cn } from '../lib/utils';

export interface UiSdkHeroHighlight {
  id: string;
  label: string;
  command: string;
}

export interface UiSdkHeroProps {
  badge?: string;
  headline?: string;
  subheadline?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  highlights?: UiSdkHeroHighlight[];
  onPrimaryAction?: (selectedBase: string) => void;
  className?: string;
}

export const uiSdkHeroDefaults: Required<Omit<UiSdkHeroProps, 'onPrimaryAction' | 'className'>> = {
  badge: 'MIT Starter · @ui-sdk/core + @ui-sdk/core/agent',
  headline: 'Agent-ready UI primitives that fit your design system.',
  subheadline: 'Ship accessible components driven by headless @ui-sdk/core behaviors and typed @ui-sdk/core/agent descriptors.',
  primaryLabel: 'Browse 4-base registry',
  primaryHref: '/shadcn/bases/',
  secondaryLabel: 'Explore Style Kits',
  secondaryHref: '/kits/',
  highlights: [
    { id: 'ui-sdk', label: 'vercel-labs/ui', command: 'npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-hero.json' },
    { id: 'base', label: 'Base UI', command: 'npx shadcn@latest add https://www.themes.dev/r/ui/hero-09.json' },
    { id: 'radix', label: 'Radix UI', command: 'npx shadcn@latest add https://www.themes.dev/r/ui/radix/hero-09.json' },
    { id: 'aria', label: 'React Aria', command: 'npx shadcn@latest add https://www.themes.dev/r/ui/aria/hero-09.json' },
  ],
};

export function UiSdkHero(props: UiSdkHeroProps) {
  const badge = props.badge ?? uiSdkHeroDefaults.badge;
  const headline = props.headline ?? uiSdkHeroDefaults.headline;
  const subheadline = props.subheadline ?? uiSdkHeroDefaults.subheadline;
  const primaryLabel = props.primaryLabel ?? uiSdkHeroDefaults.primaryLabel;
  const primaryHref = props.primaryHref ?? uiSdkHeroDefaults.primaryHref;
  const secondaryLabel = props.secondaryLabel ?? uiSdkHeroDefaults.secondaryLabel;
  const secondaryHref = props.secondaryHref ?? uiSdkHeroDefaults.secondaryHref;
  const highlights = props.highlights ?? uiSdkHeroDefaults.highlights;

  const [selectedBase, setSelectedBase] = React.useState(highlights[0]?.id ?? 'ui-sdk');

  const baseSelection = React.useMemo(
    () =>
      createSelection({
        mode: 'single',
        disallowEmpty: true,
        selected: [selectedBase],
        onSelectionChange: (next) => next[0] && setSelectedBase(next[0]),
      }),
    [selectedBase],
  );

  const agent = React.useMemo(
    () =>
      defineAgentBehavior({
        id: 'ui-sdk-hero',
        name: 'UI SDK Hero',
        description: 'Hero section with live 4-base CLI switcher and agent-triggerable CTA.',
        getState: () => ({ selectedBase, command: highlights.find((h) => h.id === selectedBase)?.command ?? '' }),
        actions: {
          switchBase: {
            description: 'Switch the active primitive base command preview.',
            parameters: { base: { type: 'string', enum: ['ui-sdk', 'base', 'radix', 'aria'], description: 'Target primitive base.', required: true } },
            handler: ({ base }: { base: string }) => baseSelection.select(base),
          },
          triggerPrimaryCta: {
            description: 'Invoke the primary hero call to action.',
            handler: () => props.onPrimaryAction?.(selectedBase),
          },
        },
      }),
    [selectedBase, highlights, baseSelection, props],
  );

  const activeHighlight = highlights.find((h) => h.id === selectedBase) ?? highlights[0];

  return (
    <section className={cn('mx-auto w-full max-w-5xl rounded-3xl border border-zinc-200 bg-white px-6 py-16 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-950 sm:px-12', props.className)} {...agent.getDataAttributes()}>
      <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <Bot className="size-3.5" aria-hidden="true" />
        <span>{badge}</span>
      </div>
      <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">{headline}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">{subheadline}</p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href={primaryHref}
          onClick={() => props.onPrimaryAction?.(selectedBase)}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          {primaryLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
        <a
          href={secondaryHref}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
        >
          <Layers className="size-4" aria-hidden="true" />
          {secondaryLabel}
        </a>
      </div>

      <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-left dark:border-zinc-800 dark:bg-zinc-900/60">
        <div role="tablist" aria-label="Primitive base selector" className="flex flex-wrap gap-1 pb-2.5">
          {highlights.map((h) => {
            const active = baseSelection.isSelected(h.id);
            return (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => baseSelection.select(h.id)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                  active ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950' : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800',
                )}
              >
                {h.label}
              </button>
            );
          })}
        </div>
        {activeHighlight ? (
          <code className="block overflow-x-auto rounded-xl bg-zinc-950 px-3.5 py-2.5 font-mono text-xs text-zinc-100">{activeHighlight.command}</code>
        ) : null}
      </div>
    </section>
  );
}
