// The viewBox of each overlay is the original preview's coordinate system.
;(() => {
  const previews = {
    'house-price.svg': () => `
      <path class="pm-prices" fill="none" stroke="#ebfffd" stroke-width="7" stroke-linecap="round"
        stroke-linejoin="round" pathLength="1"
        d="M701 426.8L738 424L775 446L812 427.6L849 433.36L886 412.4L923 396.4L960 394L997 345.2L1034 303.6L1071 272.4"/>
      <circle class="pm-estimate" cx="1071" cy="272.4" r="13" fill="none" stroke="#76efd4" stroke-width="2.5"/>
    `,
    'video-search.svg': () => `<circle cx="310" cy="373" r="11" fill="#ff5237" class="pm-estimate"/>`,
    'movie.webp': () => `
      <defs>
        <linearGradient id="pm-sheen" x1="0" y1="1" x2=".85" y2="0">
          <stop stop-color="#fff0d8" stop-opacity=".28"/>
          <stop offset=".65" stop-color="#fff0d8" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="pm-recommend">
        <rect x="21" y="442" width="279" height="198" rx="4" fill="url(#pm-sheen)" stroke="#ffcb94" stroke-width="5"/>
        <path d="M21 479V442H58M263 640H300V603" stroke-width="7" stroke-linecap="round" stroke="#fff5de" fill="none"/>
      </g>
    `,
  }

  const visibility = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('pm-active', isIntersecting)
  })
  // The tablet layout letterboxes rather than crops. Keep both layers registered.
  function fit(image, layer) {
    const mode = getComputedStyle(image).objectFit === 'cover' ? 'slice' : 'meet'
    layer.setAttribute('preserveAspectRatio', 'xMidYMid ' + mode)
  }
  const sizing = new ResizeObserver((entries) => {
    for (const { target } of entries) fit(target, target.nextElementSibling)
  })

  function attach(image, preview) {
    if (!image.naturalWidth || image.parentNode.querySelector('.pm-overlay')) return
    const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    layer.classList.add('pm-overlay')
    layer.setAttribute('viewBox', '0 0 ' + image.naturalWidth + ' ' + image.naturalHeight)
    layer.setAttribute('aria-hidden', 'true')
    layer.setAttribute('focusable', 'false')
    layer.innerHTML = preview()
    image.after(layer)
    fit(image, layer)
    sizing.observe(image)
    visibility.observe(image.parentNode)
  }
  for (const image of document.querySelectorAll('#work .project-cover img')) {
    const preview = previews[new URL(image.src).pathname.split('/').pop()]
    if (!preview) continue
    if (image.complete) attach(image, preview)
    else image.addEventListener('load', () => attach(image, preview), { once: true })
  }
})()
