# AGENTS.md — Coxhoe Branch SAFC PWA Non-Negotiable Rules

This document is the permanent engineering rulebook for the **Coxhoe Branch SAFC Supporters Club PWA** (`index.html`, `app.js`, `styles.css`, `sw.js`, `fixtures.json`, `scripts/`). Every future edit, refactor, or feature addition **MUST preserve** all requirements below without regression.

---

## 1. UK GDPR-Compliant Under-18 Safeguarding
- **Parent Invite Code Generator ("Profile")**: Adult members (`18+`, never U18/Junior) can generate a random 4-character alphanumeric code prefixed with `SAFC-` (excluding ambiguous characters `O`, `0`, `I`, `1`), stored in `appState.childInviteCodes` as `{ code, parentName, parentMemberNo, createdAt, usedBy: null }` and synced via `window.pushMasterStateToCloud()`.
- **U18 Registration**: Uses `#reg-guardian-code` (uppercase, `autocomplete="off"`, **zero** member autocomplete/lookup to protect member privacy under UK GDPR). Invalid or already-used codes must alert and block registration. Valid codes mark `usedBy = newMember.name`, set `safeguardingStatus = "pending"` and `linkedGuardian = matchedCode.parentName`, and queue a pending request in `appState.pendingLinkRequests`.
- **Locked U18 Holding Screen**: Full-screen overlay `#u18-holding-screen` enforced by `window.enforceU18HoldingScreen()` at the very top of `window.refreshAllViews()`. When `safeguardingStatus === "pending"`, hide bottom nav and header actions and return early so no app tabs, header views, or member data are accessible.
- **Admin Approval Unlock**: Approving the pending request in the Admin Panel updates the matching child user to `safeguardingStatus = "approved"` and `linkedGuardian = req.requester`, syncs to Supabase, and fires the push notification.

## 2. Club Crest Upload
- The `<input type="file" id="admin-crest-file-input">` must stay statically mounted in `index.html` outside dynamic `innerHTML` containers so focus/poll re-renders cannot destroy it before `onchange` fires, and `input.value` must be cleared so re-selecting the same file always works.
- Uploaded images are resized/compressed via an offscreen HTML5 `<canvas>` (max `300x300px`, preserving aspect ratio and transparency), stored in `appState.clubIdentity.crestLogoUrl`, reflected immediately across all crest previews (Header, Profile, Admin Panel), and synced to Supabase `club_state.state_data` via `window.pushMasterStateToCloud()`.

## 3. Automated Fixtures (Home & Away, All Competitions)
- Daily GitHub Actions workflow (`.github/workflows/sync-fixtures.yml`, `06:00 UTC` + `workflow_dispatch`) runs `scripts/fetch-fixtures.mjs` to fetch Sunderland AFC fixtures across **Premier League (`eng.1`)**, **FA Cup (`eng.fa`)**, **EFL Cup (`eng.league_cup`)**, and **UEFA Europa League (`uefa.europa`)** using both team schedule endpoints and cup competition scoreboard/calendar feeds, preserving upcoming cup ties if an upstream cup feed omits them.
- `fixtures.json` stores BOTH **Home** (`isHome: true`, `homeAway: "home"`) and **Away** (`isHome: false`, `homeAway: "away"`) upcoming fixtures with normalized opponent names (`Spurs`/`Tottenham Hotspur` -> `Tottenham`, `C Palace`/`Crystal Palace` -> `Crystal Palace`, `Manchester City` -> `Man City`, `Manchester United` -> `Man Utd`, stripping `FC`/`AFC` suffixes), deduplicated and sorted chronologically.
- Both the **Home Bus List** and the **Away Match EOI** list sync from `./fixtures.json?t=...` on app load (with offline fallback), re-merge cached `fixtures.json` entries on every cloud sync (`applyIncomingCloudState`) so older Supabase snapshots never wipe out new cup fixtures, merge/deduplicate existing entries without ever deleting or orphaning member bus bookings or away registrations, and automatically hide fixtures whose kick-off time is more than **3 hours in the past** from active member lists (keeping historical records archived for admins).

## 4. Smart Home Bus Allocator, Reserved Seats, Free Bus & Manual Reassignment
- **Single-Pool Booking & Village-Locked Routing**: Members book into the matchday Home Bus pool choosing a Pick-up Location and optional Bus Preference (`No Preference`, `Bus 1`, `Bus 2`) with the notice that bus preference is not guaranteed if another bus serves the same pick-up point.
  - **Bus 1** serves all villages (Cassop, Quarrington Hill, Kelloe, Park Hill, etc.) AND Coxhoe.
  - **Bus 2** (when enabled) serves **Coxhoe only**.
  - Block non-Coxhoe village bookings if Bus 1's remaining public seats are full; block Coxhoe bookings only when combined public seats across all active buses are full.
- **Automatic 24-Hour Bus Allocator** (plus manual Admin "Run Allocator Now"):
  1. Preserve manually reassigned bookings (`manualBusOverride === true`) first.
  2. Assign all non-Coxhoe village pick-ups to Bus 1 first.
  3. Keep linked family members (e.g., parent + U18 child) on the same bus wherever possible.
  4. Honor Coxhoe bus preferences (`Bus 1` / `Bus 2`) while seats remain; overflow remaining Coxhoe members onto whichever bus has space.
- **Admin Reserved Seats**: No hardcoded 2-seat committee buffer. Each bus has editable **Admin Reserved Seats** (default `0`) and a **"Reserved seats are Free"** toggle (unchecked = Paid). Public capacity = `capacity - adminReservedSeats`. Only admins can book into reserved seats.
- **Free Reward Bus Mode**: Editable **"Free Bus (Member Reward)"** checkbox per bus/match; when enabled, seats reserve normally with £0 / Free payment bypass and clear **FREE** badges.
- **Manual Admin Bus Reassignment (with Capacity & U18 Safeguarding Guards)**: Admins can manually move any passenger between buses directly from the Admin Panel bus manifest.
  - **Capacity Enforcement**: Before completing any manual move, check the target bus's current seat count against its total capacity; if full, block the move and alert clearly (e.g., `"Cannot move passenger: Bus 1 is at full capacity (1/1)."`).
  - **U18 Family Separation Warning**: Before completing a manual move that would place a U18 child (`linkedGuardian` or junior family link) and their linked adult on different buses for the same match, show an explicit safeguarding confirmation dialog and cancel the move unless the admin confirms.
  - Confirmed moves set `manualBusOverride = true`, persist to Supabase (`window.pushMasterStateToCloud()`), are protected from being overwritten by future allocator runs, and trigger a push notification to the member when their bus changes.

## 5. Away Match EOI & Loyalty Grouping
- Adding another member via Away EOI autofill must **append** to the selection without unticking previously checked family/linked members.
- Provide a **"Treat us as a group"** checkbox during Away EOI registration.
- In the **Admin Panel Away EOI list**, display every registered member on their own **individual row** with independent **Notify Successful** and **Notify Unsuccessful** buttons (to support branch loyalty points), while visually grouping linked `"Treat us as a group"` rows together with a shared group container and `Group` badge.

## 6. Annual Membership Status & Active-Member Gating
- **Profile Annual Membership Status Card (`#profile-membership-status-card`)**: Prominently displays the member's Paid / Active (`PAID • ACTIVE`) vs. Unpaid / Inactive (`UNPAID • INACTIVE`) status for the current membership season (`appState.duesConfig.activeSeason`) using existing `appState` membership fields, with a concise summary of what active membership unlocks and a direct renewal button for unpaid adult accounts.
- **Home Bus +£5 Non-Member Surcharge**: Paid/Active members (`membershipStatus === "active"`) receive standard member Home Bus fares. Unpaid/inactive accounts incur a **+£5.00 per seat surcharge** (`NON_MEMBER_BUS_SURCHARGE`) on paid Home Buses, surfaced clearly in the Home Bus rate banner and booking sheet (preserving £0 Free Reward Bus & Free Admin Reserved Seat bypasses).
- **Away EOI & Active-Member Gating**: Only Paid/Active members can register Away Match Expression of Interest (or access active-member-only features). Unpaid/inactive members are blocked from Away EOI with a clear explanation and a quick link to **Profile** to check or renew membership status.

## 7. Navigation Architecture, Home Dashboard, Surface Themes, Historic SAFC Strips, Scrolling & Typography
- **Sticky Top Header Bar**: Left = Club Crest + `"Coxhoe SAFC"`. Right = ALWAYS both 44×44px icon buttons when signed in (never hidden by module toggles): **Comms / Inbox** (`#header-comms-btn` with unread dot `#header-comms-dot` opening Comms Hub with segmented Announcements / Messages / Helpdesk) and **Profile** (`#header-profile-btn` showing circular avatar photo or initials fallback, opening Profile from ANY tab). **Do NOT add a QR code / digital QR pass** (permanently removed) and **do NOT render a duplicate Admin button in the top header bar**.
- **Home Dashboard Hygiene**:
  - Do **not** render a duplicate Profile / Membership strip card at the bottom of the Home view (Annual Membership Status and Wallet details live in Profile).
  - Do **not** render a ticking bus-departure countdown box (`Xd Xh Xm Xs` or countdown `setInterval`) on the Next Home Bus hero card; keep Match Weather full-width/clean and display the pickup stop + departure time as a concise single line (`#hud-pickup-line`, with `"Cassop Dene View"` properly capitalized).
  - Render the Home **`ACTION REQUIRED`** banner (`#hud-actions-box`) **ONLY** when the signed-in member has at least one genuinely unpaid item: (1) a booked Home Bus seat not yet paid with fare `> £0` (strictly excluding £0 Free Reward Buses / Free Admin Reserved Seats), (2) an Away Ticket allocation marked successful/allocated (`allocated === true`) that is not yet paid (`!paid`), or (3) an unpaid current-season annual membership (`membershipStatus !== "active"`). Hide `#hud-actions-box` completely when none of these exist; each displayed item must clear immediately once paid and jump directly to its matching view (`Travel → Home Bus`, `Travel → Away EOI`, or `Profile`).
- **Admin Bank/Cash Wallet Credit Allocation**: Must use a structured member dropdown (`#admin-credit-member-select`) backed by each member's **exact unique member ID** (never free-text member name entry), sorted alphabetically with disambiguated labels (`Full Name (Nickname) — #MemberID` or fallback identifier), a disabled `"Select a member..."` placeholder, and validation blocking submission unless a valid existing member ID is selected.
- **Fixed Safe-Area Bottom Navigation Bar**: 3 evenly spaced tabs for members (**Home**, **Travel** [segmented **Home Bus** | **Away EOI** toggle with session memory], **Cards**), plus a 4th **Admin** tab (`#nav-admin`) rendered **only** for users with the `admin` role.
- **Combined Surface Theme + 10 Preserved Historic SAFC Strips**:
  - Three surface modes (`html[data-theme="light" | "dark" | "glass"]`, persisted in `localStorage.safc_surface_theme`, auto-detecting `prefers-color-scheme` on first load when unset): Clean Editorial Light, Matchday Dark Pro, and Layered Frosted Glass (with `backdrop-filter` fallback and floating pill bottom nav).
  - All 10 Historic SAFC Strips (`1990-vaux-home`, `1990-vaux-away`, `1986-patrick-away`, `1992-fa-cup-away`, `1994-avec-gk`, `1998-lambtons-away`, `2000-reg-vardy`, `2023-stealth-third`, `2024-mining-heritage`, `2026-hummel-elvis`, persisted in `localStorage.safc_active_theme`) remain selectable inside Profile alongside the surface mode switcher and layer cleanly via `data-strip` + CSS custom properties with contrast-safe foreground/ink tokens across every surface mode.
- **Vertical Scrolling & Bottom-Nav Clearance (Mobile & Drawers)**:
  - All full-page views (`.tab-view`), Admin sections (`#admin-drawer`), Profile App Settings (`#settings-drawer`), and bottom-sheet drawers/modals (`.modal-sheet`, `.bottom-sheet`) must remain vertically scrollable (`overflow-y: auto`, `-webkit-overflow-scrolling: touch`, `overscroll-behavior: contain` on drawers) with `min-height: 0` on flex scroll children.
  - `openAdminDrawer()` and `openSettingsDrawer()` must open drawers with `display: flex` (never `display: block`) so `.drawer-content` stays flex-constrained and scrollable, and `window.syncBodyScrollLock()` must clear `document.body.style.overflow` cleanly whenever drawers/modals close or tabs switch.
  - Every scrollable view and drawer must include generous safe-area bottom padding (e.g., `calc(116px + env(safe-area-inset-bottom))` / `calc(112px + env(safe-area-inset-bottom))`) so the lowest buttons/inputs (such as Home `AWAY EOI`/`CARDS`, Admin bus parameters / `+ Add Bus`, and Settings bottom controls) scroll completely clear of the fixed bottom navigation bar at ~390px mobile width.
- **Readable Base Typography & Live Auto-Saving S / M / L Text Scaling**:
  - Default `medium` text renders comfortably readable mobile text (~15.5–16px body & DM chat text, ~13px secondary metadata).
  - The Small / Medium / Large text-size control in App Settings drives `html[data-font-size="small" | "medium" | "large"]` (`14.5px` / `16px` / `19px`, mirrored to `data-ui-size`) and scales **all views including App Settings itself** via `rem` without causing horizontal overflow at 390px width.
  - Tapping Small, Medium, or Large applies immediately, auto-saves to `localStorage` (`safc_font_size` & `safc_ui_size`) with an inline `"✓ Saved automatically"` indicator (no separate Save click required), and restores before first paint on reload.

## 8. Push Notifications & Real-Time Private DMs
- All push notification triggers across the app (Home Bus Open/Close, Bus Seat Booked/Cancelled/Refunded, Bus Reassignment, 24h Bus Allocation Confirmation, Away Ticket Open/Close/Successful/Unsuccessful, Helpdesk Replies/New Tickets, Direct Messages, Admin Announcements/Broadcasts, U18 Safeguarding & Member Approvals) must route through the verified `window.sendBackgroundPushNotification()` helper and log failures clearly with `console.error`.
- Home Bus Open/Close and Away Interest Open/Close broadcast to **all** subscribed members (`targetMemberName: null`, `excludeMemberName: null`), including the admin's own device so delivery can be verified live.
- Away Ticket Successful/Unsuccessful notifications dispatch to **both** the individual member AND, where applicable, their linked guardian (for U18 members) and/or the member who submitted their group request (deduplicated so no person receives duplicate pushes).
- **Real-Time Open Private DMs (Comms)**: While a Private DM thread is open, new incoming messages must appear live without leaving and re-entering the thread via (1) Supabase Realtime subscription while open (cleaned up on close/tab switch), (2) Service Worker `push` -> `client.postMessage({ type: "PUSH_RECEIVED", ... })` foreground bridge handled by `window.handleIncomingDirectMessageEvent()`, (3) a lightweight ~4s fallback poll active **only** while the DM thread is open and `document.visibilityState === "visible"`, and (4) immediate resume sync on `visibilitychange` (visible) and `online`. Messages must be deduplicated by ID (or sender + timestamp + text fallback), preserve any in-progress draft in `#dm-message-input`, and auto-scroll only when sending or already near the bottom.

## 9. Login & Form Hygiene (No Unwanted "Save Password" Popups)
- When a user is authenticated and the login view is hidden, set `disabled = true` on login/registration email & password inputs (and re-enable them on logout) so browsers do not offer to "Save Password" after Helpdesk or Messaging form submissions.
- All Helpdesk, Messaging, and non-login text inputs must have `autocomplete="off"`.

## 10. Service Worker Cache Busting & Mandatory Automated Testing
- Increment `CACHE_VERSION` in `sw.js` (e.g., `coxhoe-safc-v29` -> `coxhoe-safc-v30`) on every release so installed PWAs fetch fresh assets cleanly.
- Before committing changes or opening any Pull Request, **ALWAYS** run `npm test` and confirm **100% pass with zero uncaught console/JS errors**. Never skip tests or merge a PR with failing regression checks.

