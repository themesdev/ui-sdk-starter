'use client';

import * as React from 'react';
import { createSelection } from '@ui-sdk/core';
import { defineAgentBehavior } from '@ui-sdk/core/agent';
import { Check } from 'lucide-react';
import { cn } from '../lib/utils';

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  featured?: boolean;
}

export interface UiSdkPricingProps {
  heading?: string;
  subheading?: string;
  tiers?: PricingTier[];
  defaultCycle?: 'monthly' | 'annual';
  defaultTierId?: string;
  onSelectTier?: (tier: PricingTier, cycle: 'monthly' | 'annual') => void;
  className?: string;
}

export const uiSdkPricingDefaults: Required<Omit<UiSdkPricingProps, 'onSelectTier' | 'className'>> = {
  heading: 'Predictable pricing for teams & AI agents',
  subheading: 'Switch billing cycles or select a plan via click, keyboard, or agent action.',
  defaultCycle: 'annual',
  defaultTierId: 'pro',
  tiers: [
    {
      id: 'starter',
      name: 'Starter',
      tagline: 'MIT open-source components and behavior primitives.',
      monthlyPrice: 0,
      annualPrice: 0,
      features: ['@ui-sdk/core primitives', '@ui-sdk/core/agent descriptors', '5 MIT starter blocks'],
    },
    {
      id: 'pro',
      name: 'UI Pro',
      tagline: 'Full 4-base registry, 38 themes, Showpieces & Studio.',
      monthlyPrice: 24,
      annualPrice: 199,
      featured: true,
      features: ['Base UI + Radix + React Aria + UI SDK', 'All 2,400+ blocks & app screens', 'MCP server & WebMCP tools'],
    },
    {
      id: 'team',
      name: 'Agency Team',
      tagline: '5 seats, Sanity Page Builder & unlimited client projects.',
      monthlyPrice: 49,
      annualPrice: 399,
      features: ['5 team seats included', 'Next.js + Sanity Page Builder', 'Client handover ready'],
    },
  ],
};

export function UiSdkPricing(props: UiSdkPricingProps) {
  const heading = props.heading ?? uiSdkPricingDefaults.heading;
  const subheading = props.subheading ?? uiSdkPricingDefaults.subheading;
  const tiers = props.tiers ?? uiSdkPricingDefaults.tiers;

  const [cycle, setCycle] = React.useState<'monthly' | 'annual'>(props.defaultCycle ?? uiSdkPricingDefaults.defaultCycle);
  const [selectedTier, setSelectedTier] = React.useState<string>(props.defaultTierId ?? uiSdkPricingDefaults.defaultTierId);

  const cycleSelection = React.useMemo(
    () =>
      createSelection<'monthly' | 'annual'>({
        mode: 'single',
        disallowEmpty: true,
        selected: [cycle],
        onSelectionChange: (next) => next[0] && setCycle(next[0]),
      }),
    [cycle],
  );

  const tierSelection = React.useMemo(
    () =>
      createSelection<string>({
        mode: 'single',
        disallowEmpty: true,
        selected: [selectedTier],
        onSelectionChange: (next) => {
          const id = next[0];
          if (!id) return;
          setSelectedTier(id);
          const found = tiers.find((t) => t.id === id);
          if (found) props.onSelectTier?.(found, cycle);
        },
      }),
    [selectedTier, tiers, props, cycle],
  );

  const agent = React.useMemo(
    () =>
      defineAgentBehavior({
        id: 'ui-sdk-pricing',
        name: heading,
        description: 'Interactive pricing matrix with billing cycle and plan selection.',
        getState: () => ({ cycle, selectedTier }),
        actions: {
          setCycle: {
            description: 'Switch between monthly and annual billing.',
            parameters: { cycle: { type: 'string', enum: ['monthly', 'annual'], description: 'Billing cycle.', required: true } },
            handler: ({ cycle: next }: { cycle: 'monthly' | 'annual' }) => setCycle(next),
          },
          selectTier: {
            description: 'Select a pricing tier by id.',
            parameters: { id: { type: 'string', description: 'Tier id.', required: true } },
            handler: ({ id }: { id: string }) => {
              tierSelection.select(id);
              return tiers.find((t) => t.id === id) ?? null;
            },
          },
        },
      }),
    [heading, cycle, selectedTier, tierSelection, tiers],
  );

  return (
    <section className={cn('mx-auto w-full max-w-5xl py-12', props.className)} {...agent.getDataAttributes()}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{heading}</h2>
        <p className="max-w-xl text-sm text-zinc-600 dark:text-zinc-400">{subheading}</p>
        <div role="radiogroup" aria-label="Billing cycle" className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(['annual', 'monthly'] as const).map((mode) => {
            const active = cycleSelection.isSelected(mode);
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => cycleSelection.select(mode)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors',
                  active ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50',
                )}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {tiers.map((tier) => {
          const isSelected = tierSelection.isSelected(tier.id);
          const price = cycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
          return (
            <div
              key={tier.id}
              data-selected={isSelected ? '' : undefined}
              className={cn(
                'flex flex-col justify-between rounded-2xl border p-6 transition-shadow',
                isSelected
                  ? 'border-zinc-950 bg-zinc-50/70 shadow-md dark:border-zinc-100 dark:bg-zinc-900/70'
                  : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950',
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">{tier.name}</h3>
                  {tier.featured ? (
                    <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-950">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{tier.tagline}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">${price}</span>
                  <span className="text-xs text-zinc-500">{price === 0 ? 'forever' : cycle === 'annual' ? 'once / year' : '/ month'}</span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-zinc-900 dark:text-zinc-100" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                {...tierSelection.getItemProps(tier.id)}
                type="button"
                className={cn(
                  'mt-8 w-full rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                  isSelected
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900',
                )}
              >
                {isSelected ? 'Selected plan' : `Choose ${tier.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
