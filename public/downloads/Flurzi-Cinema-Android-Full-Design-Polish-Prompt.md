# Flurzi Cinema Android · Full design-polish prompt for Codex

## Assignment

The Android app is already being built. Open the current repository in VS Code and improve the existing Kotlin and Jetpack Compose app. Use this one document as the instruction set for a staged visual, motion, interaction, and UI-bug pass. The original Flurzi Android UI and Developer Handover PDF is the visual and platform specification. The research, implementation targets, and complete 117-screen map are included below.

Work in place. Preserve the current project, uncommitted work, routes, player, state, auth, billing, rewards, and backend boundaries. If the current branch has partial features, polish what you can verify and record any dependencies. The screen sections below describe final visual and behavioural targets. Read action verbs such as “build” as acceptance criteria for refining existing surfaces. This pass authorizes in-scope design improvements and fixes for reproducible UI defects. It does not authorize an Android rewrite, unrelated backend work, broad dependency changes, a release, or a production deployment.

## How to execute without wasting tokens

1. Read this assignment, the inspection workflow, and the shared design system. Check the current repo instructions, working tree, and existing Android project. Identify the screen group already under development. If no group is named, start with implemented Home, Discover, Search, and Spotlight, matching the PDF pp. 16–25. Move to other groups in bounded batches as the app becomes ready.
2. Read only the relevant feature section and matching rows from the screen map for the batch you are working on. The remaining sections are retained for later batches. Use the source decisions included here. If Pycroft is already available in the project, use it only to check a specific reference where needed. Use public documentation or established tools for missing details and describe limits on access. Keep the PDF authoritative.
3. Before editing, build and run the existing app on an emulator or device if available. Capture its current state and compare against the matching PDF pages. Reproduce three to five high-priority defects, and write down the screen, steps, expected versus observed behaviour, and likely cause. If you cannot run the app, mark code observations clearly and continue only with scoped fixes you can substantiate.
4. Implement the smallest changes that improve hierarchy, colour, spacing, typography, artwork crop, responsive behaviour, and motion. Test each change through the feature’s real UI entry point. Preserve in-progress edits and existing provider authorities. Use explicitly labelled fixtures for previews, so payment, reward, access, progress, and identity states stay truthful.
5. Verify the same flow after the patch. Capture screenshots at the same resolution and a short interaction recording or start/middle/end screenshots where available. Compare visually against the PDF and address what you see. Test keyboard, Android Back, fast taps, rapid scroll reversals, an interrupted animation, profile-specific state, narrow screens, font scaling, and reduced motion. Apply the QA section to the changed scope.
6. Finish with exact files changed, PDF pages reviewed, bugs reproduced and fixed, screenshots or clips, commands and test results, and remaining blockers. Distinguish visual checks on a device or emulator from code inspection. Keep a short project note about decisions already made and the next group to polish.

## Acceptance priorities

- Motion should clarify input, a state change, or navigation. Use stable layout geometry, native scroll and flings, predictable touch feedback, and accessible static results. A premium visual is supported by typography, artwork, spacing, and restraint.
- Keep the Flurzi logo, colour palette, metadata hierarchy, and familiar Android controls. Reuse external interaction principles with original Flurzi design and approved assets. PDF measurements are reference values, with real window bounds, display posture and inset handling taking priority on the device.
- Prove fixes on the actual app. Research observations and proposed millisecond values are not evidence that a Flurzi animation or integration has already shipped. Surface uncovered provider gaps without manufacturing a response.

## 1. Inspection and design-polish workflow

I am already building Flurzi Cinema in this repository. Work inside the current Android app, using its existing Kotlin and Jetpack Compose components, routes, state, and backend integrations. The goal of this pass is to improve the design against our Android PDF, refine motion, and fix reproducible UI bugs. Preserve other in-progress changes. Use prompts 00–07 only as references when you need screen-specific measurements, sources, or QA details.

### Inspect the actual app first

1. Read the repository instructions and inspect the current branch, working changes, Android modules and routes. Identify which screens already work and which are in progress. Start with the implemented Home and browsing journey unless I named another screen. Keep this pass to one flow at a time.
2. Run the app on an emulator or connected device if available. Capture the current flow before editing. Compare at the closest available size to **390 × 844 dp** and note the actual device or viewport. For Home and discovery, compare PDF pages **16–25**. Use the 117-screen map to look up other pages.
3. Identify and prioritise three to five concrete findings, including the route or screen, expected behaviour, actual behaviour, and reproduction steps. Check hierarchy, type, CTA placement, insets, artwork crop, overflow, loading jumps, scroll jank, lost scroll position, touch feedback, Back and interrupted transitions. Treat a missing service or unfinished route as a dependency to record. If you cannot run the app, label observations as code inspection and continue with the evidence you have.

### Polish what is already implemented

- Use the Android PDF for layout, colours, typography, artwork, icon meaning, button hierarchy, and native interactions. Keep the supplied Flurzi brand. Use the reference pack to select a specific behaviour to improve. Translate the behaviour into existing Flurzi components.
- Let the Android finger scroll and fling the catalogue naturally. Keep horizontal rails independent. Check whether scroll state survives Back and fast tab switches. Reserve image geometry across loading so cards and headings stay steady. Keep text and buttons readable during movement. Fix clipping or layout jumps at their source.
- Add motion where it helps the viewer see an action or state change. Keep native ripple and Back. Use about **100–150 ms** for state feedback and **160–220 ms** for an intentional content reveal, with small travel and clear reduced-motion behaviour. These are starting values. For Home, apply a short crossfade to a deliberately selected hero, and keep the catalogue artwork steady while scrolling. Use the existing Compose animation tools. Evaluate an external animation dependency only for a specific interaction with a demonstrated need.
- Review a narrower handset, large text and landscape where the flow supports it. Test keyboard and system insets, accessible touch targets, and TalkBack labels and state. For glitches, reproduce first, make the smallest durable fix, and exercise the normal path again.
- Keep session, profile, player, payment and reward behaviour connected to their existing authorities. Use the app’s established fixtures for UI verification. Keep pending, disabled and unavailable states understandable and actionable where the app supports a real action.

### Verify the design changes

After editing, capture the same screens again and compare against the PDF. Test scroll down/up, interrupt a transition halfway, tap twice, use Back, return to the screen, change text size, and enable reduced motion. For motion, record a short clip or capture start, middle and end frames if possible. Run the existing relevant build and tests.

Return a short list of issues fixed, PDF pages used, screenshots or clip paths, exact build/test commands and results, and remaining issues. Separate visually verified behaviour from code-only observations. Complete this design-polish flow before expanding to another screen group.

## 2. Shared design system and motion

Use the attached Flurzi Cinema Android UI and Developer Handover. Page numbers refer to the PDF pages. Reuse the native Kotlin app’s existing Jetpack Compose Material 3 and Navigation Compose setup. Keep the App project independent of the existing website. Read pp. 2–3 before changing project architecture, and inspect the existing code and current dependency versions. Use the generated Gradle wrapper. If the repo already has working code, preserve its interfaces and continue incrementally.

### Apply these design tokens

| Role | Value from PDF page 2 |
| --- | --- |
| Background / system dark | #0B0D12 / #07080B |
| Surface / elevated / outline | #151820 / #1B1E27 / #373A44 |
| Primary gold / champagne / selected navigation | #D4A64E / #F5D78E / #43351D |
| Primary / secondary text | #FFFFFF / #B7B7C0 |
| Success / error | #22C55E / #EF4444, with text or icon cues |
| Typography | Inter for Flurzi UI, Playfair Display Regular for cinematic titles, Android system fonts for system-owned UI |
| Text reference | Title 28sp, app bar 21sp, section 19sp, body 14sp at 20sp line height, label 13sp, metadata 11sp, navigation 10sp |
| Layout | 390 × 844 dp compact reference, 844 × 390 dp landscape, 20dp compact side margins, spacing 8/12/16/20/24dp |
| Shapes | Pill dominant action, dark outlined secondary, 9dp filter chips, 16–20dp cards, 28dp bottom sheets |
| Accessibility | At least 48 × 48dp touch target, visible focus, TalkBack labels and state, meaningful announcement, font scaling |

Keep the supplied original lockup and F emblem unaltered. Prefer a single dominant action on any screen. Use a filled gold pill with high-contrast dark text for primary actions. Use a dark pill with visible outline for secondary actions. Use Material Symbols for supporting icons if their shape matches the PDF. Map play_arrow, pause, search, bookmark, person, closed_caption and cast to the relevant control, provide localized descriptions to icon-only actions, and mirror directional symbols where appropriate. Keep Android-supplied surfaces system-owned. Use official or individually licensed assets with attribution details in the repository. [Material Symbols](https://developers.google.com/fonts/docs/material_symbols) · [Compose accessibility](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)

### Layout and response

Home, Discover, Spotlight, My Cinema, Profile are the main destinations. Wallet and Premium live in Profile. Use safe drawing, system-bar and IME insets, window size classes, a compact navigation bar, a rail in expanded arrangements, and list-detail panes on expanded Discover where the PDF shows them. Keep the active profile, selected title, tab stack and scroll across Back, resizing and process recreation. Use actual unobstructed window bounds and hinge posture. Confirm handsets at 390 × 844 dp and a narrower window, and compare pp. 116–120 for tablet and foldable layouts. Reference coordinates are comparison targets. Insets and content should reflow at runtime. [Insets](https://developer.android.com/develop/ui/compose/system/insets) · [Adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation) · [Window sizes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)

### Motion rules for all prompts

Use these as starting values and defer to a named screen timing or Android system UI. They are Flurzi proposals. Use a Material ripple with immediate activation. Allow 90–120ms press feedback and 120–160ms selection feedback. Use 160–220ms for a local content reveal with at most 6–8dp travel, and 220–280ms for a custom navigation or sheet transition where one is needed. Pick a short ease-out on entrance and ease-in on exit. Prefer the native Material sheet and system Back animation when available. Use opacity and translation and keep layout dimensions stable across loading. Motion-disabled settings should show the final state promptly with the same information, focus and actions.

Use the Android system splash and a short fade into app content when ready. Keep the original emblem still and show progress only for real work. On Home, use ordinary vertical scroll and horizontally scrollable rails. Keep a card's title, control and position stable while its image loads. Do not pin a section, advance a tab from page scroll, replay an entrance whenever list rows recycle, or run a heavy decorative loop while off-screen. At most one approved optional animation per success moment. A 350–500ms unlooped Compose check with visible text is the baseline. Use Lottie only for a reviewed, individually licensed art animation. Rive is an option for a custom interaction that genuinely needs multiple states. Static fallbacks show the same result. [Compose animations](https://developer.android.com/develop/ui/compose/animation/introduction) · [System splash](https://developer.android.com/develop/ui/views/launch/splash-screen) · [Carbon motion](https://carbondesignsystem.com/guidelines/motion/overview/) · [LottieFiles license](https://lottiefiles.com/page/license) · [Rive Android](https://rive.app/docs/runtimes/android)

Maintain a short project note about verified components, routes and tests. Keep debug fixtures visibly labelled. Server and provider states govern entitlement, coin balances, payments, rewards and rights. Follow the specific feature section in this document for the current scope. Keep source links and screenshot paths in the work log.

## 3. Launch, Welcome, sign-in and profiles

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Use this brief for the first Android implementation slice. The Flurzi Android UI and Developer Handover is the visual source for printed pages 2–15. The supplied build plan selects native Kotlin, Jetpack Compose and Material 3. Extend the existing navigation, session and service layers where present. Keep the Android app and its supplied Flurzi artwork independent of the web UI. Treat catalogue, account and price examples in the PDF as illustrative data.

### Build the reference screens

| PDF | Components and behavior |
|---|---|
| 2–3 | Create the fixed Flurzi theme, a native app bar, gold pill button, outline secondary action, text fields, accessible sheet and progress/error controls. Use background #0B0D12, surface #151820, primary gold #D4A64E and champagne #F5D78E. Use the PDF's Inter/Playfair split, 20 dp compact gutters and 48 dp minimum action targets. Apply safe drawing, navigation and IME insets. Keep Android system chrome and navigation system-owned. |
| 4–5 | Install the Android system SplashScreen with the supplied emblem and solid dark background. Check session, profile authorization and bootstrap configuration. Use a branded progress state only when real work remains. Use the app’s existing startup timeout, or five seconds as an initial proposed value. On timeout show Retry or an available offline route. An authorized remembered profile resumes immediately. Signed-out viewers land on Welcome. Use the PDF’s single edge-to-edge astronaut crop, readability gradient and bottom-aligned Get started and Sign in. Keep Terms, Privacy and Help available. |
| 6–8 | Reuse one account form family with native password autofill, password visibility, keyboard actions and secure submission. Sign-up needs name, email, password and agreement. Display “Email or password is incorrect.” Retain the email and announce the error. Show Google sign-in only when Credential Manager and the trusted backend flow are configured. Resume a validated Flurzi App Link through authentication and the authorized profile selector. |
| 9–10 | Use one semantic verification field with six visual slots when supported by the challenge, plus paste, system autofill, server error and server resend timing. Password recovery returns “If an account exists, we’ve sent reset instructions.” for every address. Route the verified Android App Link to the secure reset form. Keep tokens and passwords out of saved UI state and telemetry. |
| 11–14 | Use circular 2×2 profile tiles at 390 dp, named Adult/Junior states, an Add tile and a separate edit mode. Request guardian verification for entry into Adult from Junior and for restricted profile changes. Create uses server profile limits and age policy. Confirm deletion and protect the owner profile. Consume the provider’s scoped authorization after a successful masked PIN, keep the viewer’s state on cancel and link to verified guardian recovery. |
| 15 | Build the PDF’s two-column art grid in reading order as Sci-Fi, Fantasy, Mystery, Adventure, Family and Drama. Use semantic multi-select, gold border and a visible check. Continue saves supported genre choices per profile. Skip opens the curated age- and region-appropriate catalogue. Keep progress and preferences profile-scoped. Let the service decide persistence and catalogue eligibility. |

### Motion and adaptive acceptance

- Launch exits as soon as ready. Fade the system splash into the matching background in **160 ms**, and use a **180 ms** content fade for an actual loading-to-ready change. The provided emblem remains still. Welcome may reveal its action block over **220 ms**, using an **8 dp** rise and fast-out-slow-in easing. Activate its actions immediately.
- Primary and secondary actions use native ripple with **90 ms** pressed feedback and **140 ms** release when custom state animation is needed. Use platform Back and predictive Back, with a **180 ms** fade and **6 dp** offset for a custom forward route if the navigation API permits. Profile focus rings and genre checks change in **140 ms**. Show form errors and announce them immediately. Follow system animation scale, reduce custom motion to **0 ms** with motion disabled, and keep loading/error states legible as static states.
- Build and capture the full first path against the original pages at **390 × 844 dp**. Also test **320 dp** compact, medium (**600–839 dp**) and expanded (**840+ dp**) widths, landscape, split-screen and a fold hinge. Centre a readable form at larger widths and use a side-by-side Welcome only where both panes fit. Check status and gesture/three-button insets, large text, native IME Back, TalkBack and Switch Access.
- Verify cold and warm starts, offline/unavailable services, invalid/expired verification and reset, process recreation, duplicate submission, abandoned deep links, cross-profile isolation, Junior denial and Continue/Skip. Use a release-like Macrobenchmark to record time to initial display, fully drawn content and frame timing on a midrange device. Compare medians and p90 against the unanimated build before accepting visual polish.

### Verified references

- Android documentation confirms Android 12+ system splash behavior on cold/warm starts and shows profiling for time to initial and full display. Android startup and motion choices above are proposed Flurzi timings. [SplashScreen](https://developer.android.com/develop/ui/views/launch/splash-screen) · [Startup](https://developer.android.com/topic/performance/issues/launch-time) · [Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview) · [Compose animation](https://developer.android.com/develop/ui/compose/animation/quick-guide)
- Android documentation supports actual window metrics, 48 dp interaction targets, predictive Back, native credentials and verified links. [Adaptive windows](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) · [Accessibility](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) · [Predictive Back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture) · [Credential Manager](https://developer.android.com/identity/credential-manager) · [App Links](https://developer.android.com/training/app-links)
- Netflix publicly documents profile-scoped preferences and profile PINs. Apply the separation and explicit lock state with Flurzi’s supplied visuals. The public Awwwards Ascencia listing describes a story unfolding through scrolling. Transfer the idea of one deliberate reveal to Welcome and leave the native interaction model and timing to Flurzi. The Page Flows and Mobbin indexes were readable. The specific Netflix Android Mobbin URL returned 404. Disney+ profiles delivered an empty client shell in this environment. [Netflix profiles](https://help.netflix.com/en/node/10421) · [Netflix PIN](https://help.netflix.com/en/node/114277) · [Ascencia](https://www.awwwards.com/sites/ascencia-a-vision-in-motion) · [Page Flows](https://pageflows.com/) · [Mobbin](https://mobbin.com/)

## 4. Home, Discover, Search, Spotlight and My Cinema

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Build this slice in the existing native Kotlin and Jetpack Compose Material 3 project. Use the Android handover pp. 2–3, 16–25, 49–53, 110, 116–117, 119 and 126 as the visual and behaviour reference. Preserve Flurzi artwork, fonts, palette, and navigation. Apply approved provider data and shared components. Keep debug fixtures visibly labelled and confined to debug builds.

#### Shell, scroll and motion

- At the 390 × 844 dp reference, use 20 dp content margins, 48 × 48 dp minimum tap targets, original status/navigation/IME insets, and separate Home, Discover, Spotlight, My Cinema and Profile back stacks. Use a bottom bar on compact windows and a rail where space/posture permits. Keep only a compact top bar and destination navigation pinned while Home scrolls. On tab switches, details Back, rotation and recreation, restore the active profile’s list anchor, selected title, tab, query and filter selections. Clear ownership-bound state on profile switch. [Insets](https://developer.android.com/develop/ui/compose/system/insets) · [Adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation) · [State saving](https://developer.android.com/develop/ui/compose/state-saving)
- Use one native vertical lazy container per content screen and orthogonal horizontal rails. Keep natural fling and overscroll. Only Spotlight snaps between pages. Reserve image geometry, use stable IDs, render thumbnails at target size and bound image/video preload to near-visible items. The proposed motion defaults are 100 ms state feedback, 180 ms content crossfade, and 240 ms route or sheet transition if app-owned. Use existing Material ripple and default system-controlled transitions. Animate opacity or small translations and respect the platform animation scale. Keep artwork still during catalogue scrolling. [Lazy layouts](https://developer.android.com/develop/ui/compose/lists) · [Compose animation](https://developer.android.com/develop/ui/compose/animation/customize)

#### Reference choices

Use the Awwwards-recognised *Dark: Official Netflix Guide* as an example of transitions that reveal an authored story beat. Apply that principle to a hero or preview change while catalogue scrolling remains direct. Netflix’s documented preview preference and My List actions inform explicit playback and save controls. YouTube Shorts informs the vertical media presentation and native pager. Keep the Flurzi PDFs authoritative for the visuals. [Dark guide](https://www.awwwards.com/sites/dark-official-netflix-guide) · [Netflix preview controls](https://help.netflix.com/en/node/2102) · [Netflix My List](https://help.netflix.com/en/node/10523) · [YouTube Shorts](https://support.google.com/youtube/answer/10059070?hl=en)

#### Screen requirements

- **Home, pp. 16–19.** Place notifications then profile avatar at the app bar’s trailing edge. Keep the greeting above the hero. The compact hero reference is 350 × 287 dp at x20/y124. Anchor the title and metadata in the lower image area. Place gold **Watch now** left and outlined **More info** right along its floor. Watch now opens the entitlement gate. An eligible free adult may see one labelled 350 × 70 dp reference ad between hero and Continue watching. Collapse the slot on no fill, missing consent, Premium or Junior. Continue cards show real progress and remaining time. Section links sit at the trailing edge. Below the fold, use active catalogue ranking, publication dates and recommendations for their corresponding rails. The reference is three ~110.7 dp posters, 9 dp gaps, and 2:3 art. Show skeletons only for active initial fetches and a distinct retry state.
- **Discover, p. 20.** Put search under the title, then a horizontally scrollable chip strip, three popular posters and a two-column illustrated genre grid. Chips change the catalogue route/state. Genre cards open filtered results. Show verified age-, territory-, publication- and rights-eligible titles.
- **Search, pp. 21–24.** Place Back at leading, Cancel at trailing, and the clear affordance inside the field. Use Android IME Search, 300 ms suggestions debounce, latest-request wins, per-profile recents with Clear, and verified popular suggestions only. Back dismisses IME before leaving the route. Results show a three-column poster grid, trailing Filters and a count when supplied by the server. Preserve filters on return, paginate and support retry. Distinguish offline/error from successful empty. **Edit search** restores input focus and query. Use a native bottom sheet with close, scrollable filter rows and sticky **Clear all** left / **Apply filters** right above insets. Apply commits draft; dismiss discards draft. Clear resets optional filters only. [Bottom sheets](https://developer.android.com/develop/ui/compose/components/bottom-sheets)
- **Spotlight, p. 25.** Use a full-height vertical pager with app navigation visible. Show a large central play/pause affordance when a licensed preview is available. Pin gradient-backed title, metadata and synopsis above **Watch now** left / **Save** right, with swipe hint below. Start previews muted. Pause on background or page departure and release inactive media. Expose previous/next to TalkBack and Switch Access, plus playback and mute state. Respect data controls and reduced motion. Fall back to approved artwork and explain unavailable preview. Watch now checks eligibility. Save updates the profile watchlist after acknowledgement. [Compose pager](https://developer.android.com/develop/ui/compose/layouts/pager)
- **My Cinema, pp. 49–53.** Put four tabs beneath the app title, then section heading with trailing Edit. Watchlist and Favourites use posters. Continue and History use landscape thumbnails, real progress and a trailing resume/detail action. Resume checks entitlement and selects the correct episode. Keep independent scroll per tab. Confirm bulk edits. Enable favourites, removals and history edits only where the corresponding server contracts exist. Successful empty watchlist shows **Explore titles** leading to Discover.

#### Adaptive and QA

Match the 1100 × 700 dp example with ~92 dp rail, Home hero ~280 dp high, and Discover list/detail panes separated by ~20 dp. Keep catalogue and details independently scrollable. Use measured fold bounds for the 840 × 720 dp book posture and preserve selection across folds and window changes. Verify 390 × 844, compact and tablet resize, landscape, gesture and three-button navigation, larger fonts, TalkBack, keyboard and zero animation scale. Test quick flings across rails, Back restoration, rapid query changes, sheet dismiss/apply, no-fill collapse, preview pause, profile isolation and empty/error/retry. Capture matching screenshot states, a real-device scroll trace and release-like Macrobenchmark frame timing for Home, Discover and Spotlight. [Window classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) · [Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)

## 5. Titles, viewing options, and player

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Build the native Flurzi Cinema Android viewing journey in the existing Kotlin, Jetpack Compose Material 3 and Media3 app. Use the Android UI and Developer Handover as the visual authority. Page numbers below are PDF pages. Use its 390 × 844 dp handset and 844 × 390 dp landscape frames for comparison, then adapt to actual window dimensions, safe insets, text scaling and display posture. Use the unchanged Flurzi mark, Playfair Display for cinematic titles, Inter for Flurzi controls, dark #0B0D12 backgrounds, #151820 surfaces and gold #D4A64E primary actions.

### Film, series and episode details · pages 26–28

Make the approved artwork full width with a downward scrim, a safe-area Back action and Android Sharesheet action. Below the hero, place the title, real rating/runtime/genre and synopsis, then one full-width gold Watch now or Resume action. My Cinema and a rights-cleared Trailer sit together as dark secondary pills. Give save an unmistakable selected state and announce the change. Share the canonical title deep link with zero private viewing data. Omit absent artwork metadata, trailer and related content. Use approved art for the related rail. [Android Sharesheet](https://developer.android.com/develop/ui/compose/sharing/send)

Use a Material 3 season sheet with real seasons and an ordered episode list. Each row shows thumbnail, episode number, name, duration and either a play action or a clear unavailable state. On episode detail, show verified resume position with a gold Resume button and explicit Start over. A fresh server quote uses the remaining eligible duration for Resume and full duration for Start over. Preserve selected season, episode, scroll and profile through Back, rotation and window changes. [Compose bottom sheets](https://developer.android.com/develop/ui/compose/components/bottom-sheets)

### Viewing choices and confirmation · pages 29–33

Present an inset-aware dark bottom sheet over the dimmed title image. Distinguish Standard viewing with ads, Enjoy without ads and Go Premium. Render server-backed unavailable explanations on disabled rows. Build separate insufficient coins and exhausted allowance variants with the applicable Get coins, Watch & Earn, My Coins or Manage plan actions. Preserve title and episode across recovery and request a fresh quote on return. Junior gets a neutral parent-managed unavailable state.

If verified Premium allowance covers the session, open playback directly. Otherwise show the server quote with mode, eligible duration and maximum coin reservation before Start watching. Disable duplicate confirmations and refresh expired quotes before consent. Cancellation leaves the balance alone. Mark PDF examples, including 230 and 4,370 coins for 138 minutes, as design fixtures wherever staged. Use a clearly labeled unavailable state where services are missing.

### Media3 player · pages 34–48 and 111

Bind portrait, immersive landscape, paused and tabletop interfaces to one authorized player/session. Keep video at its original aspect ratio. Place Back and title above video, gold Play/Pause and dark ±10-second buttons centrally, then an adjustable timeline with elapsed and remaining time plus Subtitles, Audio, Quality, Speed and More. Show the controls on tap or focus. Fade them after four seconds of inactivity during playback and keep them visible while paused, scrubbing, using a sheet or interacting via accessibility focus. Give controls 48 dp targets, accessible names, selected states and an adjustable seek value. [Media3 UI](https://developer.android.com/media/media3/ui/overview) · [MediaSession](https://developer.android.com/media/media3/session/control-playback) · [Accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)

Open the appropriate sheet for each setting. Use actual Media3 audio, caption and supported quality choices. Include Off for subtitles and Auto for supported adaptive sources. Announce selection and provide Done. Apply changes in-session and preserve position, rate and entitlement across surface changes. Show native PiP and Cast only where supported and permitted, with a connected controller for Cast. [Track selection](https://developer.android.com/media/media3/exoplayer/track-selection) · [PiP](https://developer.android.com/develop/ui/views/picture-in-picture) · [Google Cast](https://developers.google.com/cast/docs/android_sender/integrate)

Build labeled ad, interrupted, stream limit, exit and completion variants. Only eligible adult ad-supported sessions enter an ad break. Let the provider determine skip and resume. Never debit for ads, buffering, paused time or seek distance. Use bounded Retry, Back to title and Help when recovery fails. Keep billing off the playback surface. Use approved DRM integration and label simulated variants. [Media3 DRM](https://developer.android.com/media/media3/exoplayer/drm)

### Adaptive composition, motion and QA · pages 116–120 and 123–126

Use window size and posture. On expanded Discover, put catalogue on the left and detail on the right. In book posture keep the hinge clear. In tabletop posture put video above the hinge and controls below, retaining one session as the surface resizes. In compact windows show the active pane. [List-detail](https://developer.android.com/develop/adaptive-apps/guides/list-detail) · [Foldables](https://developer.android.com/develop/adaptive-apps/guides/foldables/learn-about-foldables)

Suggested motion values are 100–140 ms for press and selected-state feedback, 160–200 ms for video controls, and 220–280 ms for the native sheet transition. Use restrained opacity and simple transforms. Respect system animation settings, avoid animating the video surface or hinge relayout, and keep state changes legible with animations disabled. [Compose animations](https://developer.android.com/develop/ui/compose/animation/quick-guide)

Capture all key variants at both reference sizes. Test tablet, fold/unfold, split screen, font scaling, TalkBack, Switch Access, cutouts, Back, interruptions, offline/retry, expired quote, ads, DRM, PiP and Cast. Confirm session continuity and profile isolation. Measure frame timing through controls, first buffer and rotation. [JankStats](https://developer.android.com/topic/performance/jankstats)

Public references verified through the linked documentation and PDF images. Netflix documents audio and caption selection during playback. YouTube documents capability-dependent Android PiP. Borrow these interaction patterns while following Flurzi’s own artwork and layout. Physical devices and provider integrations still require validation. [Netflix](https://help.netflix.com/en/node/372) · [YouTube](https://support.google.com/youtube/answer/7552722?hl=en)

## 6. Coins, checkout, rewards, and refunds

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Build these native Flurzi Cinema surfaces in Kotlin and Jetpack Compose Material 3. Inspect the Android repository, existing adapters and shared navigation before editing. Follow the user's Android PDF for composition, order, wording and brand assets. Keep verified data authoritative. Where integration is unavailable, implement an honest unavailable state and separately labeled deterministic test fixtures. Return changed routes, screenshots, verification results and any unresolved integration dependencies.

#### Page map and visual targets

Use PDF page numbers, which differ from screen IDs. Page 54 shows My Coins. Page 55 shows six single-select pack rows and a review CTA. Page 56 shows order review. Page 57 shows the transition into native Google Play. Pages 58–62 cover pending, verified success, failure, cancellation and unavailability. Pages 63–68 cover daily ads, unavailable, active, verifying, earned and daily cap. Pages 69–70 cover claimable and claimed streaks. Pages 79–82 cover activity, balance breakdown, refund selection/review and refund request status. Pages 114–115 cover confirmed and unsuccessful refunds. Use pp. 2–3 and 121–126 for design, lifecycle, policy and QA.

- At the PDF's 390 × 844 dp reference, use 20 dp side margins, 8/12/16/20/24 dp spacing, 16–20 dp card corners, 28 dp app-owned sheet corners and touch targets of at least 48 × 48 dp. Match PDF surfaces (`#0B0D12`, `#151820`, `#1B1E27`) and gold primary (`#D4A64E`). Honor actual system insets and font scale. Order content as balance, approximate standard-time equivalent, Get coins, Premium, earn/streak, then detail links. Keep currency in commerce and refunds.
- Use one full-width gold primary action per screen, outlined secondary and quiet contextual links. Pack rows show radio selection, purchased and bonus quantities, and localized price with selection announced. Review remains disabled until a sellable product is selected. Pending prioritizes Check payment status, success Continue to Flurzi Cinema, failure Try again only when resolved, cancelled Back to Get coins, and unavailable Try again when a refresh is possible. Reserve stable space when switching states. Use an icon and explicit text for status.
- Motion targets are Flurzi proposals. Start with native ripple on press, 120–180 ms color/border updates, 180–240 ms content fades, and 240–300 ms app-owned sheet transitions. Use one 250–400 ms verified success reveal with a stationary readable label and immediately usable actions. Honor system/app reduced motion with immediate state updates and no scaling, displacement or flashing. Keep pending and errors visually calm.

#### Payment and refund boundaries

Review the chosen item in Flurzi, then launch native Google Play using current `ProductDetails`, the applicable offer, and its formatted local price. PDF pack examples are GBP design fixtures. Live availability, prices and currency come from the approved Play storefront, and no guessed conversion is used. Play owns the payment sheet, account authentication and payment methods. Disable unavailable products and use the digital-goods Play flow by default. Preserve selected pack and return destination across rotation, Back and process recreation.

Pending status remains visible until authoritative reconciliation. Cancellation returns without changing the balance. A verified purchase and ledger entry drive the receipt, paid/bonus breakdown and balance. Resume reconciles unprocessed purchases with the account ledger, including consumed items. Distinguish purchase made, transaction being checked, retryable failure and provider unavailable. Restore purchases reconciles verified entitlements and never repeats a grant.

Group Activity by event type, with sign, date, source, and expandable verified expiry/receipt details. Balance breakdown separates purchased, bonus, ad rewards, streak and Premium. Refund review identifies eligible unused paid principal, ineligible lots, estimate and possible bonus adjustment. Pending holds the provider case/reference and never reports a completed refund. Confirmed shows actual verified amount and currency. Failure includes eligible-credit release and next action when known. Flurzi policy preserves paid principal from expiry, while actual refund eligibility and partial-refund capabilities depend on Play and approved workflows.

#### Reward surfaces

Use the reference's 15-step progress and seven-day grid. Max is 15 verified opt-in rewards for 30 standard minutes per account/day; show accurate minutes and availability. Opt-in is explicit. The ad SDK owns video, ad disclosure and dismiss UI. Skips, interruption, no-fill and ordinary playback ads do not grant rewards. Show verifying until server confirmation. Only then update progress, show +2 minutes, and offer Watch another ad when eligible. At cap, primary is Find something to watch. Claimable/claimed streak state and rewards are backend-driven. Treat the proposed reward ladder, expiry and reset boundary as configuration. Guard direct routes and UI for Junior.

#### Research and acceptance

Google's published Android billing purchase and success visuals were inspected. They show clearly differentiated provider UI above a dimmed app. Adopt that handoff and preserve the real system surface. Duolingo's published streak animation frames were inspected. Reuse the concept of a legible milestone followed by a brief optional celebration, using original Flurzi visuals. Timings above are proposed. [Play Billing guide](https://developer.android.com/google/play/billing/integrate) · [Duolingo streak design](https://blog.duolingo.com/streak-milestone-design-animation/) · [Duolingo habit example](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)

Test 390 × 844, small/large windows, gesture and three-button navigation, rotation, 200% font scale, TalkBack state/status announcements, Switch Access and reduced motion. Exercise Play license approval, delay, cancellation, decline, unavailable product, duplicate callback, wrong account, restart and refund reconciliation. Test ad no-fill/skip/duplicate/verification, 15th/16th requests and one streak claim per eligible day. Use polite status announcements and meaningful sheet pane titles. [Billing tests](https://developer.android.com/google/play/billing/test) · [Play payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) · [Play refund rules](https://support.google.com/googleplay/answer/2479637?hl=en) · [AdMob rewarded ads](https://developers.google.com/admob/android/rewarded) · [AdMob verification](https://developers.google.com/admob/android/ssv) · [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics) · [Compose touch targets](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)

## 7. Premium, subscription, and account

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Implement native Android Premium and account settings in the Flurzi Cinema Android project with Kotlin, Jetpack Compose Material 3 and the existing navigation and service contracts. Use the **Flurzi Cinema Android UI & Developer Handover**, PDF pp. 2–3, 57–62, 71–78, 83, 88–99, 105, 112–113, 118–119 and 121–126. Treat sample balances, dates, account details and selected tier as fixtures. Use independent debug previews until service contracts and Play Console configuration are available.

#### Premium comparison and purchase

- Recreate p. 71 as full-width stacked radio cards on a 390 × 844dp handset with 20dp margins, an app bar with native Up, expiry copy, one gold “Continue with [tier]” button, and accessible Restore purchases, Terms and Privacy actions. Use the three approved UK reference tiers. **Cinema Premium** £10.99/month, 4,000 coins, 40 ad-free hours, Full HD, 1 simultaneous stream. **Cinema Premium+** £20.99/month, 10,000 coins, 100 hours, Full HD, 2 streams. **Cinema Elite** £35.99/month, 20,000 coins, 200 hours, up to 4K, 4 streams. Quality depends on the title, rights and device. Included coins refresh by billing cycle, expire at cycle end, and have zero flexible ad-free uplift. Show finite allowances. Use radio semantics and a visible selected state. Tier selection changes the CTA and opens review on an explicit tap. Omit popularity claims, invented trials or discounts. Netflix’s public plan table supports aligning quality and simultaneous streams by tier. Spotify’s public UK page supports placing amount and recurrence beside the CTA. [Netflix](https://help.netflix.com/en/node/24926) · [Spotify](https://www.spotify.com/uk/premium/)
- Build review p. 72 with localized current ProductDetails price, renewal, allowance, quality, stream count, expiry, terms and privacy before “Subscribe securely”. Treat coincident UK reference prices as a release check against Play Console. Missing or mismatched product/offer, purchase eligibility or storefront terms must block purchase. Launch the actual Google Play Billing flow once from foreground with an obfuscated account identifier. On resume or reconnect query owned purchases, verify product, purchase state and Flurzi ownership on the backend, and allocate each verified cycle once. Acknowledge new eligible purchased subscriptions after verified grant within Play’s deadline. Pending, cancelled, unavailable, refunded and revoked each get truthful states. Show p. 73 activation only from verified entitlement. Continue returns to the intended eligible title or Home. [Integration](https://developer.android.com/google/play/billing/integrate) · [Verification](https://developer.android.com/google/play/billing/security) · [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)

#### Subscription lifecycle

- Render the server-supplied plan, monthly coins remaining, actual renewal or access-end date and billing origin on pp. 74–75. Offer Google Play management for Play-origin plans and approved management for other origins. In p. 76’s change sheet distinguish the current tier, require deliberate selection, and show provider-backed localized price, actual effective date and any credit/charge before approval. Use the approved subscription replacement mode. Let Google Play show authoritative terms in its confirmation when supported. Gate completion when a required term cannot be presented. In p. 77 explain renewal and access through the verified period end, then open provider cancellation management. Reconcile on return. Mark nonrenewing only after provider verification. Separate payment grace, account hold, pending, paused, expired and revoked. Grant existing grace access only if verified and eligible. Refresh from provider on notification and resume. Restore p. 78 reconciles eligible purchases and ledger with the signed-in Flurzi account. Consumed packs recover from the existing ledger. Give neutral empty, pending, wrong-account and failure states. [Subscriptions](https://developer.android.com/google/play/billing/subscriptions) · [Provider states](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2)

#### Settings and responsive design

- Build Settings and Profile & account p. 83/88–91 with actual account and build information, account edit and verification, provider-aware password management and entry points for consent/deletion, TV pairing and support. Preserve scroll and drafts. Reauthenticate for sensitive changes. Sign-out confirmation p. 105 clears the local session and releases playback leases while retaining server progress. For TV linking pp. 94–97, keep manual code entry available, request camera only on Scan, and present the verified TV identity before an adult approves or declines. Use the server-issued one-time expiring challenge, display “TV linked” only on confirmed linkage, and offer a new code on expiry. For p. 98 identify the current device, signed-in sessions and verified active streams separately. Confirm revocation and refresh from the service. Enable “Sign out other devices” only with a supported server action. For p. 99 persist audio, subtitles, default captions, quality and Spotlight mute by profile, with device-local cellular preference. Autoplay defaults off and requires valid allowance and any applicable viewing confirmation. Keep changes editable until successful save and show inline retry on failure. Guard adult actions and deep links for Junior.
- Use Inter, background #0B0D12, panels #151820, controls #1B1E27, outline #373A44, gold #D4A64E, champagne #F5D78E and readable status labels. Use filled pill primary, dark outlined secondary, Material ripple, 48dp targets and 28dp-top-radius sheets. Give selected borders and confirmed-status transitions restrained 120–200ms feedback as a design recommendation. Respect system animation scale and announce state changes with TalkBack. Continuously adapt to live window metrics. At p. 118’s 1100 × 700dp use adaptive navigation rail and three equal cards with 16dp gaps and one review CTA. Stack when width or font scale needs it. Read separating hinge bounds on foldables and place complete controls clear of the hinge. Preserve selection, scroll and pending purchase state across resize, fold and process recreation. [Adaptive Compose](https://developer.android.com/develop/ui/compose/build-adaptive-apps) · [Fold-aware layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/foldables/make-your-app-fold-aware) · [Accessibility](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)

Verify screenshots at compact/tablet and folded/unfolded sizes, large fonts, TalkBack, gesture/three-button Back and animation scaling. Use license testers and Play Billing Lab for localization, pending, process death, offline return, repeated events, wrong-account restore, grace/hold, replacement, nonrenewal and expiry. Verify no duplicate grants, no negative balance and active devices independent from stream caps. Report screenshots, tested cases, and integration dependencies separately. [Play testing](https://developer.android.com/google/play/billing/test)

## 8. Junior, privacy, notifications, and support

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Build these Flurzi Cinema Android screens from the supplied Android UI & Developer Handover. Use Kotlin, Jetpack Compose Material 3 and the existing shared Android navigation. Let Android render system-owned surfaces. PDF page numbers below are physical pages.

#### Geometry and interaction

- Match pp. 2–3 and 83–109. Use the 390 × 844 dp handset reference, 20 dp content margins, dark #0B0D12 background, #151820 cards, #1B1E27 elevated panels, #D4A64E gold and Inter. Reserve Playfair for cinematic display. Preserve the approved emblem. Use stacked cards and bottom navigation on compact windows, with a rail or settings list/detail in suitable larger windows. Respect cutouts, hinge, system bars and IME insets. Use actual window dimensions and retain safe navigation state through rotation.
- Use 48 dp touch targets, TalkBack labels, control state and position, visible focus and accessible announcements for errors and confirmed changes. Support font enlargement, Switch Access and Android Back. Back dismisses the keyboard, then the sheet, then the current route. Proposed motion budgets are 120–180 ms touch feedback and 200–240 ms for a sheet or route transition. Use a single short opacity transition for Junior’s artwork, and stable skeleton geometry while loading. Use instant or opacity-only transitions when system animations are disabled or reduced. Keep forms, lockouts and destructive confirmations free of looping or celebratory motion. Let Android render and animate permission and identity dialogs. [Android accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps) · [Adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation)

#### Junior and guardian controls

- Follow pp. 83–87. Adult Profile routes to the eligible Junior profile. Junior uses the family hero, approved poster rows and four destinations called Home, Discover, My Cinema and Profile. Limit the restricted profile menu to My Cinema, child-safe Help and guardian exit. Serve age- and territory-approved metadata, imagery and licensed playback from the shared backend. If ineligible, use p. 85’s “Ask a parent or guardian” with “Find another story” and “Back”. When the approved feed is unavailable, show an honest empty or retry state.
- Verify the adult PIN server-side before entering parental settings or exiting Junior as required. Clear PIN input after each attempt, show accessible errors and respect server rate limits. Implement local ratings mapping for the example age chips 3+, 7+, 10+, 12+, plus the exit PIN and autoplay controls. Render purchase access as locked. Block commerce, ads, rewards and ad tracking for Junior at navigation, service and SDK boundaries, including direct links. Scope every request to the current account and profile. Save via the authorized profile policy service, wait for confirmation and revalidate active playback. [Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) · [Verified Android App Links](https://developer.android.com/training/app-links)

#### Privacy and sensitive account actions

- Follow pp. 89, 92–93, 100 and 105. Give adults separate recommendations, analytics, permitted advertising and marketing preferences. Reflect approved defaults, locale, current server values and revocation. Leave optional opt-ins off where required and keep essential account messages separate. Persist policy version and consent timestamp server-side. Where Google ads apply, refresh UMP consent information at launch and expose privacy options when required. Link the approved Privacy Policy and authenticated data requests.
- Make Delete account easy to find. Explain eligible data loss, policy-backed retention and Google Play renewal separately. Offer subscription and refund links without conditioning deletion on their use. Require fresh reauthentication and the PDF’s typed confirmation. Use idempotent requests and show “Deletion request received” only after server acceptance. Publish a working external deletion path usable without the app and declare it in Play Console. On sign-out, put “Stay signed in” first. On confirmation, clear private local state, release playback, revoke the device session and return to Welcome. Use Android Keystore-backed token persistence. Clear credentials and PINs from drafts, logs and screen-restoration data. Keep saved account progress on the server. [Google Play deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) · [Google UMP](https://developers.google.com/admob/android/privacy)

#### Inbox, permissions and recovery

- Follow pp. 101–104 and 106–109. Use the notification cards and top-bar Mark all read action, settings switches with explanatory text, and the centred offline recovery state. Show account/profile-scoped events, unread semantics, server-backed Mark all read and authenticated deep links. Separate category preferences from device authorization. Ask Android 13+ for notification permission only after a push-related choice. Preserve inbox and viewing on denial. Use channels, discreet lock-screen text and a link to system settings. Recheck the actual authorization and channel state on return. Suppress Junior commerce and marketing pushes.
- Use actual Credential Manager for the implemented sign-in options. Keep manual email fallback. Request camera only after explicit QR selection if the scanner requires it. Keep manual TV entry available after denial and validate the one-time Flurzi challenge. Help uses the five PDF categories, maintained searchable articles and the configured support channel. Ask before collecting and sharing diagnostics. Preview permitted app/OS versions and non-sensitive error, codec and network state. Exclude tokens, private identifiers, media URLs and payment data. Distinguish offline from service failure, preserve retry context and label cached content stale. V1 excludes offline downloads and requires verified entitlement before paid playback. [Android notification permission](https://developer.android.com/develop/ui/compose/notifications/notification-permission) · [Channels](https://developer.android.com/develop/ui/compose/notifications/channels) · [Credential Manager](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation) · [Android permissions](https://developer.android.com/training/permissions/requesting) · [Permissionless Google Code Scanner](https://developers.google.com/ml-kit/vision/barcode-scanning/code-scanner)

#### Evidence for review

Capture pp. 84–87, 92–93 and 100–109 on compact and expanded Android. Test three-button and gesture navigation, reduced motion, large text, TalkBack, profile/deep-link isolation, PIN failure and lockout, consent revocation, duplicate deletion retry, permission denial, offline recovery, recreation and sign-out. Treat missing services as unavailable. Report visual and lifecycle results separately from device, backend, licensing and Play release approval. Use pp. 124 and 126 as the integration and QA checklist.

## 9. Visual QA and release reference

Apply these criteria to screens and interactions in the current batch. Record missing functionality or external dependencies without expanding the scope.

Review the implemented part of Flurzi Cinema Android against the supplied PDF. Use its page numbers, the attached screen map, and the matching feature prompt. Treat p. 126 as acceptance guidance. Use the current local Android project and report which emulator, device and services were actually available.

1. Build using the checked-in Gradle wrapper. Run the project's available debug build, lint and unit tests. Start an emulator if one is available and authorized. Capture each completed page at the closest reference dp size or record the actual measured size. Include loading, empty, unavailable, errors and high-value success states where applicable. Keep fixtures distinguishable from connected data.
2. Put each screenshot side by side with its PDF page. Compare the position and crop of artwork, font sizes and wrapping, negative space, primary versus secondary buttons, icon clarity, contrast, text hierarchy and system insets. Record expected visual differences for large font, OS-owned UI and different window sizes. Fix demonstrated gaps in the app and recapture.
3. Record video or frames before, during and after each animated interaction. Test interrupted gestures and reverse scroll. Check that natural scroll immediately changes position, repeated scroll does not reset rail state, tabs change only on interaction, and lists do not become unreadable while images load. Test reduced motion, TalkBack focus, switch input and reading order. Confirm system Back dismisses keyboard or a temporary sheet before leaving the screen.
4. Compare a narrow handset and 390 × 844dp, 844 × 390dp landscape, tablet, split screen and foldable book/tabletop. Include display cutouts, large font, gesture and three-button navigation. Check PDF pp. 110 and 116–120. Inspect actual window bounds and hinge position.
5. Benchmark cold startup, catalogue scrolling, and playback controls or rotation where implemented. Use Macrobenchmark on a physical Android device for representative performance where available. Capture frame timing and startup measures on the same device before and after motion changes. Report them with test conditions. Verify video resume, audio focus, network errors, unsupported media and background/rotation on approved test media only.
6. Before connected release, run provider-supported test flows for pending, cancellation, duplicate or restored purchase, subscription changes/grace/hold, refund, and reward verification. Test access denies, cross-profile and device isolation, Junior with deep links, timezone boundaries and app/process recovery. Run Play internal testing with license testers and record real-device evidence. Use Android PDF pp. 121–127 for integration and acceptance gates. Keep app-owned controls and Android/Google Play-managed surfaces distinct.
7. Return an implementation table by PDF page, local screenshot path, pass/fail result, remaining blocker, and exact build/test command. Clearly distinguish captured behaviour, code inspection and work blocked by the device, approved provider, real accounts or rights.
 
[Compose UI tests](https://developer.android.com/develop/ui/compose/testing) · [Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview) · [Rendering performance](https://developer.android.com/topic/performance/vitals/render) · [Play test purchases](https://developer.android.com/google/play/billing/test) · [Accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)

## 10. Research selections and original sources

Flurzi’s Android PDF supplies the screen design. Public product examples supply interaction ideas. Android and Google documentation inform native implementation. The timings below are proposed starting values and should be tested on a physical Android phone.

| Flurzi area | Reference and decision | What to put in the app |
| --- | --- | --- |
| Launch and Welcome, pp. 4–5 | Android’s SplashScreen guidance describes the real cold/warm-start surface. The Ascencia Awwwards listing describes a deliberate visual reveal. | Use Android SplashScreen and an original Flurzi fade into the matching background. Start around 160ms for exit and 180–220ms for an optional content reveal. Allow entry actions immediately and avoid artificial splash delay. |
| Profile and Junior, pp. 11–14 and 83–87 | Netflix public Help explains profile-scoped settings and PIN protection. Android Credential Manager handles sign-in handoff. | Use the PDF’s circular tiles, meaningful text and lock states. Keep the guardian gate server-enforced and resume the originally authorized action. Use immediate feedback for denial. |
| Home and catalogue, pp. 16–24 | The Awwwards *Dark* guide shows motion at a story beat. Compose lazy layout and inset guidance supply the native scrolling model. | At 390dp use the PDF’s 350 × 287dp hero and direct scrolling. Use gold Watch now with dark outlined More info. Save any 180–220ms crossfade for an explicit hero change. Keep rails and other content stable during flings and image loading. |
| Spotlight, p. 25 | Netflix documents autoplay preferences and YouTube describes its full-screen vertical Shorts feed. | Use a vertical pager with accessible next/previous, initially muted licensed previews, and an explicit play or pause action. Keep title, Save and Watch now legible and fixed within each item. Keep native drag progress and use a still image when that is the right reduced-motion or data state. |
| Search, pp. 21–24 | Android uses real IME behaviour and Compose BottomSheet supports hiding the sheet. | Keep the search action on the keyboard. Show a reversible filter draft with Reset and Apply above insets. Use native sheet motion, or around 240ms for a custom app-owned transition. |
| Details and player, pp. 26–48 | Netflix public Help documents audio and subtitle choice. Media3 provides tracks and one playback session. YouTube describes eligibility for Android PiP. | Keep play and captions recognizable with Material Symbols. Use actual tracks and native selectors. Fade controls in around 160–200ms. Keep paused, focused and scrubbing controls visible. Preserve the same session across rotation. |
| My Cinema, pp. 49–53 | Netflix public Help documents My List behaviour. | Use clear saved state, an accessible announcement, and a short 120–160ms check or colour transition. Keep four distinct views and a clear empty-state action. |
| Checkout and pending, pp. 54–62 and 71–78 | Google’s own Play Billing examples show native UI separate from the merchant review. Baymard’s checkout research and NN/g status visibility help with confirmation hierarchy. | Put local price and purchase/renewal terms beside the action. Use a one-action review, invoke system Play, then show durable pending, success or failure. Show only verified results. A settlement state should be clear even with transitions disabled. |
| Rewards and streaks, pp. 63–70 | Duolingo’s published design example shows one milestone celebration after the result. Google AdMob documents verification and the provider flow. | Use a persistent result label and one short original gold check or progress fill, around 300–450ms after verification. Skip loops and mascot reuse. Provide a static result without motion. |
| Tablet and foldables, pp. 116–120 | Android window size classes, adaptive rail, and list-detail scaffolds provide layout and posture behaviour. | Use a rail when space permits, protect the fold hinge, and preserve active pane selection and video session. Move layout at window breaks without animating the video surface. |
| Accessibility and performance, pp. 2–3 and 126 | Compose accessibility defaults, WCAG animation guidance, and Macrobenchmark. | Use 48dp targets, TalkBack state, native Back and IME, reduced motion, and screenshot and frame-timing comparison. |

### Where the references are

- **Android system implementation.** Splash, adaptive navigation, touch targets and animation API. [SplashScreen](https://developer.android.com/develop/ui/views/launch/splash-screen) · [Adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation) · [Accessibility](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) · [Compose animation](https://developer.android.com/develop/ui/compose/animation/introduction)
- **Product behaviour.** Profiles and PIN, preview preference, watchlist, player tracks, Shorts, and streaks. [Netflix profiles](https://help.netflix.com/en/node/10421) · [Netflix PIN](https://help.netflix.com/en/node/114277) · [Netflix previews](https://help.netflix.com/en/node/2102) · [Netflix My List](https://help.netflix.com/en/node/10523) · [Netflix tracks](https://help.netflix.com/en/node/372) · [YouTube Shorts](https://support.google.com/youtube/answer/10059070?hl=en) · [Duolingo design](https://blog.duolingo.com/streak-milestone-design-animation/)
- **Visual inspiration and usability.** Awwwards examples are conceptual references for curated reveals. Mobbin and Page Flows public catalogues are extra discovery sources for specific flow examples. Publicly accessible product Help pages supply the documented behaviour above. [Dark Guide](https://www.awwwards.com/sites/dark-official-netflix-guide) · [Ascencia](https://www.awwwards.com/sites/ascencia-a-vision-in-motion) · [Mobbin](https://mobbin.com/) · [Page Flows](https://pageflows.com/) · [Baymard](https://baymard.com/research/checkout-usability) · [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Icons and animation assets.** Prefer Material Symbols for icons and Compose for everyday transitions. Material Symbols are Apache 2.0 per Google’s guide. Use LottieFiles only for a specific animation after checking its asset license. Rive is for a legitimately interactive custom animation. No third-party animation binary is selected for the initial build. [Material Symbols](https://developers.google.com/fonts/docs/material_symbols) · [LottieFiles license](https://lottiefiles.com/page/license) · [Rive runtime](https://rive.app/docs/runtimes/android)
- **Measurement.** Check first render, first useful content, and frame timing where tools and a physical device are available. [Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview) · [Slow rendering](https://developer.android.com/topic/performance/vitals/render) · [WCAG motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

## 11. All 117 illustrated PDF screens

This index maps every illustrated PDF screen to a Codex prompt and its central implementation decision. Page numbers refer to the PDF. Use the original artwork and geometry on the referenced page. The second prompt for a platform handoff can be consulted as needed.

| PDF page | Screen | Prompt | Implementation decision |
| --- | --- | --- | --- |
| 4 | 01 · Launch / splash | 01 Entry | Show the original emblem on the system splash. Reveal content when ready and offer retry if bootstrap fails. |
| 5 | 02 · Welcome | 01 Entry | Use one full-height artwork crop with a legibility scrim, gold Get started, dark Sign in, and guest policy links. |
| 6 | 03 · Create account | 01 Entry | Stack name, email and password with native autofill. Keep the submit action reachable above the keyboard. |
| 7 | 04 · Sign in | 01 Entry | Keep Sign in dominant, show recovery, and expose Google only when the verified provider flow is connected. |
| 8 | 05 · Sign-in error | 01 Entry | Use the same form with an immediately announced inline error, retaining the email and allowing correction. |
| 9 | 06 · Verify email | 01 Entry | Use a single semantic verification input, paste/autofill, and server-controlled resend timing. |
| 10 | 07 · Forgot password | 01 Entry | Show generic recovery confirmation that does not reveal whether the address exists. |
| 11 | 08 · Profile selection | 01 Entry | Use circular account-scoped profile tiles and an Add tile. Announce the profile name and Junior or lock state. |
| 12 | 09 · Manage profiles | 01 Entry | Separate edit mode from switching, protect the account owner, and confirm removal. |
| 13 | 10 · Create profile | 01 Entry | Show an avatar and profile fields, with provider-backed age choices and guardian gating where required. |
| 14 | 11 · Guardian PIN gate | 01 Entry | Keep the PIN masked and narrowly scoped to the requested guardian action. Return safely on cancel or denial. |
| 15 | 12 · Onboarding preferences | 01 Entry | Use a two-column artwork genre grid with gold selection, visible checks, Continue and Skip. |
| 16 | 13 · Home · ad-supported | 02 Discovery | At 390dp, place hero at x20 y124 in a 350×287dp reference box. Lead with Watch now and show the next shelf below the eligible ad. |
| 17 | 14 · Home · Premium | 02 Discovery | Remove ordinary advertising and reclaim its space for Premium while retaining the base hierarchy. |
| 18 | 15 · Home · loading | 02 Discovery | Use layout-matched skeletons, restore the content when ready, and reveal Retry if the request fails. |
| 19 | 16 · Home · scrolled catalogue | 02 Discovery | Use readable three-across poster rails at the reference size and keep vertical scroll native. |
| 20 | 17 · Discover | 02 Discovery | Present search access, genre chips and browsable rails without shifting nearby content on selection. |
| 21 | 18 · Search · native keyboard | 02 Discovery | Use Android’s real keyboard with a search action, recent terms and clear button. |
| 22 | 19 · Search results | 02 Discovery | Reflect the query and filters, show results with stable poster sizes, and preserve them through Back. |
| 23 | 20 · Search empty | 02 Discovery | Tell the viewer no results were found and give them a clear next action to change the search. |
| 24 | 21 · Search filters | 02 Discovery | Use a scrollable filter sheet with selected states, a safe-area footer, and explicit Reset and Apply actions. |
| 25 | 22 · Spotlight · short previews | 02 Discovery | Use licensed portrait previews with an explicit play control, accessible next and previous actions, and original Flurzi overlays. |
| 26 | 23 · Film details | 03 Playback | Use full-width artwork and a bottom scrim. Put one Watch now action ahead of saving and an authorized trailer. |
| 27 | 24 · Series / season episodes | 03 Playback | Add a season selector and episode list. Back returns to the previously selected season and list location. |
| 28 | 25 · Episode details / resume | 03 Playback | Show verified resume position. Separate Resume from Start over and request the matching quote. |
| 29 | 26 · Viewing options | 03 Playback | Explain eligible Standard, Flexible or Premium routes in a bottom sheet with available and unavailable states. |
| 30 | 27 · Insufficient coins | 03 Playback | Explain the shortage and show eligible recovery actions, carrying the title through return navigation. |
| 31 | 28 · Premium allowance exhausted | 03 Playback | Separate exhausted allowance from subscription status and offer only verified alternatives. |
| 32 | 29 · Confirm standard viewing | 03 Playback | Show the validated standard-viewing reservation and limits before explicit Start watching. |
| 33 | 30 · Confirm flexible ad-free viewing | 03 Playback | State the eligible flexible rule and maximum reservation before the viewer confirms. |
| 34 | 31 · Portrait playback / inline controls | 03 Playback | Keep portrait video at its aspect ratio, with seek and playback controls reachable below it. |
| 35 | 32 · Landscape player · immersive | 03 Playback | Fill the available immersive landscape area with video and allow a tap to reveal controls. |
| 36 | 33 · Landscape player · controls | 03 Playback | Place landscape Back and title, seek controls and track controls within cutout-safe boundaries. |
| 37 | 34 · Landscape player · paused | 03 Playback | Keep play controls visible while paused. Resume via explicit interaction or allowed player policy. |
| 38 | 35 · Player · audio selection | 03 Playback | Show only available audio tracks. Highlight the active track and retain playback position. |
| 39 | 36 · Player · subtitles selection | 03 Playback | Show available subtitles plus Off. Keep native text rendering preferences where compatible. |
| 40 | 37 · Player · quality selection | 03 Playback | Show effective supported quality options and Auto when available. Reflect capability and entitlement. |
| 41 | 38 · Player · speed selection | 03 Playback | Show supported playback speeds with a clear selected option and preserve seek position. |
| 42 | 39 · Ordinary playback advertisement | 03 Playback | Let the provider run the applicable ad break. Preserve the viewing session and keep debit rules separate. |
| 43 | 40 · Playback interrupted | 03 Playback | Describe the interruption, expose bounded Retry and preserve progress where recovery is valid. |
| 44 | 41 · Stream limit reached | 03 Playback | Explain the verified stream limit without starting a second session or granting access. |
| 45 | 42 · Exit playback | 03 Playback | Confirm exit, relinquish applicable session resources, and save authorized viewing progress. |
| 46 | 43 · Completed film / return | 03 Playback | Show legitimate completion, then offer the next eligible episode or return to title details. |
| 47 | 44 · Picture in Picture · reference | 03 Playback | Use Android picture-in-picture where authorized and supported, preserving one playback session. |
| 48 | 45 · Cast · route picker | 03 Playback | Use the supported system Cast route picker, reflecting connection status and rights. |
| 49 | 46 · My Cinema · watchlist | 02 Discovery | Show saved titles with a clear remove state and profile-scoped list persistence. |
| 50 | 47 · My Cinema · continue watching | 02 Discovery | Show real viewing progress and remaining time, with authorized resume per title. |
| 51 | 48 · My Cinema · favourites | 02 Discovery | Show favourites separately from watchlist where supported by the catalogue contract. |
| 52 | 49 · My Cinema · history | 02 Discovery | Show history for the active profile, with explicit empty or unavailable states. |
| 53 | 50 · Empty watchlist | 02 Discovery | Use a calm empty state and a short action back to discovery. |
| 54 | 51 · My Coins · wallet | 04 Coins | Separate available balance, monthly allowance and rewards. Lead with Get coins. |
| 55 | 52 · Get coins · pack store | 04 Coins | Show localized approved packs with base and bonus distinct. Visually emphasize the selected pack. |
| 56 | 53 · Coin purchase review | 04 Coins | Review the selected pack, price and policy before any native purchase handoff. |
| 57 | 54 · Google Play purchase · system handoff | 04 Coins | Launch the system Google Play purchase surface. Let Play own its appearance and lifecycle. |
| 58 | 55 · Purchase pending | 04 Coins | Display a settled pending state until verification resolves. Provide safe exit without another purchase. |
| 59 | 56 · Coin purchase complete | 04 Coins | Confirm only provider-verified credit. Present the balance and receipt details supplied by the service. |
| 60 | 57 · Payment failure | 04 Coins | Explain failure and make Retry conditional on the latest purchase state. |
| 61 | 58 · Purchase cancelled | 04 Coins | Return to the store after cancellation, with no implied charge or balance movement. |
| 62 | 59 · Purchase unavailable | 04 Coins | Show purchase unavailable and offer safe navigation while pricing or service eligibility is unresolved. |
| 63 | 60 · Watch & Earn · daily ads | 04 Coins | Show verified daily progress and an opt-in ad action with clear conditions. |
| 64 | 61 · Rewarded ads · no-fill/unavailable | 04 Coins | Show no-fill or unavailable and retain the last verified progress. |
| 65 | 62 · Rewarded ad · active | 04 Coins | Allow the ad provider to own the active ad surface. Return safely when it closes. |
| 66 | 63 · Reward pending verification | 04 Coins | Show verification pending and leave rewards unchanged until verified. |
| 67 | 64 · Reward verified | 04 Coins | Show the verified reward result with one brief, optional, accessible visual response. |
| 68 | 65 · Daily ad cap reached | 04 Coins | Show daily limit reached and the provider-supplied reset information if available. |
| 69 | 66 · Daily streak · claim | 04 Coins | Show daily streak progress and a clear Claim action when eligible. |
| 70 | 67 · Daily streak · claimed | 04 Coins | Show the verified claimed state persistently. Any celebration plays once for that claim. |
| 71 | 68 · Go Premium · all three plans | 05 Premium | Show three comparable Premium tiers with localized price, allowance, quality and stream limits. |
| 72 | 69 · Premium purchase review | 05 Premium | Review selected plan and recurrence before invoking Play billing. |
| 73 | 70 · Premium activation confirmed | 05 Premium | Reflect provider-confirmed activation and the actual entitlement. |
| 74 | 71 · Manage subscription | 05 Premium | Show the current plan, renewal and allowance data with appropriate plan management actions. |
| 75 | 72 · Subscription cancellation confirmed | 05 Premium | Confirm cancellation through verified provider status and show effective eligibility. |
| 76 | 73 · Change subscription plan | 05 Premium | Compare the replacement plan and show timing and terms supported by the provider. |
| 77 | 74 · Cancel subscription · confirmation | 05 Premium | Ask for explicit confirmation before opening the supported cancellation path. |
| 78 | 75 · Restore purchases · success | 05 Premium | Refresh real entitlements and show restore success only when the applicable records are verified. |
| 79 | 76 · Coin activity / ledger | 04 Coins | Group real coin activity by time and event type with distinct purchase, debit and promotion labels. |
| 80 | 77 · Coin balance breakdown | 04 Coins | Show paid, promotional and entitlement sources separately, including applicable expiry. |
| 81 | 78 · Refund unused purchased coins | 04 Coins | Quote eligible unused purchased principal and display the verified refund route. |
| 82 | 79 · Refund request status | 04 Coins | Show submitted or unresolved refund status and retain the provider reference. |
| 83 | 80 · Profile · account hub | 05 Premium | Make Profile the viewer entry point for account, coins, subscriptions, settings and assistance. |
| 84 | 81 · Cinema Junior · child home | 06 Care | Use an approved child catalogue. Keep purchase, promotional ads and adult profile access server-guarded. |
| 85 | 82 · Junior · viewing unavailable | 06 Care | Explain content unavailability neutrally and return to a permitted Junior route. |
| 86 | 83 · Cinema Junior · profile | 06 Care | Show child-safe profile controls and open the protected guardian flow where needed. |
| 87 | 84 · Parental controls | 06 Care | Present parental policy and maturity choices only inside an authorized adult context. |
| 88 | 85 · Settings | 05 Premium | Use clear settings groups, native navigation, and consistent disclosure rows. |
| 89 | 86 · Account information | 06 Care | Show account information with explicit visibility and edit entry points. |
| 90 | 87 · Edit account | 06 Care | Validate edits and retain pending state and server-confirmed results across navigation. |
| 91 | 88 · Change password | 06 Care | Use secure native password input and verified reauthentication where required. |
| 92 | 89 · Delete account · confirmation | 06 Care | Explain deletion effects and request explicit authorized confirmation. |
| 93 | 90 · Account deletion · request received | 06 Care | Show receipt of a verified deletion request, with relevant timing and support. |
| 94 | 91 · Link a TV · enter code | 05 Premium | Pair a TV using native camera handoff where applicable and visible manual code entry. |
| 95 | 92 · Link a TV · approve device | 05 Premium | Display the verified TV identity and require intentional approval on the trusted Android device. |
| 96 | 93 · Link a TV · success | 05 Premium | Confirm pairing only after trusted service acknowledgment and support safe return. |
| 97 | 94 · Link a TV · code expired | 05 Premium | Explain code expiry and offer a genuine restart or manual path. |
| 98 | 95 · Manage devices | 05 Premium | Show current and other verified devices, confirm revocation and refresh the state. |
| 99 | 96 · Playback preferences | 05 Premium | Use explicit playback preferences while showing actual track and quality capability in player. |
| 100 | 97 · Privacy and consent | 06 Care | Explain consent categories and keep privacy changes explicit and reversible where applicable. |
| 101 | 98 · Notifications | 06 Care | List actual notifications with read state, safe links and an empty state. |
| 102 | 99 · Notification preferences | 06 Care | Respect system permission and channel state. Separate application preferences. |
| 103 | 100 · Help and diagnostics | 06 Care | Provide clear Help and diagnostics with an explicit action before sharing diagnostic data. |
| 104 | 101 · Offline / service unavailable | 06 Care | Keep the viewer on a safe offline or service-unavailable state with meaningful Retry. |
| 105 | 102 · Sign-out confirmation | 06 Care | Use deliberate sign-out confirmation and remove session-sensitive local state on success. |
| 106 | 103 · Credential Manager · sign-in handoff | 01 Entry | Hand off to Android Credential Manager and handle cancellation and recovery in the app. |
| 107 | 104 · Notification permission · system prompt | 06 Care | Ask for Android notification permission in context and allow the app to continue on denial. |
| 108 | 105 · Camera permission · TV scan | 06 Care | Request camera permission only when the chosen scanning integration needs it. |
| 109 | 106 · Camera denied · manual fallback | 06 Care | Offer manual code entry and an optional Settings path after camera denial. |
| 110 | 107 · Handset · three-button navigation | 02 Discovery | Keep viewing and navigation usable above the 3-button system bar. |
| 111 | 108 · Cast · connected controller | 03 Playback | Show the supported Cast connected UI and retain a single authorized remote session. |
| 112 | 109 · Subscription · payment grace | 05 Premium | Represent subscription grace using verified payment recovery state and actual access. |
| 113 | 110 · Subscription · account hold | 05 Premium | Represent account hold and recovery without implying active Premium access. |
| 114 | 111 · Refund · provider confirmed | 04 Coins | Show the provider-confirmed refund and resulting ledger state. |
| 115 | 112 · Refund · unsuccessful | 04 Coins | Explain unsuccessful refund, preserve history and expose only verified support and retry paths. |
| 116 | 113 · Tablet · expanded Home | 02 Discovery | Use the adaptive rail and wide artwork composition without cropping important hero information. |
| 117 | 114 · Tablet · Discover list and detail | 02 Discovery | At expanded width, show Discover results and detail side by side and preserve the chosen title. |
| 118 | 115 · Tablet · Premium comparison | 05 Premium | Compare plans side by side with a readable action and stacked fallback. |
| 119 | 116 · Foldable · book-posture list/detail | 02 Discovery | Keep book-posture list and detail out of the hinge and preserve state while folding. |
| 120 | 117 · Foldable · tabletop cinema controls | 03 Playback | Place video above and controls below the tabletop hinge without creating a second player. |

PDF pp. 2–3 define the foundation. Pages 121–126 cover economy, Android billing, media, data exchange, commercial release and the acceptance checklist. Page 127 holds references. Pages 128–129 are the original screen index.

## 12. Source verification appendix

Checked 88 unique URLs across 22 hostnames on 2026-12-21 UTC. 82 returned readable public text in the check. Agents separately inspected selected first-party screenshots and individual PDF screens.

A readable index verifies the catalogue or topic offered and does not verify authenticated screens or videos. This log distinguishes public article text from returned shells or failed paths. See REFERENCE-DECISIONS.md and the individual prompts for the specific decisions supported by the public evidence.

| Source | Check | Returned page |
| --- | --- | --- |
| [Material 3 navigation bar](https://m3.material.io/components/navigation-bar/overview) | Page shell only | Navigation bar – Material Design 3 |
| [Material 3 buttons](https://m3.material.io/components/buttons/overview) | Page shell only | Buttons – Material Design 3 |
| [Material motion](https://m3.material.io/styles/motion/overview/how-it-works) | Page shell only | Motion – Material Design 3 |
| [Android adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation?hl=en) | Public page text readable | Build adaptive navigation / Adaptive Apps / Android Developers |
| [Android window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes?hl=en) | Public page text readable | Use window size classes / Jetpack Compose / Android Developers |
| [Compose adaptive list-detail](https://developer.android.com/develop/ui/compose/layouts/adaptive/list-detail?hl=en) | Public page text readable | Build a list-detail layout / Jetpack Compose / Android Developers |
| [Android Compose insets](https://developer.android.com/develop/ui/compose/system/insets?hl=en) | Public page text readable | About window insets / Jetpack Compose / Android Developers |
| [Compose accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults?hl=en) | Public page text readable | API defaults / Jetpack Compose / Android Developers |
| [Compose animation APIs](https://developer.android.com/develop/ui/compose/animation/introduction?hl=en) | Public page text readable | Animations in Compose / Jetpack Compose / Android Developers |
| [Compose image optimization](https://developer.android.com/develop/ui/compose/graphics/images/optimization?hl=en) | Public page text readable | Optimizing bitmap images / Jetpack Compose / Android Developers |
| [Android render performance](https://developer.android.com/topic/performance/issues/render?hl=en) | Public page text readable | Slow rendering / App quality / Android Developers |
| [Android Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview?hl=en) | Public page text readable | Write a Macrobenchmark / App quality / Android Developers |
| [Compose testing](https://developer.android.com/develop/ui/compose/testing?hl=en) | Public page text readable | Test your Compose layout / Jetpack Compose / Android Developers |
| [Android system splash](https://developer.android.com/develop/ui/views/launch/splash-screen?hl=en) | Public page text readable | Splash screens / Views / Android Developers |
| [Predictive Back in Compose](https://developer.android.com/develop/ui/compose/system/predictive-back?hl=en) | Public page text readable | About Predictive back / Jetpack Compose / Android Developers |
| [Material Symbols](https://developers.google.com/fonts/docs/material_symbols) | Public page text readable | Material Symbols guide / Google Fonts / Google for Developers Google Google |
| [Lucide icon library](https://lucide.dev/icons/) | Public page text readable | Icons – Lucide |
| [Phosphor icon project](https://phosphoricons.com/) | Page shell only | Phosphor Icons |
| [LottieFiles license](https://lottiefiles.com/page/license) | Public page text readable | Lottie Simple License - LottieFiles |
| [Lottie Android Compose](https://github.com/airbnb/lottie/blob/master/android-compose.md) | Public page text readable | lottie/android-compose.md at master · airbnb/lottie · GitHub |
| [Rive Android runtime](https://rive.app/docs/runtimes/android/android) | Public page text readable | Android - Rive |
| [Rive state machines](https://rive.app/docs/editor/state-machine/state-machine) | Public page text readable | State Machine Overview - Rive |
| [Mobbin public design library](https://mobbin.com/) | Public index readable | Mobbin — UI & UX design inspiration for mobile & web apps Mobbin Mobbin |
| [Page Flows video references](https://pageflows.com/) | Public index readable | UI/UX Design Inspiration & User Flows from Top Apps — Page Flows |
| [Refero public design index](https://refero.design/) | Page shell only | Refero — UI/UX Design Inspiration for Your Next Project |
| [Nicelydone public directory](https://nicelydone.club/) | Public index readable | Nicelydone — Web apps design inspiration (UX & UI) |
| [Awwwards animation collection](https://www.awwwards.com/websites/animation/) | Public index readable | Best Animation Websites / Web Design Inspiration |
| [Land-book public index](https://land-book.com/) | Public index readable | Landbook - website design inspiration gallery |
| [IBM Carbon motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) | Public page text readable | Motion / Carbon Design System IBM logo |
| [Duolingo Streak](https://blog.duolingo.com/duolingo-streak/) | HTTP 404 | Duolingo Blog |
| [Netflix profiles](https://help.netflix.com/en/node/10421) | Public page text readable | How to create, edit, or delete profiles / Netflix Help Center |
| [WCAG animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) | Public page text readable | Understanding Success Criterion 2.3.3: Animation from Interactions / WAI / W3C W3C homepage Web Accessibility Initiative (WAI) homepage |
| [Baymard checkout research](https://baymard.com/research/checkout-usability) | Public page text readable | Cart & Checkout UX Research – Baymard Institute chevron-down chevron-down chevron-down chevron-down search play-filled arrow-right contact-filled contact-filled email contact-filled contact-filled email social-instagram social-twitter social-linkedin chevron-down |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Public page text readable | 10 Usability Heuristics for User Interface Design - NN/G Nielsen Norman Group Nielsen Norman Group |
| [Startup](https://developer.android.com/topic/performance/issues/launch-time) | Public page text readable | App startup time / App quality / Android Developers |
| [Compose animations](https://developer.android.com/develop/ui/compose/animation/quick-guide) | Public page text readable | Quick guide to Animations in Compose / Jetpack Compose / Android Developers |
| [Predictive Back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture) | Public page text readable | Add support for the predictive back gesture / App architecture / Android Developers |
| [Credential Manager](https://developer.android.com/identity/credential-manager) | Public page text readable | About Credential Manager / Identity / Android Developers |
| [Verified Android App Links](https://developer.android.com/training/app-links) | Public page text readable | About deep links / App architecture / Android Developers |
| [Netflix PIN](https://help.netflix.com/en/node/114277) | Public page text readable | How to add, edit, or remove a profile PIN / Netflix Help Center |
| [Ascencia](https://www.awwwards.com/sites/ascencia-a-vision-in-motion) | Public page text readable | Ascencia - A Vision in Motion - Awwwards Nominee |
| [State saving](https://developer.android.com/develop/ui/compose/state-saving) | Public page text readable | Save UI state in Compose / Jetpack Compose / Android Developers |
| [Lazy layouts](https://developer.android.com/develop/ui/compose/lists) | Public page text readable | Lazy lists and lazy grids / Jetpack Compose / Android Developers |
| [Compose animation](https://developer.android.com/develop/ui/compose/animation/customize) | Public page text readable | Customize animations / Jetpack Compose / Android Developers |
| [Dark guide](https://www.awwwards.com/sites/dark-official-netflix-guide) | Public page text readable | Dark: Official Netflix Guide - Awwwards SOTD |
| [Netflix preview controls](https://help.netflix.com/en/node/2102) | Public page text readable | How to turn preview autoplay on or off / Netflix Help Center |
| [Netflix My List](https://help.netflix.com/en/node/10523) | Public page text readable | How to use 'My List' / Netflix Help Center |
| [YouTube Shorts](https://support.google.com/youtube/answer/10059070?hl=en) | Public page text readable | Get started creating YouTube Shorts - YouTube Help |
| [Compose bottom sheets](https://developer.android.com/develop/ui/compose/components/bottom-sheets) | Public page text readable | Bottom sheets / Jetpack Compose / Android Developers |
| [Compose pager](https://developer.android.com/develop/ui/compose/layouts/pager) | Public page text readable | Pager in Compose / Jetpack Compose / Android Developers |
| [Android Sharesheet](https://developer.android.com/develop/ui/compose/sharing/send) | Public page text readable | Send data to other apps / Jetpack Compose / Android Developers |
| [Media3 UI](https://developer.android.com/media/media3/ui/overview) | Public page text readable | Media3 UI modules / Android media / Android Developers |
| [MediaSession](https://developer.android.com/media/media3/session/control-playback) | Public page text readable | Control and advertise playback using a MediaSession / Android media / Android Developers |
| [Track selection](https://developer.android.com/media/media3/exoplayer/track-selection) | Public page text readable | Track selection / Android media / Android Developers |
| [PiP](https://developer.android.com/develop/ui/views/picture-in-picture) | Public page text readable | Use picture-in-picture (PiP) / Views / Android Developers |
| [Google Cast](https://developers.google.com/cast/docs/android_sender/integrate) | Public page text readable | Integrate Cast Into Your Android App / Google for Developers Google Google |
| [Media3 DRM](https://developer.android.com/media/media3/exoplayer/drm) | Public page text readable | Digital rights management / Android media / Android Developers |
| [List-detail](https://developer.android.com/develop/adaptive-apps/guides/list-detail) | Public page text readable | Build a list-detail layout / Adaptive Apps / Android Developers |
| [Foldables](https://developer.android.com/develop/adaptive-apps/guides/foldables/learn-about-foldables) | Public page text readable | Learn about foldables / Adaptive Apps / Android Developers |
| [JankStats](https://developer.android.com/topic/performance/jankstats) | Public page text readable | JankStats Library / App quality / Android Developers |
| [Netflix](https://help.netflix.com/en/node/372) | Public page text readable | How to use subtitles, captions, or choose audio language / Netflix Help Center |
| [YouTube](https://support.google.com/youtube/answer/7552722?hl=en) | Public page text readable | Using picture-in-picture on your mobile device - Android phone & tablet - YouTube Help |
| [Integration](https://developer.android.com/google/play/billing/integrate) | Public page text readable | Integrate the Google Play Billing Library into your app / Android Developers |
| [Duolingo streak design](https://blog.duolingo.com/streak-milestone-design-animation/) | Public page text readable | Animating the Duolingo Streak - Duolingo Blog |
| [Duolingo habit example](https://blog.duolingo.com/how-duolingo-streak-builds-habit/) | Public page text readable | The Duolingo Streak Uses Habit Research to Keep You Motivated |
| [Play test purchases](https://developer.android.com/google/play/billing/test) | Public page text readable | Test your Google Play Billing Library integration / Android Developers |
| [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | Public page text readable | Payments - Play Console Help |
| [Play refund rules](https://support.google.com/googleplay/answer/2479637?hl=en) | Public page text readable | Learn about Google Play refund policies - Google Play Help |
| [AdMob rewarded ads](https://developers.google.com/admob/android/rewarded) | Public page text readable | Rewarded ads / Android / Google for Developers Google Google |
| [AdMob verification](https://developers.google.com/admob/android/ssv) | Public page text readable | Validate server-side verification (SSV) callbacks / Android / Google for Developers Google Google |
| [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics) | Public page text readable | Semantics / Jetpack Compose / Android Developers |
| [Netflix](https://help.netflix.com/en/node/24926) | Public page text readable | Plans and Pricing / Netflix Help Center |
| [Spotify](https://www.spotify.com/uk/premium/) | Public page text readable | Spotify Premium (United Kingdom) - Try 3 months for £0 Spotify Spotify Spotify Spotify Spotify |
| [Verification](https://developer.android.com/google/play/billing/security) | Public page text readable | Fight fraud and abuse / Play Billing / Android Developers |
| [Subscriptions](https://developer.android.com/google/play/billing/subscriptions) | Public page text readable | About subscriptions / Play Billing / Android Developers |
| [Provider states](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2) | Public page text readable | REST Resource: purchases.subscriptionsv2 / Google Play Developer API / Google for Developers Google Google |
| [Adaptive Compose](https://developer.android.com/develop/ui/compose/build-adaptive-apps) | Public page text readable | Build adaptive apps / Jetpack Compose / Android Developers |
| [Fold-aware layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/foldables/make-your-app-fold-aware) | Public page text readable | Make your app fold aware / Jetpack Compose / Android Developers |
| [Android accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps) | Public page text readable | Make apps more accessible / App quality / Android Developers |
| [Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | Public page text readable | Google Play Families Policies - Play Console Help |
| [Google Play deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) | Public page text readable | Understanding Google Play’s app account deletion requirements - Play Console Help |
| [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) | Public page text readable | Provide information for Google Play's Data safety section - Play Console Help |
| [Google UMP](https://developers.google.com/admob/android/privacy) | Public page text readable | Set up UMP SDK / Android / Google for Developers Google Google |
| [Android notification permission](https://developer.android.com/develop/ui/compose/notifications/notification-permission) | Public page text readable | Notification runtime permission / Jetpack Compose / Android Developers |
| [Channels](https://developer.android.com/develop/ui/compose/notifications/channels) | Public page text readable | Create and manage notification channels / Jetpack Compose / Android Developers |
| [Credential Manager](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation) | Public page text readable | Implement Sign in with Google / Identity / Android Developers |
| [Android permissions](https://developer.android.com/training/permissions/requesting) | Public page text readable | Request runtime permissions / Privacy / Android Developers |
| [Permissionless Google Code Scanner](https://developers.google.com/ml-kit/vision/barcode-scanning/code-scanner) | Public page text readable | Google code scanner (Android only) / ML Kit / Google for Developers |

The specific Netflix Android Mobbin path checked by the entry agent returned 404. The Disney+ profiles page exposed an empty client shell. The first Duolingo streak URL was unavailable and was replaced in the prompts by the readable first-party animation and habit articles.

No paywall, sign-in or private catalogue was bypassed. This research does not reproduce other apps, grant artwork rights, choose an unreviewed animation, or certify a Flurzi implementation.
