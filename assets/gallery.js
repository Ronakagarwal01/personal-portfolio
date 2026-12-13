// Keep the original image links usable if a browser can't display a modal.
;(() => {
  const modal = document.createElement('dialog')
  if (!modal.showModal) return

  const icon = (path) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
  modal.className = 'cv-dialog'
  modal.setAttribute('aria-labelledby', 'cv-title')
  modal.setAttribute('aria-describedby', 'cv-description')
  modal.innerHTML = `
    <div class="cv-layout">
      <div class="cv-toolbar">
        <span class="cv-label">Certificate</span>
        <span class="cv-position"></span>
        <button type="button" class="cv-zoom" aria-label="Zoom in" title="Zoom in (+)" aria-controls="cv-stage">
          ${icon('M20 20L16 16M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M7 10.5H14')}
        </button>
        <button type="button" aria-label="Close certificate viewer" class="cv-close" autofocus>
          ${icon('M6 6L18 18M6 18L18 6')}
        </button>
      </div>
      <div class="cv-stage" id="cv-stage" role="group" aria-label="Certificate preview"></div>
      <div class="cv-details" aria-live="polite" aria-atomic="true">
        <h2 id="cv-title"></h2>
        <p id="cv-description"></p>
      </div>
      <div class="cv-controls">
        <a target="_blank" rel="noopener noreferrer" aria-label="Open full size in a new tab">
          Full size ${icon('M6 18L18 6M6 6H18V18')}
        </a>
        <button type="button" class="cv-prev" aria-label="Previous certificate">
          ${icon('M20 12H4M11 5L4 12L11 19')}
        </button>
        <button type="button" class="cv-next" aria-label="Next certificate">
          ${icon('M4 12H20M13 5L20 12L13 19')}
        </button>
      </div>
    </div>`

  const select = (selector) => modal.querySelector(selector)
  const stage = select('.cv-stage')
  const zoom = select('.cv-zoom')
  const galleryLinks = 'a.cert'
  const experienceLinks = '.role a[href^="/certificates/"]'
  const selector = galleryLinks + ', ' + experienceLinks
  let source, items, index, start
  let scale = 1,
    x = 0,
    y = 0

  // Limit movement to the visible image, excluding any letterboxing from object-fit.
  function pan(left, top) {
    const image = stage.querySelector('img')
    if (!image?.naturalWidth) return
    const { clientWidth: w, clientHeight: h, naturalWidth: iw, naturalHeight: ih } = image
    const fit = Math.min(w / iw, h / ih) * scale
    const bound = (value, excess) => {
      const limit = Math.max(0, excess / 2)
      return Math.min(limit, Math.max(-limit, value))
    }
    x = bound(left, iw * fit - w)
    y = bound(top, ih * fit - h)
    image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  }

  function magnify(on, point) {
    if (on && zoom.disabled) return
    stopDrag()
    scale = on ? (stage.clientWidth < 520 ? 2.6 : 2) : 1
    zoom.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in')
    zoom.title = on ? 'Zoom out (-)' : 'Zoom in (+)'
    stage.classList.toggle('cv-magnified', on)
    stage.tabIndex = on ? 0 : -1
    stage.setAttribute(
      'aria-label',
      on ? 'Zoomed certificate. Drag or use arrow keys to pan.' : 'Certificate preview',
    )
    if (!on && document.activeElement === stage) zoom.focus({ preventScroll: true })
    if (!point || !on) return pan(0, 0)
    const box = stage.getBoundingClientRect()
    pan(
      (box.left + box.width / 2 - point.clientX) * scale,
      (box.top + box.height / 2 - point.clientY) * scale,
    )
  }

  new ResizeObserver(() => {
    if (scale > 1) pan(x, y)
  }).observe(stage)

  function show(step) {
    magnify(false)
    zoom.disabled = true
    index = (index + step + items.length) % items.length
    const link = items[index]
    const info = link.matches(galleryLinks)
      ? link
      : [...document.querySelectorAll(galleryLinks)].find((a) => a.href === link.href)
    const image = new Image()
    image.alt = link.querySelector('img')?.alt || 'Certificate'
    image.draggable = false
    image.style.setProperty('--cv-direction', step)
    image.onload = () => {
      if (!stage.contains(image)) return
      zoom.disabled = false
      image.classList.add('cv-ready')
    }
    image.onerror = () => {
      if (stage.contains(image))
        stage.textContent = 'Preview unavailable. Open the full-size image to try again.'
    }
    image.src = link.href
    stage.replaceChildren(image)
    modal.style.setProperty('--cv-progress', (index + 1) / items.length)
    select('.cv-position').textContent = `${index + 1} / ${items.length}`
    select('#cv-title').textContent = info?.querySelector('h3')?.textContent || image.alt
    select('#cv-description').textContent = info?.querySelector('p')?.textContent || ''
    select('.cv-controls a').href = link.href
  }

  function setup() {
    document.body.append(modal)
    for (const link of document.querySelectorAll(selector)) {
      link.setAttribute('aria-haspopup', 'dialog')
      link.addEventListener('click', (event) => {
        if (
          event.defaultPrevented ||
          event.button ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return
        const filter = document.querySelector('.filters button[aria-pressed="true"]')?.textContent.trim()
        // The six-card cutoff is for the page only. The viewer includes every matching item.
        items = link.matches(experienceLinks)
          ? [...document.querySelectorAll(experienceLinks)]
          : [...document.querySelectorAll(galleryLinks)].filter(
              (a) => !filter || filter === 'All' || a.dataset.kind === filter,
            )
        index = items.indexOf(link)
        if (index < 0) return
        event.preventDefault()
        source = link
        for (const button of modal.querySelectorAll('.cv-controls button')) button.hidden = items.length < 2
        show(0)
        modal.showModal()
      })
    }
  }
  select('.cv-prev').onclick = () => show(-1)
  select('.cv-next').onclick = () => show(1)
  zoom.onclick = () => magnify(scale === 1)
  select('.cv-close').onclick = () => modal.close()
  modal.onclick = (event) => {
    if (event.target === modal) modal.close()
  }
  modal.onclose = () => {
    stage.replaceChildren()
    start = null
    source?.focus({ preventScroll: true })
  }
  modal.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const key = event.key
    if (['+', '=', '-', '0'].includes(key)) {
      event.preventDefault()
      magnify(key === '+' || key === '=')
    } else if (event.target === stage && scale > 1 && key.startsWith('Arrow')) {
      event.preventDefault()
      pan(
        x + (key === 'ArrowLeft' ? 64 : key === 'ArrowRight' ? -64 : 0),
        y + (key === 'ArrowUp' ? 64 : key === 'ArrowDown' ? -64 : 0),
      )
    } else if (items.length > 1 && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      event.preventDefault()
      show(key === 'ArrowLeft' ? -1 : 1)
    }
  }
  function stopDrag() {
    start = null
    stage.classList.remove('cv-dragging')
  }
  stage.onpointerdown = (event) => {
    if (!event.isPrimary || event.button) return stopDrag()
    start = { id: event.pointerId, left: event.clientX, top: event.clientY, x, y }
    stage.setPointerCapture(event.pointerId)
  }
  stage.onpointercancel = stopDrag
  stage.onpointermove = (event) => {
    if (start?.id !== event.pointerId || scale === 1) return
    stage.classList.add('cv-dragging')
    pan(start.x + event.clientX - start.left, start.y + event.clientY - start.top)
  }
  stage.onpointerup = (event) => {
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.left
    const dy = event.clientY - start.top
    stopDrag()
    if (Math.hypot(dx, dy) < 6) magnify(scale === 1, event)
    else if (scale === 1 && items.length > 1 && Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5))
      show(dx < 0 ? 1 : -1)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup)
  else setup()
})()
