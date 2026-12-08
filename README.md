# `@themesdev/ui-sdk-starter`

Open-source MIT starter kit for [`vercel-labs/ui`](https://github.com/vercel-labs/ui) (`@ui-sdk/core` + `@ui-sdk/core/agent`) built by [themes.dev](https://www.themes.dev/).

## What is included

- **Core behavior primitives** (`@ui-sdk/core`): `createPopup`, `createSelection`, `createRovingFocus`, and `createTypeahead` with a zero-dependency local runtime fallback.
- **Agent-drivable descriptors** (`@ui-sdk/core/agent`): `defineAgentBehavior` and WebMCP (`toWebMcpTools`) bindings so AI agents can inspect live UI state and invoke actions deterministically.
- **5 MIT starter blocks & components**:
  1. `ui-sdk-command` — Agent-ready command palette with typeahead & roving focus
  2. `ui-sdk-pricing` — Interactive billing-cycle & tier selection pricing matrix
  3. `ui-sdk-tabs` — Roving-focus tabs with agent state inspection
  4. `ui-sdk-accordion` — Multi/single disclosure accordion with agent expand/collapse actions
  5. `ui-sdk-hero` — Conversion hero with interactive quick-switcher and agent-triggerable CTA

## Install via shadcn CLI

```bash
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-starter.json
```

Or install individual items:

```bash
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-command.json
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-pricing.json
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-tabs.json
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-accordion.json
npx shadcn@latest add https://www.themes.dev/r/ui/ui-sdk/ui-sdk-hero.json
```

Or configure `@themesdev` in `components.json` with the `ui-sdk` base:

```json
{
  "registries": {
    "@themesdev": "https://www.themes.dev/r/ui/ui-sdk/{name}.json"
  }
}
```

## Want all 2,400+ Pro blocks across all 4 primitive bases?

Explore [themes.dev/shadcn/bases/](https://www.themes.dev/shadcn/bases/) and [themes.dev/pricing/](https://www.themes.dev/pricing/) for Base UI, Radix UI, React Aria, and `vercel-labs/ui` registry access.

## License

MIT — see [LICENSE](./LICENSE).
