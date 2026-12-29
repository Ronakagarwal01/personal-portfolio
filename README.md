# Ronak Agarwal · AI/ML portfolio

[View the live portfolio](https://ronakagarwal.tech/)

I built this site to share my AI projects, internship experience and hackathon work. Try dragging the skills around my portrait or opening a certificate to zoom in. The header lets you pause motion across the site.

[![Ronak Agarwal’s portfolio homepage](docs/portfolio.png)](https://ronakagarwal.tech/)

## [Selected projects](https://ronakagarwal.tech/#work)

| Category | Project | What it does |
| --- | --- | --- |
| Generative AI | [YouTube RAG Assistant](https://github.com/Ronakagarwal01/Youtube_Rag_Assistant) | Answers questions using relevant passages from video transcripts. |
| ML | [CreditWise Loan Approval](https://github.com/Ronakagarwal01/CreditWise---Loan-Approval-System) | Compares three binary classifiers using precision, recall and F1. |
| Clustering | [SmartCart Customer Segmentation](https://github.com/Ronakagarwal01/Smart-Cart-Ecommerce-Customer-Segmentation) | Compares K-means and Ward clustering for 2,236 customers. |
| ML | [Employee Turnover Prediction](https://github.com/Ronakagarwal01/Employee-Turnover-Prediction) | Compares logistic regression models on a held-out test set. |
| ML | [House Price Prediction](https://github.com/Ronakagarwal01/House-Price-Prediction) | Estimates sale prices using linear regression on property features such as lot size, year built and condition. |

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run setup
npm run dev
```

Open the local URL printed by Wrangler. Setup creates a local Worker configuration, generates a random salt for contact form rate limiting and initializes a local D1 database. The existing configuration and salt are preserved on repeat runs.

## How it works

- `assets/index.html` and `assets/style.css` define the responsive portfolio. The browser loads the HTML, CSS and JavaScript directly.
- `assets/orbit.js`, `assets/motion.js` and `assets/project-motion.js` handle gestures, scroll transitions and project previews. They respect reduced motion preferences.
- `assets/appearance.js` restores the theme before first paint. `assets/experience.js` and `assets/experience.css` share page transitions, theme controls and pointer effects across the portfolio and project pages. The RA intro plays once per tab on a direct homepage visit.
- `assets/network.js` draws an interactive 3D neural network in Skills. Drag or use arrow keys to rotate, press Home to reset the angle and select Send signal to trace a pulse. With motion paused, each press highlights a node in the next layer.
- `assets/gallery.js` supports swiping, zooming, panning and keyboard navigation.
- `worker.js` handles the contact form and visit timestamps. `schema.sql` creates the database tables without any visitor records.

The main site runs on [Cloudflare Workers](https://ronakagarwal.tech/) with a [Pages mirror](https://ronakagarwal.pages.dev/). The [original Workers link](https://ronak-agarwal-ai.ronakagarwaloffical.workers.dev/) also works. Both deployments serve the same assets and use the same D1 database. The Pages function in `pages/functions/api/` forwards API requests to the shared handler in `worker.js`.

## Publishing updates

The [XML sitemap](https://ronakagarwal.tech/sitemap.xml) and its plain-text alternative list the homepage, five project case studies and [hackathon results](https://ronakagarwal.tech/hackathons/). Add new standalone pages to both `assets/sitemap.xml` and `assets/sitemap.txt`. Keep the Google verification tag in place for this site. If you publish a fork, replace it with your own tag and update the profile links, sharing metadata, canonical URLs, `robots.txt` and both sitemaps.

The two deployments are independent. Pushing to GitHub alone does not publish changes. For a standalone checkout, put the Pages project name, compatibility date, `pages_build_output_dir` set to `../assets`, and the production D1 binding named `DB` in `pages/wrangler.jsonc`. Keep both production configurations and `private-config.js` out of Git.

From the repository root, deploy both sites with the configured Cloudflare account.

```sh
npx wrangler pages deploy --cwd pages --branch main
npx wrangler deploy --config wrangler.jsonc
```

## Notes and measurement

- [Precision and recall](https://ronakagarwal.tech/notes/precision-recall/) and [RAG retrieval](https://ronakagarwal.tech/notes/rag-retrieval/) accompany the project case studies.
- For databases created before engagement tracking, apply `migrate-engagement.sql` once. Fresh installations use `schema.sql`.
- To review daily counts in D1, run `SELECT day,event,total FROM activity ORDER BY day DESC,event;`. A résumé click measures intent. A contact acceptance records a provider response and does not confirm inbox delivery.
- Visitors can enable Google Analytics in Analytics preferences. Forks should replace the measurement ID and production host in `assets/measure.js`.
Run `node bundle-home.mjs` after editing homepage styles and increment the home.css version in assets/index.html.

Edit `projects.json` and run `node build-projects.mjs` to refresh the cards, project count, detail pages, structured data and both sitemaps.
