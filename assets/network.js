// A perspective projection of four layers. All geometry stays in model space
// until draw time so dragging changes depth, apparent radius and occlusion.
;(() => {
  const canvas = document.querySelector('#network')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const root = document.documentElement
  const trigger = document.querySelector('#signal')
  const layers = [4, 7, 7, 3].map((size, i) =>
    Array.from({ length: size }, (_, j) => ({
      x: (i - 1.5) * 139,
      y: (j - (size - 1) / 2) * (i === 0 || i === 3 ? 45 : 31),
      z: Math.sin(j * 2.2 + i * 1.4) * 43,
      layer: i,
      index: j,
    })),
  )
  const nodes = layers.flat()
  const edges = layers.slice(1).flatMap((layer, i) => layers[i].flatMap((a) => layer.map((b) => [a, b])))
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi))
  let yaw = -0.24,
    pitch = 0.15,
    clock = 0,
    last = 0,
    phase = 0,
    frame = 0,
    visible = false
  let width,
    height,
    scale,
    drag,
    focus,
    flash = false,
    dark,
    paused
  let color
  function sync() {
    dark = root.dataset.theme === 'dark'
    color = dark ? '255,141,93' : '224,75,27'
    paused = root.dataset.motion === 'off'
    flash = false
    last = 0
    schedule()
  }
  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    scale = Math.min(width / 550, height / 274)
    ctx.setTransform(scale * ratio, 0, 0, scale * ratio, canvas.width / 2, canvas.height / 2)
    schedule()
  }
  function disc(x, y, r, fill) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
  }
  function draw(now) {
    frame = 0
    if (!visible || document.hidden || !scale) return
    const dt = last ? Math.min(now - last, 55) : 0
    if (!paused && !drag && dt > 0 && dt < 30) return schedule()
    last = now
    if (!paused && !drag) {
      clock += dt / 1000
      phase += dt / (flash ? 385 : 1150)
      if (phase >= 3.45) {
        phase = 0
        flash = false
      }
    }
    const yAngle = yaw + 0.13 * Math.sin(clock * 0.72)
    const xAngle = pitch + 0.1 * Math.cos(clock * 0.65)
    const cy = Math.cos(yAngle),
      sy = Math.sin(yAngle),
      cx = Math.cos(xAngle),
      sx = Math.sin(xAngle)
    let fit = 1
    for (const n of nodes) {
      const z = n.z * cy - n.x * sy
      n.depth = z * cx + n.y * sx
      n.k = 900 / (900 - n.depth)
      n.u = (n.x * cy + n.z * sy) * n.k
      n.v = (n.y * cx - z * sx) * n.k
      fit = Math.min(fit, height / (2 * scale * (Math.abs(n.v) + 18)))
    }
    // Keep outer neurons visible even when the network is tilted on its side.
    for (const n of nodes) {
      n.u *= fit
      n.v *= fit
      n.k *= Math.sqrt(fit)
    }
    ctx.clearRect(-width / (2 * scale) - 1, -height / (2 * scale) - 1, width / scale + 2, height / scale + 2)
    for (const [a, b] of edges) {
      const hot = a === focus || b === focus
      const t = phase - a.layer
      const pulse = !paused && t >= 0 && t <= 1 && ((a.index + b.index) % 3 === 0 || hot)
      const strength = hot ? 0.75 : pulse ? (flash ? 0.54 : 0.36) : dark ? 0.2 : 0.19
      ctx.strokeStyle = 'rgba(' + color + ',' + strength + ')'
      ctx.lineWidth = (hot ? 1.75 : pulse ? 1.25 : 0.8) * Math.max(1, (1 / scale) * 0.8)
      ctx.beginPath()
      ctx.moveTo(a.u, a.v)
      ctx.lineTo(b.u, b.v)
      ctx.stroke()
      if (pulse) {
        const x = a.u + (b.u - a.u) * t,
          y = a.v + (b.v - a.v) * t
        disc(x, y, 5, 'rgba(' + color + ',.22)')
        disc(x, y, flash ? 3.3 : 2.1, dark ? '#ffd0a5' : '#e9511c')
      }
    }
    for (const n of nodes.sort((a, b) => a.depth - b.depth)) {
      const hot = n === focus || (!paused && Math.abs(n.layer - phase) < 0.21)
      const r = (hot ? 9 : 7.6) * n.k
      const { u, v } = n
      const grad = ctx.createRadialGradient(u - r * 0.35, v - r * 0.45, 0.3, u, v, r)
      const accent = hot || n.layer === 0 || n.layer === 3 || n.index % 3 === 1
      grad.addColorStop(0, accent ? '#fff2cf' : dark ? '#fff' : '#a2998c')
      grad.addColorStop(0.39, accent ? '#ff854e' : dark ? '#f5ead4' : '#484741')
      grad.addColorStop(1, accent ? '#d7380d' : dark ? '#9a9386' : '#171715')
      disc(u, v, r + (hot ? 7 : 3), 'rgba(' + color + ',' + (hot ? 0.23 : 0.1) + ')')
      disc(u, v, r, grad)
    }
    if (!paused && !drag) schedule()
  }
  function send() {
    phase = 0
    flash = true
    if (paused) {
      const layer = focus ? (focus.layer + 1) % layers.length : 0
      focus = layers[layer][Math.floor(layers[layer].length / 2)]
    }
    schedule()
  }
  trigger.addEventListener('click', send)
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return
      yaw = drag.yaw + ((e.clientX - drag.x) * 4) / width
      pitch = clamp(drag.pitch - ((e.clientY - drag.y) * 3) / height, -1, 1)
      focus = null
    } else if (e.pointerType === 'mouse') {
      const x = (e.offsetX - width / 2) / scale,
        y = (e.offsetY - height / 2) / scale
      focus = nodes.findLast((n) => Math.hypot(x - n.u, y - n.v) < 18)
    }
    schedule()
  })
  canvas.addEventListener('pointerleave', () => {
    if (!paused) focus = null
  })
  canvas.addEventListener('pointerup', (e) => {
    if (drag?.id === e.pointerId && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) send()
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
    last = 0
    schedule()
  })
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      send()
      return
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'Home') {
      yaw = -0.24
      pitch = 0.15
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') yaw += e.key === 'ArrowLeft' ? -0.18 : 0.18
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
      pitch = clamp(pitch + (e.key === 'ArrowUp' ? 0.14 : -0.14), -1, 1)
    schedule()
  })
  canvas.hidden = false
  trigger.parentElement.hidden = false
  sync()
  new MutationObserver(sync).observe(root, {
    attributes: true,
    attributeFilter: ['data-motion', 'data-theme'],
  })
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    last = 0
    schedule()
  }).observe(canvas)
  document.addEventListener('visibilitychange', () => {
    last = 0
    schedule()
  })
})()
