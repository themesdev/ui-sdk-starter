import { ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export interface UiSdkHeroCommand {
  id: string
  label: string
  command: string
}

export interface UiSdkHeroProps {
  headline?: string
  subheadline?: string
  primaryLabel?: string
  primaryHref?: string
  secondaryLabel?: string
  secondaryHref?: string
  commands?: UiSdkHeroCommand[]
  className?: string
}

export const uiSdkHeroDefaults: Required<Omit<UiSdkHeroProps, "className">> = {
  headline: "Ship your next release without the late nights",
  subheadline: "Build, test and publish from one command. It tells you what broke, and where.",
  primaryLabel: "Read the guide",
  primaryHref: "#guide",
  secondaryLabel: "See an example",
  secondaryHref: "#example",
  commands: [
    { id: "npm", label: "npm", command: "npm install your-package" },
    { id: "pnpm", label: "pnpm", command: "pnpm add your-package" },
    { id: "bun", label: "bun", command: "bun add your-package" },
  ],
}

export function UiSdkHero(props: UiSdkHeroProps) {
  const c = { ...uiSdkHeroDefaults, ...props }
  return (
    <section className={cn("mx-auto w-full max-w-5xl px-6 py-20 text-center", c.className)}>
      <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{c.headline}</h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{c.subheadline}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a href={c.primaryHref} className={buttonVariants({ size: "lg" })}>
          {c.primaryLabel}
          <ArrowRight aria-hidden="true" />
        </a>
        <a href={c.secondaryHref} className={buttonVariants({ size: "lg", variant: "outline" })}>{c.secondaryLabel}</a>
      </div>
      <Tabs defaultValue={c.commands[0]?.id} className="mx-auto mt-12 max-w-xl text-left">
        <TabsList aria-label="Package manager">
          {c.commands.map((item) => <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>)}
        </TabsList>
        {c.commands.map((item) => (
          <TabsContent key={item.id} value={item.id}>
            <code className="block overflow-x-auto rounded-lg border bg-muted px-4 py-3 font-mono text-sm">{item.command}</code>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
