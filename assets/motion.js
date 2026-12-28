try {
  if (!sessionStorage.visited)
    fetch('/api/visit', { method: 'POST', body: 'yes' })
      .then((r) => {
        if (r.ok) sessionStorage.visited = '1'
      })
      .catch(() => {})
} catch {}

;(() => {
  const one = (selector) => document.querySelector(selector)
  const all = (selector) => [...document.querySelectorAll(selector)]
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width: 760px)')
  const toggle = one('.ticker-toggle')
  const animated = () => root.dataset.motion !== 'off'
  const ease = 'cubic-bezier(.2,.75,.25,1)'
  const inFlight = new Set()
  function play(node, frames, duration, delay = 0) {
    if (!animated() || !node?.animate) return
    const animation = node.animate(frames, { duration, delay, easing: ease, fill: 'backwards' })
    inFlight.add(animation)
    animation.onfinish = animation.oncancel = () => inFlight.delete(animation)
  }

  // Honour the OS setting until the visitor chooses a preference.
  let preference
  try {
    preference = localStorage.getItem('portfolio-motion')
  } catch {}
  function setMotion(on) {
    root.dataset.motion = on ? 'on' : 'off'
    const label = on ? 'Pause animations' : 'Play animations'
    toggle.title = label
    toggle.setAttribute('aria-label', label)
    if (!on) {
      for (const animation of inFlight) animation.finish()
      all('.portrait,.card').forEach((node) => node.removeAttribute('style'))
    }
  }
  setMotion(!reduced.matches && preference !== 'off')
  reduced.addEventListener('change', () => setMotion(!reduced.matches && preference !== 'off'))
  toggle.onclick = () => {
    preference = animated() ? 'off' : 'on'
    setMotion(preference === 'on')
    try {
      localStorage.setItem('portfolio-motion', preference)
    } catch {}
  }

  const groups = all('.skill-group')
  function arrangeSkills() {
    groups.forEach((group, i) => {
      group.open = !compact.matches || i === 0
    })
  }
  arrangeSkills()
  compact.addEventListener('change', arrangeSkills)

  const menu = one('#menu'),
    nav = one('#links'),
    links = all('#links a')
  function menuOpen(open) {
    nav.classList.toggle('open', open)
    menu.setAttribute('aria-expanded', String(open))
    menu.querySelector('span').textContent = open ? 'Close' : 'Menu'
    if (open) {
      links[0].focus({ preventScroll: true })
      links.forEach((link, i) =>
        play(
          link,
          [
            { opacity: 0.2, translate: '0 -7px' },
            { opacity: 1, translate: 'none' },
          ],
          290,
          25 * i,
        ),
      )
    }
  }
  menu.onclick = () => menuOpen(!nav.classList.contains('open'))
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !menu.contains(e.target)) menuOpen(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menuOpen(false)
      menu.focus({ preventScroll: true })
    }
  })
  document.addEventListener('focusin', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menu.contains(e.target)) menuOpen(false)
  })
  matchMedia('(max-width:1000px)').addEventListener('change', () => menuOpen(false))

  const cards = all('.cert'),
    buttons = all('.filters button'),
    more = one('#more')
  function filter(category, expanded = false) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.trim() === category)))
    cards.forEach((card, i) => {
      card.hidden = category === 'All' ? !expanded && i >= 6 : card.dataset.kind !== category
    })
    more.hidden = category !== 'All' || cards.length <= 6
    more.textContent = expanded ? 'Show fewer ↑' : 'Show all ' + cards.length + ' certificates ↓'
    more.setAttribute('aria-expanded', String(expanded))
  }
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        if (b.getAttribute('aria-pressed') === 'true' && more.getAttribute('aria-expanded') !== 'true') return
        filter(b.textContent.trim())
        let i = 0
        for (const card of cards) {
          if (card.hidden || card.getBoundingClientRect().top > innerHeight) continue
          reveal.unobserve(card)
          play(
            card,
            [
              { opacity: 0.18, scale: 0.96, translate: '0 14px' },
              { opacity: 1, scale: 1, translate: '0 0' },
            ],
            410,
            Math.min(i++, 4) * 45,
          )
        }
      }),
  )
  more.onclick = () => {
    const collapse = more.getAttribute('aria-expanded') === 'true'
    filter('All', !collapse)
    if (collapse) {
      buttons[0].focus({ preventScroll: true })
      one('#certificates').scrollIntoView()
    } else cards[6]?.focus({ preventScroll: true })
  }
  filter('All')

  const form = one('#message'),
    send = form.querySelector('button'),
    status = form.querySelector('[role=status]')
  let lastSent, lastSentAt
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (send.disabled) return
    const data = Object.fromEntries(new FormData(form))
    if (data.website) return
    delete data.website
    if (Object.values(data).some((value) => !value.trim())) {
      status.textContent = 'Please complete all four fields.'
      return
    }
    if (lastSent === JSON.stringify(data) && Date.now() - lastSentAt < 600000) {
      status.textContent = 'This message was already submitted.'
      return
    }
    send.disabled = true
    status.textContent = 'Sending…'
    try {
      const r = await fetch('/api/message', {
          signal: AbortSignal.timeout(20000),
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Contact-Version': '2' },
        body: JSON.stringify(data),
      })
      const response = await r.json().catch(() => null)
      let accepted = r.ok && response === true
      // If the relay failed, submit from the visitor's browser after server validation.
      if (r.status === 202 && response?.receipt) {
        try {
          const fallback = await fetch('https://formsubmit.co/ajax/ronakagarwal9772@gmail.com', {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: data.sender, email: data.email, subject: data.subject, message: data.body,
              _subject: '[Portfolio] ' + data.subject, _captcha: 'false',
            }),
            signal: AbortSignal.timeout(15000),
          })
          const result = await fallback.json()
          accepted = fallback.ok && (result.success === true || result.success === 'true')
        } catch { /* Keep the draft and offer direct email below. */ }
      }
      if (accepted) {
        if (response?.receipt) fetch('/api/receipt', {method:'POST',body:response.receipt,keepalive:true}).catch(()=>{})
        window.dispatchEvent(new Event('contact-accepted'))
        lastSent = JSON.stringify(data)
        lastSentAt = Date.now()
        status.textContent = 'Thanks! Your message was sent for email delivery.'
        play(
          send.querySelector('svg'),
          [
            { transform: 'translate(0,0)', opacity: 1 },
            { transform: 'translate(22px,-12px)', opacity: 0, offset: 0.46 },
            { transform: 'translate(-18px,10px)', opacity: 0, offset: 0.48 },
            { transform: 'translate(0,0)', opacity: 1 },
          ],
          650,
        )
        play(
          status,
          [
            { opacity: 0, translate: '0 -5px' },
            { opacity: 1, translate: 'none' },
          ],
          420,
        )
        play(
          one('.flight g'),
          [
            { transform: 'translate(0,0)', opacity: 1 },
            { transform: 'translate(64px,-45px)', opacity: 0, offset: 0.44 },
            { transform: 'translate(-110px,76px)', opacity: 0, offset: 0.45 },
            { transform: 'translate(0,0)', opacity: 1 },
          ],
          1150,
        )
        form.reset()
      } else if ([202,503,429].includes(r.status)) {
        const direct = document.createElement('a')
        direct.href = 'mailto:ronakagarwal9772@gmail.com?subject=' + encodeURIComponent(data.subject) +
          '&body=' + encodeURIComponent(data.body + '\n\n' + data.sender + ' (' + data.email + ')')
        direct.textContent = 'Email Ronak directly'
        direct.style.textDecoration = 'underline'
        const seconds = Number(r.headers.get('Retry-After')) || 30
        status.replaceChildren(r.status === 429
          ? `Please try again in ${seconds} seconds or `
          : 'Message saved. Email not confirmed. Retry in 30 seconds or ', direct)
      } else
        status.textContent =
          r.status === 400
              ? 'Check your details and try again.'
              : 'Could not send. Please try again or email me.'
    } catch {
      status.textContent = 'Could not send. Please try again or email me.'
    } finally {
      send.disabled = false
    }
  }

  // Keep mailto and copying the address as two distinct actions.
  const email = one('.detail[href^="mailto:"]')
  if (navigator.clipboard?.writeText) {
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'copy-email'
    copy.title = 'Copy email address'
    copy.setAttribute('aria-label', copy.title)
    copy.innerHTML =
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></g><path d="m4 13 5 5L20 6"/></svg><span aria-live="polite"></span>'
    const container = document.createElement('div')
    container.className = 'email-row'
    email.before(container)
    container.append(email, copy)
    let timeout
    copy.onclick = async () => {
      const note = copy.querySelector('span')
      clearTimeout(timeout)
      try {
        await navigator.clipboard.writeText(email.getAttribute('href').slice(7))
        note.textContent = 'Copied'
        copy.classList.add('copied')
      } catch {
        note.textContent = 'Select the address to copy'
        const range = document.createRange()
        range.selectNodeContents(email.querySelector('span').lastChild)
        const selected = window.getSelection()
        selected.removeAllRanges()
        selected.addRange(range)
      }
      play(
        note,
        [
          { opacity: 0, translate: '0 5px' },
          { opacity: 1, translate: '0 0' },
        ],
        240,
      )
      timeout = setTimeout(() => {
        note.textContent = ''
        copy.classList.remove('copied')
      }, 2000)
    }
  }

  // Navigation track follows the pointer or the active section.
  const wide = matchMedia('(min-width:1001px)')
  let preview
  function indicate(link) {
    if (!wide.matches || !link) return
    nav.style.setProperty('--tab-x', link.offsetLeft + 'px')
    nav.style.setProperty('--tab-width', link.offsetWidth + 'px')
    nav.classList.add('ready')
  }
  links.forEach((link) =>
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        preview = link
        indicate(link)
      }
    }),
  )
  nav.addEventListener('pointerleave', () => {
    preview = null
    indicate(links[previous])
  })
  new ResizeObserver(() => indicate(preview || links[previous])).observe(nav)
  const topLink = one('.legal a').cloneNode(true)
  topLink.className = 'top-float'
  topLink.insertAdjacentHTML(
    'afterbegin',
    '<svg class="reading" viewBox="0 0 44 44" aria-hidden="true"><circle pathLength="1" cx="22" cy="22" r="20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="1"/></svg>',
  )
  const meter = topLink.querySelector('circle')
  document.body.append(topLink)
  let lastY = scrollY
  // One scroll pass updates the progress strip and current chapter.
  const sections = links.map((a) => one(a.hash))
  let previous = -1,
    queued = false
  function scrollFrame() {
    queued = false
    const distance = Math.max(1, root.scrollHeight - innerHeight)
    const current = sections.findLastIndex(
      (section) => section.getBoundingClientRect().top <= Math.max(110, innerHeight * 0.24),
    )
    if (current !== previous) {
      links[previous]?.removeAttribute('aria-current')
      links[current]?.setAttribute('aria-current', 'location')
      previous = current
      indicate(preview || links[current])
    }
    const fraction = Math.min(1, Math.max(0, scrollY / distance))
    root.style.setProperty('--progress', fraction)
    meter.style.strokeDashoffset = String(1 - fraction)
    if (scrollY < innerHeight * 0.88 || distance - scrollY < 115) topLink.classList.remove('visible')
    else if (Math.abs(lastY - scrollY) > 2 || wide.matches)
      topLink.classList.toggle('visible', scrollY < lastY || innerWidth >= 1240)
    lastY = scrollY
  }
  const update = () => {
    if (!queued) requestAnimationFrame(scrollFrame)
    queued = true
  }
  addEventListener('scroll', update, { passive: true })
  addEventListener('resize', update)
  new ResizeObserver(update).observe(document.body)
  scrollFrame()

  const hero = one('article')
  const visibility = new IntersectionObserver((entries) =>
    entries.forEach((entry) => {
      entry.target.classList.toggle('offscreen', !entry.isIntersecting)
    }),
  )
  visibility.observe(hero)
  visibility.observe(one('.ticker'))
  visibility.observe(one('.flight'))

  const rise = [
    { opacity: 0, translate: '0 18px' },
    { opacity: 1, translate: '0 0' },
  ]

  // Keep the final numbers in the document and roll the digits up to them.
  function rollCounts() {
    for (const [index, item] of all('.totals a').entries()) {
      const value = item.querySelector('span')
      const digits = value.firstChild
      const n = Number(digits.data)
      if (!Number.isInteger(n)) continue
      item.setAttribute('aria-label', value.textContent + ' ' + item.lastChild.textContent.trim())
      const roll = document.createElement('b')
      roll.className = 'roll'
      roll.setAttribute('aria-hidden', 'true')
      const reel = document.createElement('span')
      const steps = Math.min(n, 8)
      reel.dataset.tally = Array.from({ length: steps }, (_, i) => Math.floor((n * i) / steps)).join('\n')
      digits.replaceWith(roll)
      roll.append(reel)
      reel.append(digits)
      play(
        reel,
        [{ translate: '0 ' + steps * 100 + '%' }, { translate: '0 0' }],
        1000 + 100 * index,
        470 + 60 * index,
      )
    }
  }
  if (animated() && (!location.hash || location.hash === '#home')) {
    play(one('.intro>.eyebrow'), rise, 470)
    for (const [i, line] of all('h1>span').entries()) {
      play(
        line,
        [
          {
            opacity: 0,
            transform: 'perspective(720px) translateY(36%) rotateX(-36deg)',
            clipPath: 'inset(-50% -70% 95% -20%)',
          },
          {
            opacity: 1,
            transform: 'perspective(720px) translateY(0) rotateX(0)',
            clipPath: 'inset(-50% -70% -40% -20%)',
          },
        ],
        780,
        70 + i * 110,
      )
    }
    all('.intro>p,.actions>.pill,.profile-shortcuts a,.quick-contact,.totals a')
      .filter((node) => node.offsetWidth)
      .forEach((node, i) => play(node, rise, 520, 210 + i * 48))
    rollCounts()
    play(
      one('.headshot'),
      [
        { opacity: 0.32, scale: 0.86, clipPath: 'circle(22%)' },
        { opacity: 1, scale: 1, clipPath: 'circle(72%)' },
      ],
      850,
    )
    play(
      one('.ring'),
      [
        { scale: 0.74, rotate: '-18deg', opacity: 0 },
        { scale: 1, rotate: '0deg', opacity: 1 },
      ],
      1100,
      90,
    )
    all('.orbit em').forEach((chip, i) =>
      play(
        chip,
        [
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1.075, offset: 0.68 },
          { opacity: 1, scale: 1 },
        ],
        610,
        155 + i * 78,
      ),
    )
  }

  // Each chapter uses a transition suited to the content.
  const reveal = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue
        reveal.unobserve(target)
        if (!animated() || boundingClientRect.bottom < 0 || boundingClientRect.top < -60) continue
        const delay = Math.min(index++, 3) * 58
        if (target.matches('.eyebrow')) {
          play(
            target,
            [
              { translate: '-15px 0', opacity: 0 },
              { translate: '0 0', opacity: 1 },
            ],
            495,
          )
          continue
        }
        if (target.matches('h2')) {
          play(
            target,
            [
              { translate: '0 24px', opacity: 0.05, clipPath: 'inset(0 0 90% -10%)' },
              { translate: '0 0', opacity: 1, clipPath: 'inset(-12% -10% -20% -10%)' },
            ],
            690,
            55,
          )
          play(target.querySelector('i'), [{ opacity: 0 }, { opacity: 1 }], 280, 400)
          continue
        }
        if (target.matches('.bio p')) {
          target
            .querySelectorAll('strong')
            .forEach((text, i) =>
              play(
                text,
                [{ backgroundSize: '0% 36%' }, { backgroundSize: '100% 36%' }],
                630,
                delay + 220 + i * 190,
              ),
            )
        }
        if (target.matches('.education li')) {
          target.parentElement.classList.add('arrived')
          play(
            target,
            [
              { translate: '15px 0', opacity: 0 },
              { translate: '0 0', opacity: 1 },
            ],
            640,
            delay,
          )
          continue
        }
        if (target.matches('.project-heading')) {
          play(target, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 720, delay)
          play(
            target.querySelector('svg'),
            [
              { rotate: '-30deg', scale: 0.7 },
              { rotate: '0deg', scale: 1 },
            ],
            580,
            delay,
          )
          continue
        }
        if (target.matches('.project-feature')) {
          play(target, rise, 640, delay)
          play(
            target.querySelector('.project-cover'),
            [
              { translate: '0 16%', rotate: '-4deg', scale: 0.87, opacity: 0 },
              { translate: '0 0', rotate: '0deg', scale: 1, opacity: 1 },
            ],
            860,
            delay + 85,
          )
          target
            .querySelectorAll('.project-stack li, h3, p')
            .forEach((node, i) => play(node, rise, 490, delay + 75 + i * 62))
          continue
        }
        if (target.matches('.card,.milestone')) {
          play(target, rise, 585, delay)
          const cover = target.querySelector('div')
          play(cover, [{ clipPath: 'inset(0 0 88% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 750, delay)
          if (target.matches('.milestone'))
            play(cover.querySelector('img'), [{ scale: 1.13 }, { scale: 1 }], 1060, delay)
          continue
        }
        if (target.matches('.role')) {
          play(
            target.querySelector('a'),
            [
              { opacity: 0, rotate: '-6deg', scale: 0.93 },
              { opacity: 1, rotate: '0deg', scale: 1 },
            ],
            725,
            delay + 125,
          )
        }
        if (target.matches('.skill-group')) {
          play(
            target.querySelector('h3 svg'),
            [
              { rotate: '-40deg', scale: 0.5 },
              { rotate: '0deg', scale: 1 },
            ],
            630,
            delay + 90,
          )
        }
        if (target.matches('.cert')) {
          play(
            target,
            [
              { opacity: 0, scale: 0.97, translate: '0 16px' },
              { opacity: 1, scale: 1, translate: '0 0' },
            ],
            575,
            delay,
          )
          continue
        }
        if (target.matches('.panels>div,footer>div')) {
          target
            .querySelectorAll('.social a')
            .forEach((link, i) => play(link, rise, 490, delay + 70 + i * 55))
        }
        play(target, rise, 545, delay)
      }
    },
    { threshold: 0.015 },
  )
  all(
    'section>.eyebrow,section>h2,.skill-intro h2,.skill-intro .eyebrow,.bio h3,.bio>div>p,.bio dl,.education li,.role,.project-heading,.card,.skill-group,.milestone,.cert,.filters,.panels>*,footer>div',
  ).forEach((node) => reveal.observe(node))

  // Small pointer-based depth changes never shift the click targets on touch screens.
  all('.portrait,.card').forEach((node) => {
    let frame
    node.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !animated()) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!animated()) return
        const box = node.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width - 0.5
        const y = (event.clientY - box.top) / box.height - 0.5
        if (node.matches('.portrait')) {
          node.style.setProperty('--dx', x * 7 + 'px')
          node.style.setProperty('--dy', y * 7 + 'px')
        } else {
          const tilt = node.matches('.project-feature') ? 0.35 : 1
          node.style.setProperty('--rx', -y * 6 * tilt + 'deg')
          node.style.setProperty('--ry', x * 7 * tilt + 'deg')
        }
      })
    })
    node.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame)
      node.removeAttribute('style')
    })
  })
})()
