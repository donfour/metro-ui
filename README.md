# Metro UI

[Documentation](https://donfour.github.io/metro-ui/) · [Phone demo](https://donfour.github.io/metro-ui/phone/) · [Installation](https://donfour.github.io/metro-ui/#installation)

A Windows Phone 8–inspired shadcn registry and interactive reference for React 19, Base UI and Tailwind CSS v4. The registry copies typed React source into your app. Customize the components in place.

![Metro UI overview in dark mode](docs/overview.png)

## Run the showcase locally

Use Node 22.12+ and npm. From this directory run

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Try changing the accent in the top bar, selecting a tile to customize it, or swiping the [Pivot example](https://donfour.github.io/metro-ui/#pivot). Search with Ctrl+K or Cmd+K. Component pages include a live example, CLI command, usage and editable implementation. The sample weather, unread counts and calendar event are illustrative.

## Try the mobile website

Visit the [phone demo](https://donfour.github.io/metro-ui/phone/). Tap a tile, swipe left on Start for the app list, or use the bottom buttons for Back, Start, and Search. In Photos you can pin a different image to the wide tile. The People and Messaging views use swipeable Pivot navigation.

This is a self-contained demo with sample people, calls, messages, events and weather. No calls or messages are sent. Notes, accent and temperature preference use browser local storage. Added events, replies and selected images last for this session. The music player generates its loops with Web Audio.

![Start screen](docs/phone.png)

## Install into your app

In your React project configured with Tailwind v4, use `npx shadcn@latest init` if you don't already have a `components.json` and a `cn` helper. Then choose an installation.

**Individual controls**

```sh
npx shadcn@latest add https://donfour.github.io/metro-ui/r/live-tile.json
npx shadcn@latest add https://donfour.github.io/metro-ui/r/metro-transition.json
npx shadcn@latest add https://donfour.github.io/metro-ui/r/pivot.json
```

**All 13 components and the theme**

```sh
npx shadcn@latest add https://donfour.github.io/metro-ui/r/metro.json
```

**Theme only**

```sh
npx shadcn@latest add https://donfour.github.io/metro-ui/r/metro-theme.json
```

The full install uses standard shadcn file names such as `button.tsx`. Review prompts before replacing files in an existing project. The theme changes global foreground, background, font, radius and accent variables. Individual installs use fallbacks and retain the host project's theme.

```tsx
"use client"

import { useState } from "react"
import { LiveTile } from "@/components/ui/live-tile"

export function Inbox() {
  const [count, setCount] = useState(3)
  return (
    <div className="w-40">
      <LiveTile label="Inbox" count={count} onClick={() => setCount(0)} />
    </div>
  )
}
```

## Updating existing components

The interactive controls use `@base-ui/react`. The registry installs this package automatically. Reinstall the controls you use and review local edits before accepting overwrites. Existing projects can keep their current shadcn configuration.

- Use `<DialogTrigger render={<Button />}>open</DialogTrigger>` for composition. Button and DialogClose also accept `render`.
- Pass `indeterminate` separately from the boolean `checked` prop on Checkbox.
- Use `onValueCommitted` for Slider commit events. A single value can be a number. Arrays still work for single and range sliders.
- Update custom CSS to target `data-checked`, `data-active` and `data-disabled` where applicable.

## Components

| Registry item | Exports |
| --- | --- |
| app-bar | AppBar, AppBarButton |
| button | Button, buttonVariants |
| checkbox | Checkbox |
| dialog | Dialog, DialogTrigger, DialogClose, DialogContent, DialogTitle, DialogDescription |
| input | Input |
| list-picker | ListPicker, ListPickerTrigger, ListPickerValue, ListPickerContent, ListPickerItem |
| live-tile | LiveTile |
| metro-transition | MetroTransition |
| pivot | Pivot, PivotList, PivotTrigger, PivotContent |
| progress | Progress |
| radio-group | RadioGroup, RadioGroupItem |
| slider | Slider |
| switch | Switch |

## Page transitions

Try [MetroTransition in slow motion](https://donfour.github.io/metro-ui/#metro-transition). In the [phone demo](https://donfour.github.io/metro-ui/phone/), open Messaging, select a conversation, then press Back to see the contact name return to the list.

Keep `MetroTransition` mounted and change its `viewKey` as you navigate. Set `kind` to `start`, `apps`, `page` or `thread` and use `direction="back"` for a return trip. Give the container a height and mark each heading or row with `data-metro-item` to stagger the turns. LiveTile already includes this attribute. For a conversation, give the contact name and destination heading matching `data-metro-label` and `data-metro-title` values.

The timing follows the [Windows Phone 8.1 motion reference](https://wp8.vercel.app/design/motion.md). Start tiles turn away from the bottom right, each over 128 ms. The tapped tile waits an extra 150 ms after the last other tile starts. Incoming rows turn in from the top, each over 180 ms. The browser implementation approximates the easing curves using the Web Animations API and skips motion when the user prefers reduced motion.

## Styling

Use the `dark` class on the HTML element to enable dark mode. The theme uses system Segoe fonts when available. The showcase includes Roboto Variable as a fallback. The [theme builder](https://donfour.github.io/metro-ui/#theming) offers 20 Windows Phone accents and chooses a contrasting label color. Override the variables after your theme rules.

```css
:root {
  --metro-accent: #d80073;
  --metro-on-accent: #ffffff;
}
```

## Publish GitHub Pages

GitHub Pages serves the root of the `gh-pages` branch. To publish updated docs, the phone demo and the shadcn registry, run `npm ci` and `npm run deploy` from the checkout you want to publish. This builds for `/metro-ui/` and pushes only the generated site to `gh-pages` on `origin`. GitHub republishes on each push to that branch. Pushing source changes to `main` alone leaves the live site unchanged.

Use `npm run build:pages` to generate `dist-pages/` without publishing.

## Development and hosting

- Edit controls in `src/components/ui`, usage examples in `src/examples`, and metadata in `src/catalog.json`.
- Run `npm run registry:build` after component changes to refresh `registry.json` and the installable files under `public/r`. Documentation loads the same source as the registry.
- Run `npm test` for registry checks. Run `npm run build` to type-check and build the site.
- For browser tests, start `npm run preview` after building, then run `npm run test:browser` in another terminal. Set `CHROMIUM_PATH` if Chromium isn't at `/usr/bin/chromium`. The tests use `TEST_URL` or `http://127.0.0.1:3000/`.
- To host the registry, set `REGISTRY_URL` to the public site URL. For a subdirectory, pass its base path to Vite, for example `npm run build -- --base=/metro-ui/`. Serve the contents of `dist/` at that URL. The CLI must be able to fetch `/r/*.json` without a browser login. You can also serve just `dist/r` from a static host and use its URLs directly.

## References and assets

An independent implementation informed by Microsoft's [Windows Phone design library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915%28v=vs.105%29) and the [metroweb design reference](https://wp8.vercel.app/design). No Microsoft font binaries or original PSDs are bundled. Windows and Windows Phone are Microsoft trademarks.

The showcase uses [Base UI](https://base-ui.com/react) primitives, Lucide icons, Roboto Variable via Fontsource and three [Unsplash](https://unsplash.com/license) images — [peaks](https://images.unsplash.com/photo-1506905925346-21bda4d32df4), [lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), and [waves](https://images.unsplash.com/photo-1518837695005-2083093ee35b).

The People mosaic uses six Unsplash portraits. Source images are [1](https://images.unsplash.com/photo-1494790108377-be9c29b29330), [2](https://images.unsplash.com/photo-1500648767791-00dcc994a43e), [3](https://images.unsplash.com/photo-1506794778202-cad84cf45f1d), [4](https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d), [5](https://images.unsplash.com/photo-1531123897727-8f129e1688ce), [6](https://images.unsplash.com/photo-1534528741775-53994a69daeb).
