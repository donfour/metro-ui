# Metro UI

A Windows Phone 8–inspired shadcn registry and interactive reference for React 19 and Tailwind CSS v4. The registry copies typed React source into your app. Customize the components in place.

![Metro UI overview in dark mode](docs/overview.png)

## Run the showcase

Use Node 22.12+ and npm. From this directory run

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Try changing the accent in the top bar, selecting a tile to customize it, or swiping the [Pivot example](http://localhost:3000/#pivot). Search with Ctrl+K or Cmd+K. Component pages include a live example, CLI command, usage and editable implementation. The sample weather, unread counts and calendar event are illustrative.

## Try the mobile website

Visit the [phone demo](http://localhost:3000/phone/) from the same server. Tap a tile, swipe left on Start for the app list, or use the bottom buttons for Back, Start, and Search. In Photos you can pin a different image to the wide tile. The People and Messaging views use swipeable Pivot navigation.

This is a self-contained demo with sample people, calls, messages, events and weather. No calls or messages are sent. Notes, accent and temperature preference use browser local storage. Added events, replies and selected images last for this session. The music player generates its loops with Web Audio.

![Start screen](docs/phone.png)

## Install into your app

Leave the Metro UI server running. In a separate React project configured with Tailwind v4, use `npx shadcn@latest init` if you don't already have a `components.json` and a `cn` helper. Then choose an installation.

**Individual controls**

```sh
npx shadcn@latest add http://localhost:3000/r/live-tile.json
npx shadcn@latest add http://localhost:3000/r/pivot.json
```

**All 12 components and the theme**

```sh
npx shadcn@latest add http://localhost:3000/r/metro.json
```

**Theme only**

```sh
npx shadcn@latest add http://localhost:3000/r/metro-theme.json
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
| pivot | Pivot, PivotList, PivotTrigger, PivotContent |
| progress | Progress |
| radio-group | RadioGroup, RadioGroupItem |
| slider | Slider |
| switch | Switch |

## Styling

Use the `dark` class on the HTML element to enable dark mode. The theme uses system Segoe fonts when available. The showcase includes Roboto Variable as a fallback. The [theme builder](http://localhost:3000/#theming) offers 20 Windows Phone accents and chooses a contrasting label color. Override the variables after your theme rules.

```css
:root {
  --metro-accent: #d80073;
  --metro-on-accent: #ffffff;
}
```

## Development and hosting

- Edit controls in `src/components/ui`, usage examples in `src/examples`, and metadata in `src/catalog.json`.
- Run `npm run registry:build` after component changes to refresh `registry.json` and the installable files under `public/r`. Documentation loads the same source as the registry.
- Run `npm test` for registry checks. Run `npm run build` to type-check and build the site.
- For browser tests, start `npm run preview` after building, then run `npm run test:browser` in another terminal. Set `CHROMIUM_PATH` if Chromium isn't at `/usr/bin/chromium`. The tests use `TEST_URL` or `http://127.0.0.1:3000/`.
- To host the registry, set `REGISTRY_URL` to your origin when building and serve `dist/` from the origin root. The CLI must be able to fetch `/r/*.json` without a browser login. You can also serve just `dist/r` from a static host and use its URLs directly.

## References and assets

An independent implementation informed by Microsoft's [Windows Phone design library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915%28v=vs.105%29) and the [metroweb design reference](https://wp8.vercel.app/design). No Microsoft font binaries or original PSDs are bundled. Windows and Windows Phone are Microsoft trademarks.

The showcase uses Radix UI primitives, Lucide icons, Roboto Variable via Fontsource and three [Unsplash](https://unsplash.com/license) images — [peaks](https://images.unsplash.com/photo-1506905925346-21bda4d32df4), [lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), and [waves](https://images.unsplash.com/photo-1518837695005-2083093ee35b).

The People mosaic uses six Unsplash portraits. Source images are [1](https://images.unsplash.com/photo-1494790108377-be9c29b29330), [2](https://images.unsplash.com/photo-1500648767791-00dcc994a43e), [3](https://images.unsplash.com/photo-1506794778202-cad84cf45f1d), [4](https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d), [5](https://images.unsplash.com/photo-1531123897727-8f129e1688ce), [6](https://images.unsplash.com/photo-1534528741775-53994a69daeb).
