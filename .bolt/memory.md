# Project memory

## Product intent & audience

- Project: **CodePantry** — an open-source coding practice/problems site.
- Content model: coding problems with categories, programming languages, and difficulty levels; includes a code editor panel, search, filters, FAQ, and stats.
- User wants the site to feel like top-tier premium developer/education websites, not a basic template.

## Brand personality & voice

- Clean, premium, professional; modern developer-tool aesthetic (Vercel/Linear-like polish) rather than playful or minimal-bare.
- Open-source identity is highlighted as a badge/positioning element.

## Visual design & UX direction

- Palette: electric **blue → teal** accent system (replaced an earlier green palette); full **light + dark** themes with a header theme toggle.
- Typography: **Sora** (headings), **Inter** (body), **JetBrains Mono** (code).
- Hero: soft glow + dotted-grid backdrop, pill badge ("open source"), gradient-accented headline, live stats row computed from real data (problems/languages/categories).
- Components: rounded 12–16px radius cards with soft shadows and gentle hover lift; icon tiles; gradient "{ }" logo mark; frosted-glass sticky header with pill nav; matching favicon.
- Problem cards: top accent line (blue→teal) on hover; difficulty dots color-coded green/amber/red via a `data-level` attribute.
- Code panel: dark editor-style window, rounded, deep shadow, softened syntax colors.
- Interactions: smooth transitions, visible focus rings, accordion FAQ, filter sheet.
- Keep stats and difficulty indicators data-driven, not hardcoded.

## Decisions, constraints & rationale

- Chose a full design-system restyle over structural changes — the user considers the base structure "ready"; only the visual layer lacked premium quality.
- Implemented as central CSS design tokens so light/dark themes and future pages stay consistent.
- Verify template changes with syntax checks after edits.

## Open questions & assumptions

- Brand color direction (blue/teal) was inferred from the "premium" ask — not yet explicitly confirmed by the user.
- Dark theme preference/default not confirmed.
- Whether additional pages/features (auth, submissions, profiles) are planned is unknown.