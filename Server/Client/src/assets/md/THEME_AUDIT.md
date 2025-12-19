Theme Audit Report
===================

Date: 2025-11-23
Scope: Scanned `src/**` for theme-related patterns to prioritize migration to the centralized theme variables in `src/app/shared/styles/_theme.scss`.

Summary
-------
Found multiple occurrences of `@media (prefers-color-scheme: light)` and hardcoded `rgba(...)` colors across shared styles and page-level SCSS. Many pages still use local overrides that should be migrated to the central variables to ensure consistent Light/Dark behavior.

Key findings (non-exhaustive)
----------------------------
- `src/app/shared/styles/_theme.scss` — central variables and light-mode overrides present (good).
- `src/index.html` — contains theme boot script which applies `html` and `body` classes before Angular boot (good; prevents FOUC).

Files containing `prefers-color-scheme` occurrences (review and consider consolidation):
- src/app/shared/styles/_theme.scss
- src/index.html (boot script uses matchMedia)
- src/app/shared/styles/_surface.scss
- src/app/shared/styles/_glassmorphism.scss
- src/app/pages/home/home.scss
- src/app/pages/about/about.scss
- src/app/features/blog/components/blog-post/blog-post.component.scss
- src/app/core/footer/footer.scss

Files containing `rgba(` occurrences (candidates for replacing with theme variables):
- src/app/shared/styles/_theme.scss (variables use rgba — ok)
- src/styles.scss (some direct rgba usage remains)
- src/app/pages/home/home.scss (many local rgba backgrounds & borders — partially migrated)
- src/app/features/blog/components/blog-post/blog-post.component.scss

Notable hardcoded color occurrences (examples):
- `#2563eb`, `#1d4ed8` used in some components for link/hover colors; central variable `--accent-blue` exists and should be used instead.
- Direct `background: rgba(255,255,255,0.1)` / `border: 1px solid rgba(255,255,255,0.2)` appear in multiple page SCSS files — should use `--glass-bg` and `--glass-border`.

Recommendations / Next steps
----------------------------
1. Migrate page-level `rgba(...)` backgrounds/borders to `--glass-bg` / `--glass-border` and accent colors to `--accent-gradient` / `--accent-blue`.
2. Remove duplicate `@media (prefers-color-scheme: light)` overrides where possible; rely on `body.light-mode` / `body.dark-mode` classes plus `@media (prefers-color-scheme: light)` only for UA fallback.
3. Add `color-scheme` declarations (done) to `_theme.scss` so UAs render form controls consistently.
4. Perform incremental page migrations (home already partially migrated). Prioritize: Home, Projects, About, Blog, Resume, Contact, Guestbook.
5. Run visual QA in both modes after each page migration; check contrast ratios for key text, buttons, and links.
6. After migration, run `npm run build` and `npm test` before committing the final changes.

Automation notes
----------------
- Some repetitive replacements (e.g., `rgba(255,255,255,0.1)` -> `var(--glass-bg)`) can be automated with care; prefer atomic edits and visual checks after each set.

Appendix: Quick grep hits (partial)
----------------------------------
- prefers-color-scheme: found in 19 matches across shared styles and pages.
- rgba(: found in at least 20 matches; more occurrences may exist.

If you want, I can now:
- Apply automated, conservative replacements for the most common patterns across the repo (e.g., `rgba(255,255,255,0.1)` and `rgba(255,255,255,0.2)`), then run the dev server and do a visual pass on key pages.
- Or continue migrating files one-by-one with visuals after each change.


End of audit.
