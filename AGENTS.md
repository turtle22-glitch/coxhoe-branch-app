# AGENTS.md — Coxhoe Branch SAFC PWA Non-Negotiable Rules

This document is the permanent engineering rulebook for the **Coxhoe Branch SAFC Supporters Club PWA** (`index.html`, `app.js`, `styles.css`, `sw.js`, `fixtures.json`, `scripts/`). Every future edit, refactor, or feature addition **MUST preserve** all nine requirements below without regression.

---

## 1. UK GDPR-Compliant Under-18 Safeguarding
- **Parent Invite Code Generator ("My Pass")**: Adult members (`18+`, never U18/Junior) can generate a random 4-character alphanumeric code prefixed with `SAFC-` (excluding ambiguous characters `O`, `0`, `I`, `1`), stored in `appState.childInviteCodes` as `{ code, parentName, parentMemberNo, createdAt, usedBy: null }` and synced via `window.pushMasterStateToCloud()`.
- **U18 Registration**: Uses `#reg-guardian-code` (uppercase, `autocomplete="off"`, **zero** member autocomplete/lookup to protect member privacy under UK GDPR). Invalid or already-used codes must alert and block registration. Valid codes mark `usedBy = newMember.name`, set `safeguardingStatus = "pending"` and `linkedGuardian = matchedCode.parentName`, and queue a pending request in `appState.pendingLinkRequests`.
- **Locked U18 Holding Screen**: Full-screen overlay `#u18-holding-screen` enforced by `window.enforceU18HoldingScreen()` at the very top of `window.refreshAllViews()`. When `safeguardingStatus === "pending"`, return early so no app tabs, bottom nav, or member data are accessible.
- **Admin Approval Unlock**: Approving the pending request in the Admin Panel updates the matching child user to `safeguardingStatus = "approved"` and `linkedGuardian = req.requester`, syncs to Supabase, and fires the push notification.

## 2. Club Crest Upload
- The `<input type="file" id="admin-crest-file-input">` must stay statically mounted in `index.html` outside dynamic `innerHTML` containers so focus/poll re-renders cannot destroy it before `onchange` fires, and `input.value` must be cleared so re-selecting the same file always works.
- Uploaded images are resized/compressed via an offscreen HTML5 `<canvas>` (max `300x300px`, preserving aspect ratio and transparency), stored in `appState.clubIdentity.crestLogoUrl`, reflected immediately across all crest previews (Header, My Pass, Admin Panel), and synced to Supabase `club_state.state_data` via `window.pushMasterStateToCloud()`.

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

## 6. Push Notifications
- All push notification triggers across the app (Home Bus Open/Close, Bus Seat Booked/Cancelled/Refunded, Bus Reassignment, 24h Bus Allocation Confirmation, Away Ticket Open/Close/Successful/Unsuccessful, Helpdesk Replies/New Tickets, Direct Messages, Admin Announcements/Broadcasts, U18 Safeguarding & Member Approvals) must route through the verified `window.sendBackgroundPushNotification()` helper and log failures clearly with `console.error`.
- Home Bus Open/Close and Away Interest Open/Close broadcast to **all** subscribed members (`targetMemberName: null`, `excludeMemberName: null`), including the admin's own device so delivery can be verified live.
- Away Ticket Successful/Unsuccessful notifications dispatch to **both** the individual member AND, where applicable, their linked guardian (for U18 members) and/or the member who submitted their group request (deduplicated so no person receives duplicate pushes).

## 7. Login & Form Hygiene (No Unwanted "Save Password" Popups)
- When a user is authenticated and the login view is hidden, set `disabled = true` on login/registration email & password inputs (and re-enable them on logout) so browsers do not offer to "Save Password" after Helpdesk or Messaging form submissions.
- All Helpdesk, Messaging, and non-login text inputs must have `autocomplete="off"`.
- The bottom navigation bar includes a thumb-friendly **🛡️ Admin** tab (`#nav-admin`) rendered **only** when the logged-in user has the `admin` role. Do **not** render a duplicate Admin Panel button in the top header bar.

## 8. Service Worker Cache Busting
- Increment `CACHE_VERSION` in `sw.js` (e.g., `coxhoe-safc-v26` -> `coxhoe-safc-v27`) on every release so installed PWAs fetch fresh assets cleanly.

## 9. Mandatory Automated Testing Rule
- Before committing changes or opening any Pull Request, **ALWAYS** run `npm test` and confirm **100% pass with zero uncaught console/JS errors**. Never skip tests or merge a PR with failing regression checks.
