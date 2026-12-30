// Static project pages, cards and crawlable links share one ordered list.
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const projects = JSON.parse(readFileSync('projects.json','utf8'))
const site = 'https://ronakagarwal.tech'
const path = p => '/projects/'+p.slug+'/'
const repo = p => 'https://github.com/Ronakagarwal01/'+p.repo
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const json = data => JSON.stringify(data,null,2).replaceAll('<','\\u003c')
const mark = '<svg class="github-mark" aria-hidden="true" viewBox="0 0 496 512" fill="currentColor"><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"/></svg>'
const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const arrow = icon('M4 12h16m-6-6 6 6-6 6')
const external = icon('M6 18 18 6M7 6h11v11')
const codeButton = p => `<a class="code-link" href="${repo(p)}" target="_blank" rel="noopener noreferrer" aria-label="View code on GitHub for ${esc(p.title)} (new tab)">${mark}View code on GitHub${external}</a>`

function card(p) {
  return `          <article class="card">
            <div class="project-art">
              <a class="project-cover" href="${path(p)}" aria-label="Read about ${esc(p.title)}">
                <img src="/${p.cover}" alt="${esc(p.alt)}" width="1152" height="648" loading="lazy" decoding="async" />
              </a>
            </div>
            <small>${esc(p.topic)}</small>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.summary)}</p>
            <div class="project-actions">
              <a class="case-link" href="${path(p)}" aria-label="View project — ${esc(p.title)}">View project${arrow}</a>
              ${codeButton(p)}
            </div>
          </article>`
}

function page(p, next) {
  const url = site+path(p)
  const title = esc(p.searchTitle || p.title)+' | Ronak Agarwal'
  const description = esc(p.description)
  const share = url+'share.jpg?v=3'
  const author = {'@type':'Person','@id':site+'/#ronak-agarwal', name:'Ronak Agarwal',url:site+'/'}
  const article = {
    '@context':'https://schema.org','@type':'TechArticle','@id':url+'#article',
    mainEntityOfPage:url, url, headline:p.title, description:p.description,
    inLanguage:'en-IN',author,image:share,articleSection:p.topic,
    isPartOf:{'@id':site+'/#website'},
    about:{'@type':'SoftwareSourceCode',name:p.title,programmingLanguage:'Python',codeRepository:repo(p),author}
  }
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>@view-transition { navigation: auto; }</style>
    <script src="/appearance.js?v=1"></script>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="author" content="Ronak Agarwal" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 96x96 192x192" />
    <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Ronak Agarwal" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${share}" />
    <meta property="og:image:alt" content="${esc(p.alt)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${share}" />
    <script type="application/ld+json">
${json(article)}
    </script>
    <link rel="preload" as="font" href="/dm-sans.woff2" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/projects/notes.css" />
    <link rel="stylesheet" href="/experience.css?v=2" />
    <link rel="stylesheet" href="/enhance.css?v=3" />
    <script defer src="/experience.js?v=1"></script>
    <script defer src="/measure.js"></script>
  </head>
  <body class="project-page">
    <header>
      <a class="brand" href="/" aria-label="Ronak Agarwal home">RA<span>.</span></a>
      <a href="/#work">← All projects</a>
    </header>
    <main>
      <article>
        <div class="hero">
          <div>
            <small>${esc(p.topic)}</small>
            <h1>${esc(p.title)}<span>.</span></h1>
            <p>${esc(p.intro)}</p>
            <div class="actions">
              ${codeButton(p)}
              <a class="author" rel="author" href="/#about">By Ronak Agarwal</a>
            </div>
          </div>
          <figure>
            <img src="/${p.cover}" width="1152" height="648" fetchpriority="high" alt="${esc(p.alt)}" />
          </figure>
        </div>
        <dl>
${p.facts.map(([v,label])=>`          <div><dt>${esc(label)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
        </dl>
${p.sections.map(([h,body],i)=>`        <section>
          <h2><small>${String(i+1).padStart(2,'0')}</small>${esc(h)}</h2>
          <p>${esc(body)}${p.reading && i === p.sections.length - 1
            ? ` <a class="author" href="/notes/${p.reading[0]}/">${esc(p.reading[1])} →</a>` : ''}</p>
        </section>`).join('\n')}
      </article>
      <nav aria-label="Project navigation">
        <a href="/#work">← All projects</a>
        <a href="${path(next)}"><small>Next project</small>${esc(next.title)} →</a>
      </nav>
    </main>
  </body>
</html>
`
}

const read = file => readFileSync('assets/'+file,'utf8').replaceAll('\r\n','\n')
const write = (file,text) => writeFileSync('assets/'+file,text)
if (!projects.length || new Set(projects.map(p=>p.slug)).size !== projects.length) throw Error('Check project slugs')
for (const p of projects) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || !/^[\w.-]+$/.test(p.repo)) throw Error(p.slug)
  if (p.reading && (!/^[a-z0-9-]+$/.test(p.reading[0]) || !existsSync('assets/notes/'+p.reading[0]+'/index.html'))) {
    throw Error('Missing reading for '+p.slug)
  }
  for (const asset of ['/'+p.cover,path(p)+'share.jpg']) {
    if (!existsSync('assets'+asset)) throw Error('Missing '+asset)
  }
}

let home = read('index.html')
const update = (pattern, value) => {
  if (!pattern.test(home)) throw Error('Missing homepage section '+pattern)
  home = home.replace(pattern,()=>value)
}
update(/<span id="project-count">\d+(?:<i>\+<\/i>)?<\/span>/,`<span id="project-count">${projects.length}<i>+</i></span>`)
update(/<!-- projects:start -->[\s\S]*?<!-- projects:end -->/,`<!-- projects:start -->
        <div class="project-list">
${projects.map(card).join('\n')}
        </div>
        <!-- projects:end -->`)
const links = ['/hackathons/',...projects.map(path)]
update(/"hasPart": \[[\s\S]*?\]/,`"hasPart": [
${links.map(link=>`              {"@id": "${site}${link}#article"}`).join(',\n')}
            ]`)
write('index.html',home)
projects.forEach((p,i)=>write(path(p).slice(1)+'index.html',page(p,projects[(i+1)%projects.length])))
// Change a date only when that page's content changes, never on every build.
const lastModified = {
  '/': '2026-12-30',
  '/projects/youtube-rag-assistant/': '2026-12-30',
  '/projects/creditwise-loan-approval/': '2026-12-30',
  '/projects/employee-turnover-prediction/': '2026-12-30',
  '/projects/smartcart-customer-segmentation/': '2026-12-29',
  '/notes/precision-recall/': '2026-12-30',
  '/notes/rag-retrieval/': '2026-12-30',
}
const urls = [
  ['/', 'portrait.webp','ronak.jpg'],
  ...projects.map(p=>[path(p),p.cover]),
  ['/hackathons/', 'ace.jpg','tie.jpg','jec.jpg'],
  ['/notes/precision-recall/'], ['/notes/rag-retrieval/']
]
write('sitemap.txt',urls.map(([u])=>site+u).join('\n')+'\n')
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(([u,...images])=>`  <url>
    <loc>${site}${u}</loc>${lastModified[u] ? `\n    <lastmod>${lastModified[u]}</lastmod>` : ''}
${images.map(img=>`    <image:image><image:loc>${site}/${img}</image:loc></image:image>\n`).join('')}  </url>`).join('\n')}
</urlset>
`)
