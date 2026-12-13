# Ronak Agarwal · AI/ML portfolio

[View the live portfolio](https://ronak-agarwal-ai.ronakagarwaloffical.workers.dev/)

I built this site to share my AI projects, internship experience and hackathon work. Try dragging the skills around my portrait or opening a certificate to zoom in. The header lets you pause motion across the site.

[![Ronak Agarwal’s portfolio homepage](docs/portfolio.png)](https://ronak-agarwal-ai.ronakagarwaloffical.workers.dev/)

## Featured projects

| Project | What it does |
| --- | --- |
| [House Price Prediction](https://github.com/Ronakagarwal01/House-Price-Prediction) | Estimates sale prices using linear regression on property features such as lot size, year built and condition. |
| [YouTube RAG Assistant](https://github.com/Ronakagarwal01/Youtube_Rag_Assistant) | Answers questions using relevant passages from video transcripts. |
| [Movie Recommendation System](https://github.com/Ronakagarwal01/Movie-recommender-system) | Compares movie features using cosine similarity and displays matching posters. |
| [n8n Feedback Automation](https://github.com/Ronakagarwal01/N8N_first_workflow_google_sheet) | Processes customer feedback, assigns discounts and records results in Google Sheets. |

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
- `assets/gallery.js` supports swiping, zooming, panning and keyboard navigation.
- `worker.js` handles the contact form and visit timestamps. `schema.sql` creates the database tables without any visitor records.

The public site runs on Cloudflare Workers. The local configuration uses a placeholder D1 database ID. Production configuration, private values and database contents stay out of Git.
