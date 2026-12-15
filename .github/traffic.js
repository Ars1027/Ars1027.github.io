// Included only in the deployed HTML, never in a local preview or README.
(() => {
  if (location.hostname !== 'ars1027.github.io' || navigator.webdriver ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return

  // GoatCounter pixel protocol. Send no query strings, dialogue choices or full referrers.
  function send(path, event, repeat, title) {
    const params = new URLSearchParams({
      p: path, t: title, e: event ? '1' : '0', rnd: Math.random().toString(36).slice(2)
    })
    if (repeat) params.set('ns','true')
    if (!event && document.referrer) {
      const source = new URL(document.referrer)
      if (source.origin !== location.origin) params.set('r', source.origin)
    }
    fetch('https://ars1027.goatcounter.com/count?' + params, {
      mode:'no-cors', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true
    }).catch(() => {})
  }
  function start() {
    const path = location.pathname.replace(/index\.html$/, '')
    // One shared event for visits across all pages. Count reloads only for page views.
    send('site-visit', true, false, 'Site visit')
    send(path, false, true, document.title)
    window.siteEvent = name => send(name, true, false, name)
    if (path === '/music/') window.siteEvent('music')
  }
  if (document.visibilityState === 'visible') start()
  else document.addEventListener('visibilitychange', function shown() {
    if (document.visibilityState !== 'visible') return
    document.removeEventListener('visibilitychange', shown)
    start()
  })
})()
