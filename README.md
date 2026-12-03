# SAI Entertainment

Independent English-language editorial media about global gaming, creative production, industry and culture. SAI is a nonprofit graduation project developed by Public Relations and Advertising students at Çankaya University.

## Local preview

Run `python -m http.server 8000` from the repository root and open `http://localhost:8000/`. The site uses ES modules and needs HTTP. There is no build step.

## Files

- `index.html` contains the shell, static navigation, the vector logo traced from the brand kit, metadata and structured data. GSAP 3.12.5 and ScrollTrigger load from cdnjs.
- `app.js` contains hash routing, page templates, the search and archive, header/menu behaviour, view transitions and browser-local campaign prototypes.
- `motion.js` contains the motion system (tokens, per-route init and cleanup, text splitting, scroll sequences, mobile menu). Motion only runs when GSAP loads and the visitor has not asked for reduced motion; otherwise every element is shown in its final state.
- `grid.js` draws the hero's archive pattern on canvas (corner and step tiles that morph under the pointer; dormant when idle, static under reduced motion).
- `art.js` builds brand artwork from the kit's corner and step modules: campaign illustrations, the Weekly cover concept and small glyphs.
- `style.css` contains brand tokens, the type scale, layout, section identities, view-transition and reduced-motion rules.
- The site uses no merchandise or mockup photography. Hero, section, About, Weekly and Gaming Through Time visuals are drawn in `art.js` from the brand modules.
- `assets/articles/` contains article covers: free-licensed Wikimedia Commons photos (CC BY, CC BY-SA), credited on each article. A story without `coverImage` shows its section's illustration. Optional `coverFit: 'contain'` shows a logo whole instead of cropping it.
- `DESIGN.md` documents the tokens, type, modules and motion rules.
- `content/editorial.js` owns category definitions and the editable article, edition, contact and Story Map records.
- `content/pages.js` contains institutional and campaign copy.
- `assets/brand/` contains the supplied raster identity extracts. Whenever possible, source approved production logos directly from the brand owner.

## Add an article

Add a record to `articles` in `content/editorial.js`. Keep a stable unique `id` and lowercase hyphenated `slug`. The URL is `#article/your-slug`.

| Fields | Expected format |
| --- | --- |
| id, slug, title, subtitle, summary, author | Strings. Use a verified byline. |
| primaryCategory, relatedCategories | One category key and an array of additional keys. Keys are worlds, craft, play, industry and culture. |
| subcategories, tags | Arrays of labels. Match subcategory spelling to the category definitions. |
| contentType | News, Editorial, Analysis, Feature, Industry Report, Indie Spotlight or Interview. |
| publishedAt, updatedAt, readingTime | ISO calendar dates and minutes. updatedAt is optional. |
| coverImage, coverImageAlt, coverWidth, coverHeight | Relative asset path, descriptive alt text and intrinsic dimensions. |
| imageCredit, imageSource | Visible attribution and a source URL. Check usage rights and document permission before inclusion. |
| body | Array of objects with heading and plain-text text. Separate paragraphs with blank lines. Use What Happened?, Why It Matters. and In Between. where appropriate. |
| sources | Array of objects with label and url. |
| relatedArticles | Array of published story slugs. |
| featured, publicationStatus, correctionNote | Boolean, published or draft, and an optional correction explanation. |

Use optimized WebP assets under `assets/articles/`, `assets/weekly/` or `assets/campaigns/` as appropriate. Omit the cover path when unavailable to use the branded illustration. Keep unpublished copy outside the public source tree when it must remain confidential. Draft records are excluded from interface routes and search but static source files are downloadable.

## Add a Weekly issue

Add a record to `issues` with issueId, issueNumber, slug, title, publicationDate (ISO date), description, coverImage and coverImageAlt. Add tableOfContents entries with title and optional articleSlug, and linkedArticles as an array of article slugs. Add pdfUrl only once a real edition PDF is available. Setting status to published exposes the issue at `#issue/your-slug`. The newest edition is promoted automatically.

## Campaigns and contact

Story Map and Rewrite It are browser-local concept prototypes. Input remains in the current view and is neither transmitted nor retained on navigation. Add only approved, consented reflections to storyMapEntries as objects with reflection. Add verified public contact or social URLs to channels as objects with label and url.

## Review, publish and restore

Review the redesign diff before merging to main. The existing GitHub Pages deployment is associated with main. Check the resulting GitHub Actions run and open the original Pages URL after deployment.

The previous successful production commit is `6cf878e47b2c9d8188037bb80c1a6ff007c669b2`. The separately delivered `sai-legacy.bundle` contains complete history and a `live-before-gaming` tag at that commit. Verify with `git bundle verify PATH-TO-BUNDLE`, fetch with `git fetch PATH-TO-BUNDLE refs/tags/live-before-gaming:refs/tags/live-before-gaming`. In a clean rollback branch from current main, run `git restore --source=live-before-gaming --staged --worktree -- .`. Verify the staged tree with `git diff --cached --exit-code live-before-gaming`, commit it and merge that rollback branch into main with approval. Confirm the Pages deployment and live site. This preserves Git history.

## Technical limits

GitHub Pages hosts static files. Hash routes work on direct visits and refresh, but crawlers and social preview bots generally receive only the shared homepage HTML, canonical URL and social card. The sitemap therefore lists the real homepage URL. For individual search indexing or social previews, publish generated standalone article HTML in a future phase. The host-level robots file is controlled at the origin root, outside this project path.
