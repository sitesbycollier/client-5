# Snap Magic Media website

Owner editing: https://app.pagescms.org/github/sitesbycollier/client-5/main

Preview website: https://sitesbycollier.github.io/client-5/

The website reads its wording, slideshow, galleries, packages, and service pages from the JSON files in `src/content`. `.pages.yml` exposes these files as labeled forms in Pages CMS. Uploads live in `static/snapmagic`.

Saves on `main` trigger `.github/workflows/publish.yml`. Content validation, tests, and a production build must succeed before deployment replaces the last working website. The Pages CMS sidebar also has a publish action for retrying the latest saved content.

## Linda's editing guide

See [docs/EDITING.md](docs/EDITING.md) for common updates and [docs/HANDOFF.md](docs/HANDOFF.md) for account ownership and the domain cutover.

## Development

Use Node.js 22 and run:

```sh
npm ci
npm test
npm run typecheck
npm run dev
```

`npm run build` validates content, builds the website, and creates direct entry pages for the service URLs. Vite's default base remains `/client-5/` for the preview. GitHub Actions gets the appropriate base path from GitHub Pages, including `/` after a custom-domain cutover.

GitHub repository Settings > Pages must use **GitHub Actions** as its build source. The former `gh-pages` branch and local deploy script are legacy; ordinary content updates use the checked workflow, not the branch deploy script.

This is a static website. Bookings link to the existing order portal. The contact form prepares an email in the visitor's own email app; it does not submit to a backend or store inquiries. CRM changes are outside this editor setup.

The separate uploaded Wix demo does not receive these GitHub updates. Switching the business domain is a separate step; do not cancel the existing Wix subscription or change email DNS records before completing the handoff checks.
