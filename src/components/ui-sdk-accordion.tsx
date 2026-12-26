import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { cn } from "@/lib/utils"

export interface AccordionEntry {
  id: string
  question: string
  answer: string
}

export interface UiSdkAccordionProps {
  heading?: string
  /** More than one answer can be open at the same time. */
  multiple?: boolean
  items?: AccordionEntry[]
  defaultExpanded?: string[]
  className?: string
}

export const uiSdkAccordionDefaults: Required<Omit<UiSdkAccordionProps, "className">> = {
  heading: "Frequently asked questions",
  multiple: true,
  defaultExpanded: ["change-plan"],
  items: [
    { id: "change-plan", question: "Can I change my plan later?", answer: "Yes. A bigger plan starts right away and you pay the difference. A smaller plan starts on your next renewal date." },
    { id: "invite", question: "How do I invite my team?", answer: "Open Settings, choose Members and enter their email addresses. Each person gets an invitation that works for seven days." },
    { id: "export", question: "Can I take my data with me?", answer: "You can download everything as CSV or JSON at any time, also after you cancel, for 30 days." },
  ],
}

export function UiSdkAccordion(props: UiSdkAccordionProps) {
  const c = { ...uiSdkAccordionDefaults, ...props }
  return (
    <section className={cn("w-full max-w-2xl", c.className)}>
      <h2 className="text-2xl font-semibold tracking-tight">{c.heading}</h2>
      <Accordion multiple={c.multiple} defaultValue={c.defaultExpanded} className="mt-4 rounded-xl border px-5">
        {c.items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="py-4 text-[15px]">{item.question}</AccordionTrigger>
            <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
