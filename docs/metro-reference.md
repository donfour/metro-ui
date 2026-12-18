# Metro Phone design record

Baseline is Windows Phone 8.1 Update on Lumia. Use the [Lumia 830 User Guide, Microsoft Mobile, 2014](https://www.att.com/support_static_files/manuals/Nokia_Lumia_830.pdf) for phone behavior. Measurements below are in logical units on a 480-wide canvas. The linked community research distinguishes extracted resources from estimates. Do not promote an estimate to a native value.

| Surface | Evidence and decision | Implementation and checks |
|---|---|---|
| Start | Guide pp. 30–31 supports two or three medium columns, a shared photo, long press, arrow to resize, unpin, drag onto a tile to group and hold a name to rename. [Tile geometry](https://wp8.vercel.app/design/start-and-live-tiles.md) uses four cells of 99, gaps of 12 and side margins of 24. Sizes occupy 1×1, 2×2 and 4×2. Scale the grid for six columns. | live-tile-grid, home, shell tests. Replace the checkpoint's nested half-width grids. Collision resolution, drag threshold, hold delay and edge scrolling are browser adaptations. |
| Tiles | [Template and flip tracks](https://wp8.vercel.app/design/start-and-live-tiles.md#flip-motion). First flip variant changes faces at 250 of 750 ms. People rotates individual cells, Photos pans over 1200 ms. Stagger intervals and perspective are estimates. | tile-flip, home. Pause while editing, behind other screens and with reduced motion. |
| Tile backgrounds | Microsoft's Windows Phone 8 *Start & app list* templates show Calendar and the empty People cells in the accent color. [Windows Phone 8.1 screenshots](https://www.windowscentral.com/whats-your-start-screen-sam-sabri) show wallpaper through the Calendar and Music tiles. [Bing Weather](https://www.windowscentral.com/microsoft-announces-bing-apps-windows-phone-8) used a photographic tile. [Live Folders](https://www.windowscentral.com/how-to-create-live-folders-windows-phone) retain individual app previews. | Home and the app list share accent colors. People keeps its portraits, Photos fills the tile, and Weather pairs a condition icon with a locally cached photo. Weather photography and the contrast overlay are browser adaptations. |
| Type, color and icons | [Layout](https://wp8.vercel.app/design/layout.md), [controls](https://wp8.vercel.app/design/components.md). Use the existing 20-color palette, system Segoe UI/WP when installed, uppercase application titles, light page titles and circular app bar buttons. | palette, phone.css. Roboto fallback and Lucide glyphs are substitutes. No redistribution of proprietary fonts. |
| Navigation | Guide pp. 22–24. Swipe to Apps, tap an alphabet heading, hold Back, switch or close with ×, pull down for Action Center. [System UI](https://wp8.vercel.app/design/system-ui.md) gives tray height 32 and estimates bar height 64. | phone, system-tray, app-switcher, action-center. Web shortcuts act only inside the demo. |
| Lock | Guide pp. 17, 32. Drag up, background photo, clock and calendar detail, application notification slots. | lock-screen. Web preview has a keyboard equivalent and no security function. |
| Hub and controls | [Panorama, picker and app bar](https://wp8.vercel.app/design/components.md). Reconstructed hub has 432-wide sections, 160 units of background travel, 450 ms snap, at most four sections. Picker squares are 148 on a 160 step. The estimated app bar is 72 high with 48 rings and a 3 stroke. | panorama, date-time-picker, app-bar. Keep filters in Pivot. |
| Motion | [WP 8.1 turnstile and continuum](https://wp8.vercel.app/design/motion.md). Retain the checkpoint's 128 ms exit, tapped tile delayed 150 ms, 300 ms return, 180 ms staggered rows, reduced motion and shared camera. | metro-transition, pivot, tests/motion.mjs |
| Existing controls | [Component analysis](https://wp8.vercel.app/design/components.md) distinguishes full-screen pickers and message boxes. Current Base UI dialog and select support desktop interaction but differ from the shell. Use full-page spinning columns on the phone and keep desktop APIs stable. | dialog, list-picker, date-time-picker |

## Technical decisions

[UI SDK reorder](https://ui-sdk.dev/docs/core/behaviors/create-reorder) counts first-row items for vertical keyboard moves. A wide first row and four small targets below it have different column counts. Use [bindDrag](https://ui-sdk.dev/docs/core/behaviors/bind-drag) and [createAutoScroll](https://ui-sdk.dev/docs/core/behaviors/create-auto-scroll) with rectangle-based targeting. Keep Base UI controls and Web Animations API transitions. A registered item installs its own dependencies.

## Browser adaptations

The editing gesture uses a 500 ms hold, a further 550 ms over a target for grouping and a 250 ms layout transition. These are interaction thresholds for this implementation. The expanded folder exposes an editable name and an arrow for moving a tile out. The keyboard uses the same layout and actions as pointer input.

The progress ring follows the orbiting dots pattern. Its easing and spacing, the notification and switcher entrance curves, and the swipe distance for closing a task are approximations. The switcher previews a copy of the last screen. It restores routes, scroll offsets, Pivot selections and message drafts within the session. It does not keep cameras, audio or every app's internal state alive. Action Center shortcuts operate on the demo and its settings.

## Review checklist

Compare Start and the app list against the guide at 480 logical units, then test 320 and 390 wide. Verify cancellation, no overlap, accessible names, offline restart, denied camera and location, user data removal, and reduced motion. Check native touch arbitration, safe areas and installation separately in iOS Safari and Android Chrome. Browser captures do not establish native parity.
