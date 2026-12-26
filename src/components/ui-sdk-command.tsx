"use client"

import * as React from "react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"
import { cn } from "@/lib/utils"

export interface CommandEntry {
  id: string
  label: string
  group: string
  shortcut?: string
}

export interface UiSdkCommandProps {
  title?: string
  placeholder?: string
  empty?: string
  items?: CommandEntry[]
  onSelectItem?: (item: CommandEntry) => void
  className?: string
}

export const uiSdkCommandDefaults: Required<Omit<UiSdkCommandProps, "onSelectItem" | "className">> = {
  title: "Commands",
  placeholder: "Search commands",
  empty: "No command matches your search.",
  items: [
    { id: "new-project", label: "New project", group: "Workspace", shortcut: "⌘N" },
    { id: "invite", label: "Invite a teammate", group: "Workspace", shortcut: "⌘I" },
    { id: "open-invoices", label: "Open invoices", group: "Billing" },
    { id: "change-plan", label: "Change plan", group: "Billing" },
    { id: "theme", label: "Switch to dark mode", group: "Settings" },
  ],
}

export function UiSdkCommand(props: UiSdkCommandProps) {
  const c = { ...uiSdkCommandDefaults, ...props }
  const [said, setSaid] = React.useState("")
  const groups = [...new Set(c.items.map((i) => i.group))]
  const choose = (item: CommandEntry) => {
    setSaid(`${item.label} chosen`)
    c.onSelectItem?.(item)
  }
  return (
    <section className={cn("w-full max-w-xl", c.className)}>
      <Command aria-label={c.title} className="h-auto rounded-xl border shadow-sm">
        <CommandInput placeholder={c.placeholder} />
        <CommandList>
          <CommandEmpty>{c.empty}</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup key={group} heading={group}>
              {c.items.filter((i) => i.group === group).map((item) => (
                <CommandItem key={item.id} value={item.id} keywords={[item.label, group]} onSelect={() => choose(item)}>
                  {item.label}
                  {item.shortcut ? <CommandShortcut>{item.shortcut}</CommandShortcut> : null}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
      <p role="status" className="mt-3 min-h-5 text-sm text-muted-foreground">{said}</p>
    </section>
  )
}
