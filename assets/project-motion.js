// The viewBox of each overlay is the original preview's coordinate system.
;(() => {
  const previews = {
    'house-price.svg': () => `
      <path class="pm-prices" fill="none" stroke="#ebfffd" stroke-width="7" stroke-linecap="round"
        stroke-linejoin="round" pathLength="1"
        d="M701 426.8L738 424L775 446L812 427.6L849 433.36L886 412.4L923 396.4L960 394L997 345.2L1034 303.6L1071 272.4"/>
      <circle class="pm-estimate" cx="1071" cy="272.4" r="13" fill="none" stroke="#76efd4" stroke-width="2.5"/>
    `,
    'youtube.webp': () => {
      // Highlight the actual waveform, keeping the original video timestamp fixed.
      const amplitudes = [
        2, 3, 4, 9, 7, 7, 13, 8, 6, 3, 4, 6, 13, 21, 30, 25, 14, 8, 13, 7, 3, 4, 5, 12, 22, 15, 8, 5, 4, 4, 4,
        4, 3, 6, 10, 15, 11, 7, 5, 3, 5, 8, 15, 21, 15, 8, 5, 4, 4, 8, 5, 4, 3, 2, 2, 2, 2, 2,
      ]
      const bars = amplitudes
        .map((height, i) => 'M' + (47 + i * 10.36).toFixed(1) + ' 582v' + height + 'v-' + height * 2)
        .join('')
      return `
        <defs>
          <mask id="pm-audio" maskUnits="userSpaceOnUse" x="40" y="546" width="610" height="75">
            <path d="${bars}" stroke="white" stroke-width="6" stroke-linecap="round" fill="none"/>
          </mask>
          <linearGradient id="pm-beam">
            <stop stop-color="#20d4eb" stop-opacity="0"/>
            <stop offset=".7" stop-color="#24dfff"/>
            <stop offset="1" stop-color="#9bfaff"/>
          </linearGradient>
        </defs>
        <g mask="url(#pm-audio)">
          <rect class="pm-scan" x="-150" y="548" width="190" height="70" fill="url(#pm-beam)"/>
        </g>
        <circle class="pm-ping" cx="174" cy="405" r="14" fill="none" stroke="#ff4343" stroke-width="5"/>
        <rect class="pm-cue" x="740" y="327" width="82" height="35" rx="11" fill="none" stroke="#ffc5b5" stroke-width="4"/>
      `
    },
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
    'workflow.webp': () => `
      <defs>
        <clipPath id="pm-wire">
          <rect x="327" y="330" width="86" height="35"/>
          <rect x="485" y="256" width="110" height="94"/>
          <rect x="667" y="256" width="98" height="109"/>
          <rect x="838" y="334" width="68" height="26"/>
        </clipPath>
      </defs>
      <g fill="none" clip-path="url(#pm-wire)" stroke-linecap="round">
        <path id="pm-route" d="M327 347H412L485 335C539 335 540 274 594 274H668C719 274 714 347 764 347H906"/>
        <use href="#pm-route" class="pm-signal" stroke="#4dffa9" opacity=".31" stroke-width="13"/>
        <use href="#pm-route" class="pm-signal" stroke="#adffda" stroke-width="5"/>
      </g>
      <g fill="none" stroke="#75ffbc" stroke-width="3.5">
        <rect class="pm-node" style="--arrival:.54s" x="413" y="312" width="72" height="71" rx="6"/>
        <rect class="pm-node" style="--arrival:1.96s" x="595" y="239" width="72" height="71" rx="6"/>
        <rect class="pm-node" style="--arrival:3.23s" x="765" y="312" width="72" height="71" rx="6"/>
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
