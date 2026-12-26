"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export type PricingCycle = "monthly" | "annual"

export interface PricingTier {
  id: string
  name: string
  tagline: string
  /** Price per month, when paid by the month. */
  monthlyPrice: number
  /** Price per month, when paid by the year. */
  annualPrice: number
  features: string[]
  featured?: boolean
}

export interface UiSdkPricingProps {
  heading?: string
  subheading?: string
  tiers?: PricingTier[]
  defaultCycle?: PricingCycle
  onSelectTier?: (tier: PricingTier, cycle: PricingCycle) => void
  className?: string
}

export const uiSdkPricingDefaults: Required<Omit<UiSdkPricingProps, "onSelectTier" | "className">> = {
  heading: "Pick a plan",
  subheading: "Pay by the month, or by the year for less.",
  defaultCycle: "annual",
  tiers: [
    { id: "solo", name: "Solo", tagline: "For one person.", monthlyPrice: 12, annualPrice: 10, features: ["3 projects", "Export to CSV", "Email support"] },
    { id: "team", name: "Team", tagline: "For a team that works together.", monthlyPrice: 36, annualPrice: 30, featured: true, features: ["Unlimited projects", "10 members", "Shared templates"] },
    { id: "company", name: "Company", tagline: "For several teams.", monthlyPrice: 90, annualPrice: 75, features: ["50 members", "Single sign-on", "Support within one hour"] },
  ],
}

export function UiSdkPricing(props: UiSdkPricingProps) {
  const c = { ...uiSdkPricingDefaults, ...props }
  const [cycle, setCycle] = React.useState<PricingCycle>(c.defaultCycle)
  return (
    <section className={cn("mx-auto w-full max-w-5xl py-12", c.className)}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">{c.heading}</h2>
        <p className="max-w-xl text-base text-muted-foreground">{c.subheading}</p>
        <ToggleGroup
          aria-label="Billing"
          variant="outline"
          spacing={0}
          value={[cycle]}
          onValueChange={(next) => {
            const to = next[0]
            if (to === "monthly" || to === "annual") setCycle(to)
          }}
        >
          <ToggleGroupItem value="annual">Yearly</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {c.tiers.map((tier) => (
          <Card key={tier.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                {tier.name}
                {tier.featured ? <Badge>Popular</Badge> : null}
              </CardTitle>
              <CardDescription className="text-[15px]">{tier.tagline}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight tabular-nums">${cycle === "annual" ? tier.annualPrice : tier.monthlyPrice}</span>
                <span className="text-sm text-muted-foreground">a month{cycle === "annual" ? ", paid yearly" : ""}</span>
              </p>
              <ul className="mt-5 space-y-2 text-[15px]">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={tier.featured ? "default" : "outline"} onClick={() => c.onSelectTier?.(tier, cycle)}>
                Choose {tier.name}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}
