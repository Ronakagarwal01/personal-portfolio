;(() => {
  const root = document.documentElement
  const motion = () => root.dataset.motion !== 'off'
  const intro = document.querySelector('.arrival')
  if (intro) {
    const finish = () => {
      delete root.dataset.intro
      intro.remove()
    }
    if (root.dataset.intro !== 'play') finish()
    else {
      intro.addEventListener('animationend', (e) => {
        if (e.target === intro) finish()
      })
      setTimeout(finish, 1200)
    }
  }
  const themeColor = document.querySelector('meta[name="theme-color"]') || document.createElement('meta')
  themeColor.name = 'theme-color'
  if (!themeColor.isConnected) document.head.append(themeColor)
  const toggle = document.createElement('button')
  toggle.className = 'theme-switch'
  toggle.type = 'button'
  toggle.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path class="moon" d="M21 13a9 9 0 0 1-10-10 9.1 9.1 0 1 0 10 10Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/></g></svg>'
  const controls = document.querySelector('.nav-actions')
  if (controls) controls.prepend(toggle)
  else document.querySelector('header')?.append(toggle)

  function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light'
    themeColor.content = dark ? '#151513' : '#f8f7f2'
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    toggle.setAttribute('aria-label', toggle.title)
  }
  setTheme(root.dataset.theme === 'dark')
  toggle.onclick = () => {
    const dark = root.dataset.theme !== 'dark'
    const update = () => {
      setTheme(dark)
      try {
        localStorage.setItem('portfolio-theme', root.dataset.theme)
      } catch {}
    }
    if (!motion() || !document.startViewTransition) return update()
    const rect = toggle.getBoundingClientRect()
    root.style.setProperty(
      '--origin',
      rect.left + rect.width / 2 + 'px ' + (rect.top + rect.height / 2) + 'px',
    )
    root.classList.add('changing-theme')
    const transition = document.startViewTransition(update)
    transition.finished.finally(() => root.classList.remove('changing-theme'))
  }
  addEventListener('storage', (e) => {
    if (e.key === 'portfolio-theme') setTheme(e.newValue === 'dark')
  })
  addEventListener('pageshow', (e) => {
    if (e.persisted) {
      try {
        setTheme(localStorage.getItem('portfolio-theme') === 'dark')
      } catch {}
    }
  })
  const progress = document.createElement('div')
  progress.className = 'read-progress'
  progress.setAttribute('aria-hidden', 'true')
  document.body.append(progress)
  // Home also updates its active section and return-to-top ring in motion.js.
  if (!controls) {
    const sync = () =>
      root.style.setProperty(
        '--progress',
        Math.min(1, Math.max(0, scrollY / Math.max(1, root.scrollHeight - innerHeight))),
      )
    addEventListener('scroll', sync, { passive: true })
    addEventListener('resize', sync)
    new ResizeObserver(sync).observe(document.body)
    sync()
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    media.addEventListener('change', () => {
      let paused = false
      try {
        paused = localStorage.getItem('portfolio-motion') === 'off'
      } catch {}
      root.dataset.motion = media.matches || paused ? 'off' : 'on'
    })
  }

  // Keep the system cursor for precise pointing. Only a decorative ring follows it.
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  const ring = document.createElement('div')
  ring.className = 'cursor-halo'
  ring.setAttribute('aria-hidden', 'true')
  document.body.append(ring)
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    frame = 0,
    active = null,
    box
  function release() {
    active?.style.removeProperty('translate')
    active = null
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    ring.classList.remove('shown')
    release()
  }
  function follow() {
    frame = 0
    px += (x - px) * 0.34
    py += (y - py) * 0.34
    ring.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)'
    if (active) {
      const dx = (x - box.left) / box.width - 0.5
      const dy = (y - box.top) / box.height - 0.5
      active.style.translate =
        Math.max(-6, Math.min(6, dx * 13)) + 'px ' + Math.max(-4, Math.min(4, dy * 9)) + 'px'
    }
    if (Math.abs(px - x) + Math.abs(py - y) > 0.4) frame = requestAnimationFrame(follow)
  }
  document.addEventListener(
    'pointermove',
    (e) => {
      if (
        !motion() ||
        !fine.matches ||
        e.pointerType !== 'mouse' ||
        e.target.closest('input,textarea,dialog,[contenteditable]')
      )
        return reset()
      x = e.clientX
      y = e.clientY
      if (!ring.classList.contains('shown')) {
        px = x
        py = y
        ring.classList.add('shown')
      }
      ring.classList.toggle('over', !!e.target.closest('a,button,summary,canvas'))
      const button = e.target.closest(
        'header .pill,.intro .pill,.profile-shortcuts a,.theme-switch,.ticker-toggle,#message button,#more,.net-tools button,.hero .button,.legal a',
      )
      if (button !== active) {
        release()
        if (button) {
          active = button
          box = button.getBoundingClientRect()
        }
      }
      if (!frame) frame = requestAnimationFrame(follow)
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', reset)
  addEventListener('blur', reset)
  addEventListener('scroll', reset, { passive: true })
  addEventListener('keydown', reset)
  fine.addEventListener('change', reset)
  new MutationObserver(reset).observe(root, { attributes: true, attributeFilter: ['data-motion'] })
})()
