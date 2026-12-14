// Resolve saved preferences before the browser paints the first frame.
;(() => {
  const root = document.documentElement
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    if (localStorage.getItem('portfolio-theme') === 'dark') root.dataset.theme = 'dark'
    reduced ||= localStorage.getItem('portfolio-motion') === 'off'
    if (!reduced && location.pathname === '/' && !location.hash && !sessionStorage.getItem('ra-intro')) {
      root.dataset.intro = 'play'
      sessionStorage.setItem('ra-intro', '1')
    }
  } catch {}
  if (reduced) root.dataset.motion = 'off'
})()
