# Metro UI

[Documentation](https://donfour.github.io/metro-ui/) · [Phone demo](https://donfour.github.io/metro-ui/phone/) · [Installation](https://donfour.github.io/metro-ui/#installation)

A Windows Phone 8–inspired shadcn registry and interactive reference for React 19, UI SDK and Tailwind CSS v4. The registry copies typed React source into your app. Customize the components in place.

![Metro UI overview in dark mode](docs/overview.png)

## Run the showcase locally

Use Node 22.12+ and npm. From this directory run

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Try changing the accent in the top bar, selecting a tile to customize it, or swiping the [Pivot example](https://donfour.github.io/metro-ui/#pivot). Search with Ctrl+K or Cmd+K. Component pages include a live example, CLI command, usage and editable implementation. The sample weather, unread counts and calendar event are illustrative.

## Try the mobile website

Open [the local phone](http://localhost:3000/phone/) to try this branch. The GitHub Pages links above point to the last published version. See the [Metro design record](docs/metro-reference.md) for the Windows Phone 8.1 Update references, measurements and browser approximations.

- **Start** — Hold a tile to edit. Drag and release to reorder, or pause over another tile until it highlights and release to create a folder. Open the folder to edit its name or move an app out. The corner buttons resize or unpin. Press Back to finish.
- **Keyboard** — Focus a tile and press Space to pick it up. Use arrow keys to move, Shift + arrow to group, and Space to drop. Escape acts as Back.
- **Apps** — Swipe left from Start, tap a letter to jump, or hold an app to pin it again. In Settings, try a six-column grid and a photo behind the tiles.
- **Reset** — In Settings, select **reset demo** and confirm to restore the original Start layout, dark theme, Cyan accent and backgrounds. This removes custom folders and keeps your personal data.
- **Lock screen** — Add an upcoming appointment in Calendar and resize its tile to wide. Lock from Settings or press F3 to see the same appointment. Swipe up to unlock.
- **System controls** — On mobile, swipe down from the top edge of the demo to open Action Center. On desktop, click or pull down the status bar. Hold Back or press F2 for recent apps. Tap a card to return, or swipe it down to close. Try switching away from an unfinished message and returning to the draft.
- **Music** — Swipe between Panorama sections. Use the app bar's ellipsis to open a local audio file. Sample tracks use Web Audio. Playback stops when you leave Music.

### Local data and offline use

The demo works with sample content and no permissions. Calls, messages, notifications and system controls are simulated. The lock screen provides no device security. Message drafts and replies last for the current session.

The browser saves the tile layout, preferences, notes, appointments and last forecast locally. Calendar accepts basic iCalendar files with a summary and start time. Recurring events and named time zones are unsupported. Camera capture and photo import use IndexedDB. Delete imported photos in Photos. The camera stops when you leave it.

Weather sends your city search or, with permission, coordinates rounded to two decimal places to [Open-Meteo](https://open-meteo.com/). Saved locations can refresh on return to the app. Use **forget location** to clear the selection.

On iPhone, open the [phone demo](https://donfour.github.io/metro-ui/phone/) in Safari. Tap **Share → Add to Home Screen**, enable **Open as Web App** if shown, then tap **Add**. Launch Metro Phone from the new icon to hide Safari’s toolbar. The iOS status bar may remain visible.

To test offline launch, run `npm run build` followed by `npm run preview`. Open [the phone](http://localhost:3000/phone/) once while online and let the service worker finish installing. Its scope is limited to the phone path. The docs and registry stay outside that scope. Installation support depends on the browser and requires HTTPS or localhost.

![Start screen](docs/phone.png)

## Install into your app

In your React project configured with Tailwind v4, use `npx shadcn@latest init` if you don't already have a `components.json` and a `cn` helper. Then choose an installation.

**Individual controls**

```sh
npx shadcn@latest add https://donfour.github.io/metro-ui/r/live-tile.json
npx shadcn@latest add https://donfour.github.io/metro-ui/r/metro-transition.json
npx shadcn@latest add https://donfour.github.io/metro-ui/r/pivot.json
```

**All 26 components and the theme from this branch**

With the local server running, run this in your consuming app.

```sh
npx shadcn@latest add http://localhost:3000/r/metro.json
```

**Latest published bundle**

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

Button, Checkbox, Dialog, ListPicker, Pivot, RadioGroup, Slider and Switch use [UI SDK React](https://ui-sdk.dev/docs/react). LiveTileGrid uses UI SDK Core for dragging and edge scrolling. The registry requests version `0.1.0-beta.26` of both packages for React controls and only Core for the grid. Use React and React DOM 19 or newer, with `@types/react` 19.2.10 or newer for TypeScript.

Existing projects can keep their shadcn configuration. Reinstall the controls you use and review local edits before accepting overwrites. Remove the previous primitive dependency only after checking for imports in your other components. For code using library-specific props or event details, check the corresponding UI SDK API.

- Use `<DialogTrigger render={<Button />}>open</DialogTrigger>` for composition. Button and DialogClose also accept `render`.
- Pass `indeterminate` separately from the boolean `checked` prop on Checkbox.
- Slider accepts `onValueCommit` and the existing `onValueCommitted` alias. A single value can be a number. Arrays still work for single and range sliders.
- Use `data-checked`, `data-selected` and `data-disabled` for state styles. Pivot triggers also retain `data-active`.

## Components

| Registry item | Exports |
| --- | --- |
| action-center | ActionCenter, Notice |
| app-bar | AppBar, AppBarButton |
| app-switcher | AppSwitcher |
| button | Button, buttonVariants |
| checkbox | Checkbox |
| context-menu | ContextMenu |
| date-time-picker | DateTimePicker |
| dialog | Dialog, DialogTrigger, DialogClose, DialogContent, DialogTitle, DialogDescription |
| input | Input |
| jump-list | JumpList |
| list-picker | ListPicker, ListPickerTrigger, ListPickerValue, ListPickerContent, ListPickerItem |
| live-tile | LiveTile |
| live-tile-grid | LiveTileGrid, layoutTiles, TileItem, TileSize |
| lock-screen | LockScreen |
| metro-transition | MetroTransition |
| panorama | Panorama |
| photo-viewer | PhotoViewer |
| pivot | Pivot, PivotList, PivotTrigger, PivotContent |
| progress | Progress |
| progress-ring | ProgressRing |
| radio-group | RadioGroup, RadioGroupItem |
| slider | Slider |
| switch | Switch |
| system-tray | SystemTray |
| tile-flip | TileFlip |
| toast | Toast |

## Action Center gestures

Swipe down from the top edge to open Action Center. Swipe up on the bottom handle to close it. You can also tap either control. The notification list scrolls independently, and swiping a notification to the right dismisses it.

To use both gestures in your app, keep `ActionCenter` mounted in a clipped container and control its `open` prop. Pass it a `pullRef` created with `useRef<((distance: number) => void) | null>(null)`. Forward the tray's drag distance with `onPull={(distance) => pullRef.current?.(distance)}` and update `open` from `SystemTray.onOpen` and `ActionCenter.onClose`. The panel follows the drag and finishes from the release point. Reduced motion skips the finishing animation.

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

## License

Metro UI’s original code and documentation are available under the [MIT License](LICENSE). Third-party dependencies, fonts, icons, and photographs retain their respective licenses.

## References and assets

An independent implementation informed by Microsoft's [Windows Phone design library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915%28v=vs.105%29) and the [metroweb design reference](https://wp8.vercel.app/design). No Microsoft font binaries or original PSDs are bundled. Windows and Windows Phone are Microsoft trademarks.

The showcase uses [UI SDK](https://ui-sdk.dev/) primitives, Lucide icons, Roboto Variable via Fontsource and three [Unsplash](https://unsplash.com/license) images — [peaks](https://images.unsplash.com/photo-1506905925346-21bda4d32df4), [lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), and [waves](https://images.unsplash.com/photo-1518837695005-2083093ee35b).

The People mosaic uses eight Unsplash portraits. Source images are [1](https://images.unsplash.com/photo-1494790108377-be9c29b29330), [2](https://images.unsplash.com/photo-1500648767791-00dcc994a43e), [3](https://images.unsplash.com/photo-1506794778202-cad84cf45f1d), [4](https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d), [5](https://images.unsplash.com/photo-1531123897727-8f129e1688ce), [6](https://images.unsplash.com/photo-1534528741775-53994a69daeb), [7](https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91), [8](https://images.unsplash.com/photo-1531427186611-ecfd6d936c79).

Weather uses local [Unsplash](https://unsplash.com/license) photographs selected by forecast. The images illustrate conditions and do not show the selected city. Sources include [clear](https://images.unsplash.com/photo-1531147646552-1eec68116469), [partly cloudy](https://images.unsplash.com/photo-1601297183305-6df142704ea2), [cloudy](https://images.unsplash.com/photo-1534088568595-a066f410bcda), [fog](https://images.unsplash.com/photo-1487621167305-5d248087c724), [rain](https://images.unsplash.com/photo-1515694346937-94d85e41e6f0), [snow](https://images.unsplash.com/photo-1491002052546-bf38f186af56), [storm](https://images.unsplash.com/photo-1429552077091-836152271555), [night](https://images.unsplash.com/photo-1475274047050-1d0c0975c63e).
