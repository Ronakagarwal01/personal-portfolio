;(() => {
  const id = 'G-7TYGYJX5EE'
  const production = location.hostname === 'ronakagarwal.tech'
  const privacy = navigator.globalPrivacyControl || navigator.doNotTrack === '1'
  const pref = 'ra-measurement'
  let choice
  try { choice = localStorage.getItem(pref) } catch {}
  function enable() {
    if (!production || privacy || window.gtag) return
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    gtag('js',new Date())
    gtag('config',id,{page_location:location.origin+location.pathname,page_referrer:'',
      allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:7776000})
    const js = document.createElement('script')
    js.async = true
    js.src = 'https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(js)
  }
  if (choice === 'yes') enable()
  const settings = document.createElement('details')
  settings.className = 'ra-privacy'
  settings.innerHTML = '<summary>Analytics preferences</summary><p>Ronak counts link clicks by day without storing visitor identifiers in those counts. Optional Google Analytics uses cookies to measure page views and clicks. Contact fields are excluded. <a href="https://policies.google.com/privacy">Google privacy policy</a></p><button type="button">Allow Analytics</button> <button type="button">Decline</button> <span role="status"></span>'
  const footer = document.querySelector('footer')
  if (footer) footer.after(settings)
  else (document.querySelector('main') || document.body).append(settings)
  const [yes,no] = settings.querySelectorAll('button')
  const label = settings.querySelector('span')
  function show() {
    label.textContent = privacy ? 'Browser privacy request respected.' : choice==='yes' ? 'Google Analytics on' : 'Google Analytics off'
    yes.disabled = !!privacy
  }
  show()
  function set(value) {
    choice = value
    try {localStorage.setItem(pref,value)} catch {}
    window['ga-disable-'+id] = value !== 'yes'
    if (value==='yes') enable()
    else for (const part of document.cookie.split(';')) {
      const key=part.split('=')[0].trim()
      if (key==='_ga' || key.startsWith('_ga_')) document.cookie=key+'=; Max-Age=0; path=/; domain=ronakagarwal.tech'
    }
    show()
  }
  yes.onclick=()=>set('yes')
  no.onclick=()=>set('no')
  if (privacy) return
  function count(event) {
    if (choice==='no') return
    fetch('/api/event',{method:'POST',body:event,keepalive:true}).catch(()=>{})
    if (choice==='yes') window.gtag?.('event',event)
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]')
    if (!a || !event.isTrusted) return
    const host=a.hostname
    if (host===location.hostname) {
      if (a.pathname==='/Ronak_Agarwal.pdf') count('resume_click')
      else if (a.pathname.startsWith('/projects/') && a.pathname!==location.pathname) count('project_open')
      else if (a.pathname.startsWith('/notes/') && a.pathname!==location.pathname) count('article_open')
    } else if (host==='github.com') count('github_click')
    else if (host==='www.linkedin.com'||host==='linkedin.com') count('linkedin_click')
    else if (host==='wa.me') count('whatsapp_click')
  },true)
  window.addEventListener('contact-accepted',()=>count('contact_accepted'))
})()
