// The skill badges stay parallel to the screen as they trace an inclined circle.
;(() => {
  const root = document.documentElement
  const portrait = document.querySelector('.portrait')
  const orbit = portrait.querySelector('.orbit')
  const chips = [...orbit.children]
  const turn = portrait.querySelector('.turn')
  const ribbon = document.querySelector('.skill-window')
  const belt = ribbon.querySelector('.skill-belt')
  const tau = 2 * Math.PI
  const running = () => root.dataset.motion === 'on'
  const speed = tau / 37
  let phase = 0.23,
    momentum = 0,
    trackLength = 0,
    shift = 0,
    beltSpeed = 0
  let frame,
    last = 0,
    portraitVisible = false,
    ribbonVisible = false,
    holding = false
  let beltHover = false,
    dragging = false,
    radius = 0,
    height = 0,
    perspective = 0

  function measure() {
    const width = portrait.clientWidth
    radius = Math.min(
      width * 0.39,
      (width - Math.max(...chips.map((el) => el.firstElementChild.offsetWidth)) * 1.04) / 2 + 1,
    )
    height = Math.min(width * 0.388, portrait.clientHeight * 0.423)
    perspective = width * 1.6
    orbit.style.perspective = perspective + 'px'
    const next = belt.firstElementChild.getBoundingClientRect().width
    if (trackLength && next) shift *= next / trackLength
    trackLength = next
    paintOrbit()
    paintBelt()
  }
  function paintOrbit() {
    for (let i = 0; i < chips.length; i++) {
      const a = phase + (tau * i) / chips.length
      const depth = -Math.cos(a) * 0.082 * perspective
      // Compensate for perspective in screen space so the path never clips an edge.
      const w = 1 - depth / perspective
      chips[i].style.transform =
        'translate3d(' + Math.sin(a) * radius * w + 'px,' + -Math.cos(a) * height * w + 'px,' + depth + 'px)'
    }
  }
  function paintBelt() {
    if (!trackLength) return
    shift = ((shift % trackLength) + trackLength) % trackLength
    belt.style.transform = 'translate3d(' + -shift + 'px,0,0)'
  }
  function tick(now) {
    frame = 0
    if (!running() || document.hidden || !(portraitVisible || ribbonVisible)) {
      last = 0
      return
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (portraitVisible && !dragging) {
      phase = (phase + (speed + momentum) * dt) % tau
      momentum *= Math.exp(-dt * 2.7)
      paintOrbit()
    }
    if (
      ribbonVisible &&
      !holding &&
      (!beltHover || Math.abs(beltSpeed) > 4) &&
      !ribbon.matches(':focus-visible')
    ) {
      shift += (beltSpeed + (beltHover ? 0 : 44)) * dt
      beltSpeed *= Math.exp(-dt * 4)
      paintBelt()
    }
    wake()
  }
  function wake() {
    if (frame || document.hidden || !running()) return
    if (
      (portraitVisible && !dragging) ||
      (ribbonVisible &&
        !holding &&
        (!beltHover || Math.abs(beltSpeed) > 4) &&
        !ribbon.matches(':focus-visible'))
    )
      frame = requestAnimationFrame(tick)
    else last = 0
  }
  function sync() {
    last = 0
    turn.hidden = !running()
    if (!running()) {
      momentum = beltSpeed = 0
      dragging = holding = false
    }
    wake()
  }
  // Pointer capture starts only on a horizontal gesture so native vertical scrolling wins.
  function track(node, move, end) {
    let state
    node.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || (node === turn && !running())) return
      state = { x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false }
      node.setPointerCapture(e.pointerId)
    })
    node.addEventListener('pointermove', (e) => {
      if (!state || !e.isPrimary) return
      const dx = e.clientX - state.x
      if (!state.moved) {
        if (Math.abs(dx) < 5) return
        if (Math.abs(dx) < Math.abs(e.clientY - state.y)) {
          state = null
          return
        }
        state.moved = true
        node.classList.add('dragging')
      }
      move(dx, Math.max(9, e.timeStamp - state.time))
      state.x = e.clientX
      state.time = e.timeStamp
    })
    function release(e) {
      if (!state || !e.isPrimary) return
      if (state.moved) end(e.type !== 'pointerup' || e.timeStamp - state.time > 110)
      else if (node === turn && e.type === 'pointerup' && Math.abs(state.y - e.clientY) < 8) boost()
      node.classList.remove('dragging')
      state = null
      wake()
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      node.addEventListener(type, release)
  }
  const clamp = (v, n) => Math.max(-n, Math.min(n, v))
  function boost() {
    if (!running()) return
    momentum = 4.1
    wake()
  }
  turn.addEventListener('click', (e) => {
    if (e.detail === 0) boost()
  })
  turn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      momentum = e.key === 'ArrowRight' ? 2.75 : -2.75
      wake()
    }
  })
  track(
    turn,
    (dx, dt) => {
      dragging = true
      const step = dx / Math.max(radius, 80)
      phase += step
      momentum = clamp((step * 1000) / dt, 5)
      paintOrbit()
    },
    (stop) => {
      dragging = false
      if (stop) momentum = 0
    },
  )
  track(
    ribbon,
    (dx, dt) => {
      holding = true
      shift -= dx
      beltSpeed = clamp((-dx * 1000) / dt, 1350)
      paintBelt()
    },
    (stop) => {
      holding = false
      if (stop) beltSpeed = 0
    },
  )
  ribbon.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') beltHover = true
  })
  ribbon.addEventListener('pointerleave', () => {
    beltHover = false
    wake()
  })
  ribbon.addEventListener('blur', wake)
  ribbon.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
    e.preventDefault()
    shift += e.key === 'ArrowRight' ? 155 : -155
    paintBelt()
  })
  const visible = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === portrait) portraitVisible = entry.isIntersecting
      else ribbonVisible = entry.isIntersecting
    }
    wake()
  })
  visible.observe(portrait)
  visible.observe(ribbon)
  const sizing = new ResizeObserver(measure)
  sizing.observe(portrait)
  sizing.observe(belt.firstElementChild)
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] })
  document.addEventListener('visibilitychange', sync)
  document.fonts.ready.then(measure)
  portrait.classList.add('interactive')
  measure()
  sync()
})()
