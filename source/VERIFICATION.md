# Verification

## Automated checks

Result: **28 tests passed across 5 test files**. Strict TypeScript and the production build passed. `npm audit --omit=dev` reported **0 known production dependency vulnerabilities** at delivery; this is a point-in-time registry check, not a security certification.

- Strict TypeScript and optimized Vite production build.
- Vitest/jsdom domain and React component tests covering:
  - Hand-checked weighted scores, zero/full matches, normalization, capped experience, optional requirements, and remote preferences.
  - Twelve source listings reduced to nine unique jobs, merged provenance, and partial source failures.
  - Invalid profiles, corrupted localStorage preservation, quota failure feedback, and CSV escaping/formula-prefix protection.
  - Profile prerequisite, duplicate application prevention, score snapshots, saved-job persistence after remount, recruiter-only status changes.
  - Profile form errors and sample-fill/save flow.
  - Search, employment filter, no-results/reset, job detail, and bookmark interactions.
  - Recruiter form validation, posting/editing, candidate explanations, and rejection persistence.

These are component tests using a simulated DOM, not real browser end-to-end tests.

## Browser verification limit

The local Vite server started successfully. The browser tool was denied access to the local preview origin by the environment's approval gate. No browser screenshots, mobile rendering checks, 4K checks, Lighthouse scores, or browser accessibility audit are claimed. No alternative browser path was attempted.

## Manual acceptance checklist

Run `npm run dev`, open its Local URL, then:

1. On Home, toggle skills in the explorer; confirm the score and component bars change.
2. Explore jobs before creating a profile; confirm there are nine listings and no personal match scores.
3. Open My profile. Submit empty fields, check field errors, then use sample profile and save.
4. Search for React, filter by source/location/type, toggle remote-only, set minimum match, and change sorting.
5. Search for a nonexistent skill, check the empty state, and reset filters.
6. Open a job, review score details, save it, apply, and verify the application cannot be duplicated.
7. Reload. Confirm profile, saved roles, application score, and preferences remain.
8. Edit profile skills. Confirm discovery scores change and the application snapshot does not.
9. Switch to Recruiter. Review Forma's candidates, inspect explanations, shortlist/reject/reset a candidate.
10. Filter Shortlisted and export CSV; confirm only the visible shortlisted rows appear.
11. Post a role with missing requirements to check validation. Complete it, edit it, and reload.
12. Switch to applicant and apply to the new role. Switch back and find that candidate in its rankings.
13. Switch themes, navigate using Tab/Shift+Tab/Enter, and check the skip link and focused controls.
14. At 390px, 768px, 1440px, and 3840px, inspect wrapping, filters, details, navigation, and table scrolling. Check 200% zoom and reduced-motion preferences.
15. Block one JSON source using browser developer tools. Check the partial-source warning and retry button.
16. Block localStorage writes. Confirm updates stay visible and a storage warning appears; export the workspace before closing.
17. In Help, export the JSON backup. Cancel a reset, then confirm reset and verify the original sample state.

## Known scope limits

- Local sample data only; no real authentication, backend, live job feeds, email, or checkout.
- Role checks are UI/service guards for a demo, not tamper-proof access controls.
- Backup export has no import UI.
- No multi-tab synchronization or guaranteed offline mode.
- Social proof is limited to explicit product capabilities and illustrative personas; no fabricated customers, testimonials, or usage claims.

## Landing revision

Tests cover the live scoring controls, reduced motion, and navigation from the landing page to applicant discovery, recruiter review, and profile onboarding. Desktop and mobile reference views were inspected. Visual parity of the local build remains unverified.
