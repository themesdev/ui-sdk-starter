import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export interface UiSdkTabItem {
  id: string
  label: string
  summary: string
  points: string[]
}

export interface UiSdkTabsProps {
  items?: UiSdkTabItem[]
  defaultTabId?: string
  className?: string
}

export const uiSdkTabsDefaults: Required<Omit<UiSdkTabsProps, "className">> = {
  defaultTabId: "plan",
  items: [
    { id: "plan", label: "Plan", summary: "Agree on what ships this week.", points: ["One list for the whole team", "A due date and an owner on every task"] },
    { id: "build", label: "Build", summary: "See what is moving and what is stuck.", points: ["Tasks follow your pull requests", "A daily summary by email"] },
    { id: "review", label: "Review", summary: "Look back before you plan again.", points: ["Planned against finished, per week", "Notes stay with the task"] },
  ],
}

export function UiSdkTabs(props: UiSdkTabsProps) {
  const c = { ...uiSdkTabsDefaults, ...props }
  return (
    <Tabs defaultValue={c.defaultTabId} className={cn("w-full max-w-2xl", c.className)}>
      <TabsList className="w-full">
        {c.items.map((item) => (
          <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>
        ))}
      </TabsList>
      {c.items.map((item) => (
        <TabsContent key={item.id} value={item.id} className="rounded-xl border p-5">
          <p className="text-base font-medium">{item.summary}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted-foreground">
            {item.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  )
}
