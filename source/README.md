# TalentMatch

A complete, local-first educational job matching application built from the supplied TalentMatch PRD. React 19, Vite, strict TypeScript, Bootstrap 5 grid/utilities, Lucide icons, Zod validation, and Vitest.

**Scope:** a runnable sample-data application, not a production hiring service. Jobs, companies, candidates, and salaries are fictional. Matching is deterministic and rule-based. There is no backend identity system, live scraping, email, payment processing, or external application submission. The role switch is a demo interaction, not an authorization boundary against malicious users. These boundaries follow the attached PRD rather than the bracketed examples in the generic request.

## Run locally

Prerequisite: Node.js 22.12+ (Node.js 24 is also supported), with npm.

```bash
cd talentmatch
npm ci
npm run dev
```

Open the Local URL printed by Vite, normally `http://127.0.0.1:5173`.

If you extracted the ZIP elsewhere, `cd` into that extracted `talentmatch` directory instead. The archive excludes `node_modules`; `npm ci` restores exact locked versions.

```bash
npm test             # domain and component interaction tests
npm run build        # strict TypeScript check and optimized dist/ build
npm run preview      # serve the production build locally
```

No environment variables, account setup, or credentials are required. `.env.example` documents this explicitly. Do not put secrets in `VITE_*` variables: those are bundled into browser code.

Do not open `index.html` using a `file://` URL: the application loads JSON sources with HTTP fetch. Use Vite or a static HTTP server.

## Included experiences

- Home/role selection with an interactive skill-match explorer and applicant/recruiter entry points.
- Discovery with query, location, employment type, source, remote, score threshold, and sort controls.
- Three sample JSON sources: twelve listings merge into nine opportunities.
- No-profile state without misleading applicant scores; profile creation and a sample-fill option.
- Job detail with matched/missing skills, point-by-point explanation, save, and demo application.
- Saved jobs, application score snapshots, status filtering, and CSV export.
- Recruiter posting/editing, current-score rankings of actual applicants, review details, shortlist/reject/reset, and filtered CSV export.
- Help, scoring guide, light/dark themes, workspace backup, source refresh, and confirmed sample reset.
- Loading skeletons, empty states, form validation, error boundary, partial source failure, and storage-error recovery messaging.

## Folder tree and file responsibilities

```text
talentmatch/
├── .env.example                 No secrets needed; environment guidance
├── .gitignore
├── index.html                   Metadata, OpenGraph, viewport, document entry
├── package.json                 Commands and dependencies
├── package-lock.json            Exact dependency resolution
├── tsconfig.json                Strict TypeScript options
├── vite.config.ts               React build, relative base, Vitest setup
├── public/
│   ├── favicon.svg              Local brand asset
│   ├── _headers                 Example static-host security headers
│   └── data/
│       ├── launchpad.json       Fictional source A
│       ├── devboard.json        Fictional source B
│       └── careercloud.json     Fictional source C
├── src/
│   ├── main.tsx                 React root and global styles
│   ├── App.tsx                  Hash navigation and lazy page boundaries
│   ├── vite-env.d.ts
│   ├── components/
│   │   ├── Layout.tsx           Navigation, roles, theme, feedback, footer
│   │   ├── Motion.tsx           Preferences, reveals, reading progress, magnetic controls
│   │   ├── MatchField.tsx       Pointer-reactive canvas constellation
│   │   ├── MatchStory.tsx       Sticky chapters and keyboard-operable tabs
│   │   └── UI.tsx               Job cards/details, score components, boundary
│   ├── data/fixtures.ts         Sample profiles, applications, preferences
│   ├── pages/
│   │   ├── Home.tsx             Landing and live scoring sandbox
│   │   ├── Search.tsx           Search, filtering, saved view, selection
│   │   ├── Profile.tsx          Validated applicant profile
│   │   ├── Applications.tsx     Tracking and export
│   │   ├── Recruiter.tsx        Posting, editing, ranking, status workflow
│   │   └── Help.tsx             Formula, limits, backup/reset, FAQ
│   ├── services/
│   │   ├── schema.ts           Zod contracts and inferred domain types
│   │   ├── scoring.ts          Pure documented scoring function
│   │   ├── aggregation.ts      Parallel source loading and deduplication
│   │   ├── storage.ts          Validated reads and protected writes
│   │   └── csv.ts              Safe quoted exports and blob downloads
│   ├── state/AppState.tsx       Persistent state and guarded mutations
│   ├── styles/
│   │   ├── tokens.css          Palette, themes, spacing, type, motion
│   │   ├── motion.css          Kinetic visual system and motion states
│   │   └── app.css             Responsive components and page styling
│   └── tests/
│       ├── setup.ts
│       ├── core.test.ts         Formula, aggregation, storage, CSV
│       ├── workflow.test.tsx    Persistence, score snapshots, role guard
│       ├── motion.test.tsx      Live skills, motion controls, system preferences
│       └── screens.test.tsx     Search and recruiter form interactions
├── VERIFICATION.md              Automated results and manual QA checklist
└── dist/                        Compiled production bundle
```

All paths above are relative to the project directory.

## Architecture and data flow

`JSON sources → validated loader → normalized Map aggregation → state provider → pure scoreMatch → filtered/sorted views`.

Forms validate at the UI boundary. State mutations validate domain objects, protect recruiter-only operations, update the current screen, and attempt local persistence. Persistence failures keep the current work visible and produce a warning. React renders user strings as text; there is no HTML injection or `dangerouslySetInnerHTML`.

Profile, application, and job schemas are separate from rendering. Scoring is synchronous and framework-independent. `loadSources()` uses `Promise.allSettled` and an eight-second timeout per source, retaining successful sources on partial failure. Duplicate jobs use trimmed, case-insensitive, whitespace-normalized title plus company as the key. The first listing wins conflicting fields; provenance labels merge. Location is intentionally not part of the duplicate key, matching the PRD.

Rankings include candidates who have an application for the selected role, not every profile in the dataset. Matching is computed from the current profile/job while an application's original score remains unchanged.

The services are the replacement boundary for future remote endpoints. This deliverable does not pretend that a local store provides multi-user authorization, transactions, or synchronization. Multiple open tabs are not synchronized; use one tab for a workspace.

## Scoring API

```ts
import { scoreMatch } from "./src/services/scoring";
const result = scoreMatch(profile, job);
// { score, matchedSkills, missingSkills, parts }
```

The typed `Profile` and `Job` contracts are exported from `src/services/schema.ts`. The validated application requires at least one required skill.

- Required coverage: matched unique requirements / unique requirements × 60.
- Nice-to-have coverage: matched unique nice-to-haves / unique nice-to-haves × 20.
- Experience: min(candidate years / required years, 1) × 10.
- Location: 10 when normalized locations match, or when the role permits remote and the candidate accepts remote; otherwise 0.
- Round the sum to the nearest whole integer, between 0 and 100.

Zero nice-to-haves or zero minimum experience grants full credit for that component. The scorer defensively grants the required component when given an empty required list, though the posting schema disallows that list. Skills are case-insensitive and whitespace-normalized; aliases and synonyms are not inferred. Displayed matched/missing skills concern required skills. Nice-to-have coverage is visible in the breakdown.

Hand calculation: 3/4 required × 60 + 1/2 nice × 20 + 1/2 years × 10 + location 10 = **70**.

A match score is an educational illustration. It does not measure potential or establish suitability, and must not be used to screen real people.

## Persistence

- `talentmatch_jobs`: job records after posting or editing; bundled sources are merged on load.
- `talentmatch_profiles`: sample candidates plus the saved applicant profile.
- `talentmatch_applications`: original score, status, and timestamp per application.
- `talentmatch_prefs`: role, theme, search query, sort, saved job IDs, onboarding state.

Defaults are seeded in memory. User actions persist the affected collection. Initial source jobs can be reconstructed from the bundled JSON files. LocalStorage data is validated on read; corrupted values are not overwritten automatically at startup. Explicit updates or workspace reset can replace them. Backup exports all current in-memory data as JSON, including work that could not be saved. Backup import is not implemented.

Source refresh preserves existing job details, including recruiter edits, while merging new listings/source labels. Reset restores the sample workspace after confirmation. There is no guaranteed offline mode or cross-device persistence.

## Design and accessibility

Primary `#6141E8`, text `#211D30`, canvas `#F6F5FA`, white surfaces, success `#166534`, warning `#B54708`, and error `#B42318`. Central CSS tokens provide dark equivalents. The landing page bundles Inter and Plus Jakarta Sans locally. A 4px spacing scale, rounded surfaces, and short transitions establish the visual rhythm.

Semantic landmarks, visible form labels, ARIA live feedback, text-and-number score badges, visible focus, a skip link, native keyboard controls, reduced-motion overrides, collapsible mobile filters, and horizontally scrollable tables are implemented. Profile, applications, recruiter, and help views load lazily. Asset loading is entirely local. Visual inspection and assistive-technology certification were not completed; see verification notes.

## Build and hosting

`npm run build` produces a static `dist/` directory. Serve it on a static host over HTTPS. Hash routes do not require server history fallbacks. Vite uses `base: './'` for subdirectory hosting. Source fetch paths follow `import.meta.env.BASE_URL`.

`public/_headers` is a starting configuration for hosts supporting that format. Other hosts must configure equivalent headers themselves. It is not applied automatically by the Vite development server. The CSP permits inline styles because React uses them for score widths and company colors; scripts are restricted to the same origin. No credentials are bundled.

The app has no public deployment in this delivery. Before real production hiring use, implement and independently review server-side identity/authorization, persistent storage, audit logging, privacy/retention controls, accessible browser QA, and any lawful employment evaluation process. Do not repurpose this demonstration score as an automated hiring decision system.

## Landing page

The home route opens a full-width blue gradient with an animated infinity loop. Scroll through the pinned search narrative and five-layer matching diagram, or use the demo button to try the live score explorer. The navigation opens the applicant and recruiter workspaces. Motion controls respect system preferences.
