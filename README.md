# `@themesdev/ui-sdk-starter`

Five open-source starter items for the official shadcn UI SDK kit, by [themes.dev](https://www.themes.dev/). They use the kit's own parts from `components/ui/`, which the shadcn CLI adds with them.

- `ui-sdk-command`: a command palette with groups, search and shortcuts
- `ui-sdk-pricing`: three plans with a yearly or monthly switch
- `ui-sdk-tabs`: tabs with a panel per step
- `ui-sdk-accordion`: questions and answers
- `ui-sdk-hero`: a hero with an install command per package manager

Start with a project on the kit:

```bash
npx shadcn@latest init -t vite -b ui-sdk
```

An agent can read and use every part on the page through `createAgent` from `@ui-sdk/react/agent`; the items need no code of their own for it.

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

## More

All blocks and components: [themes.dev/shadcn/bases/](https://www.themes.dev/shadcn/bases/).

## License

MIT — see [LICENSE](./LICENSE).
