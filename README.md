# MathLab research catalogue

The public catalogue for MathLab's mathematical and scientific research. The site uses the Next.js App Router, TypeScript, Tailwind CSS, MDX and KaTeX. Research pages, citations and the inventory are static exports.

## Development and preview

Use Node.js 24, npm and Python 3.

```sh
npm ci
npm run validate
npm run build
npm run preview
```

Open http://127.0.0.1:4177. For development, run `npm run dev`.

```sh
npx playwright install chromium
npm test
npm run links
```

Build before running browser tests. On a Mac with Google Chrome installed, set `MATHLAB_CHROME=1` to use Chrome instead. The link checker reports timeouts, rate limits, and access restrictions separately from confirmed HTTP 404 and 410 errors.

## Public inventory and approval

The system keeps the public inventory and private research infrastructure in separate repositories. This repository has no access to the private evidence ledger or its credentials.

- Edit `content/catalogue.json` for an approved release, correction, formal verification update, public DOI or public review. Cite the exact public artifact and add a version record where applicable. Use the project slug for new versions of the same work.
- Edit `content/registrations.json` only for explicitly approved, permanently registered Palomar versions. Record the public ID, version and exact commit. The refresh matches the source repository and commit, checks the Challenge checksum when supplied and extracts the selected declarations.
- Run `npm run sync:public` when registration evidence changes, otherwise `npm run sync`. Run `npm run validate`, build and test. Review the resulting public diff before pushing.
- `content/manifest.json` is the deterministic public manifest. Each revision is preserved in Git. The deployed JSON is available from the catalogue.
- Preserve research status distinctions and disclosure in corrections. Use an exact public source and versioned release for substantive changes. The contributor role is research direction and coordination. The catalogue project label does not assign a scholarly byline.
- Do not copy private records into this repository. Public URLs with secret-like query keys, private Palomar intake links and non-HTTPS sources fail validation. No raw submission receipt, unpublished proof, private correspondence or ledger entry is read by the build. Review new prose and links as part of release approval.

The scheduled workflow refreshes only exact, approved public registrations. Releases, public review updates and scope changes are advanced through reviewed Git changes to the public manifest inputs.

## Vercel deployment

Import this repository in Vercel using Next.js and Node.js 24. Use the repository root. The install command is `npm ci`, build command is `npm run validate && npm run build`, and static output is `out`.

Set `SITE_URL` to the verified HTTPS canonical origin in **Production** and redeploy after binding the domain. The sitemap and indexing directives enable indexing when the origin is configured. Leave `SITE_URL` unset in preview deployments. For a private staging preview, enable Vercel Deployment Protection. The application does not need API keys or access to MathLab research infrastructure.

Test direct entry to a research permalink, a BibTeX download, and the sitemap after deployment. Historical versions remain accessible from the project pages and the linked archives.

### Production and review workflow

The Vercel project uses the free Hobby workspace and deploys the GitHub repository's `main` branch. Production uses Vercel's automatically provided canonical hostname if `SITE_URL` is unset. An explicit HTTPS `SITE_URL` in the Production environment takes precedence if a custom domain is attached. Run `MATHLAB_TEST_URL=https://mathlab-research.vercel.app npm test` for the live browser checks.

The scheduled **Prepare public evidence updates** workflow creates a review artifact with a diff for pinned Palomar records and unlisted public GitHub releases. Its token is read-only. Changes to `main` deploy after they are approved and committed by a maintainer. Use Vercel's Deployments screen to roll back a release if necessary, and revert the corresponding Git commit to keep later deployments consistent.

Publication processes can hand off a JSON array of **already public** events to `node scripts/prepare-updates.mjs /path/to/public-events.json`. Each event requires `project` (a catalogue slug), `kind` (Release, Formal verification, Registration, Preprint, Archive, External review, Correction, or Priority assessment), `date` (ISO day), and `evidence` (a public source URL). The command checks the URL and emits a review-only record. Publication workflows can also dispatch the GitHub workflow by passing `{"public_events":"<JSON array as a string>"}` to `gh workflow run registry-sync.yml -R Govindest/mathlab-research --json`, or supply the JSON in the Actions UI. Submit a reviewed catalogue change for the exact result and its evidence. Private approval notes and staff correspondence stay in their existing private systems. Use dated history entries for public corrections or reassessments and retain previous version links.

Run `npm run verify:public` to scan exported text for private paths, intake links, and common credential signatures before deployment.
