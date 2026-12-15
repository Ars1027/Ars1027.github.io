const openTalk = (() => {
  const $ = id => document.getElementById(id)
  const talk = $('talk'), log = $('log'), options = $('options'), line = $('line')
  const actor = $('actor'), portrait = $('portrait')
  const scene = $('scene'), sky = $('afterglow')
  const hello = "Hey, I'm Ars1027. If you're curious about me or how this page works, pick a question."
  const home = 'Ask something else'
  const secret = 'Seven questions'
  let page = {}, current, timer, endingTimer, leaving = false
  const read = new Set(), transcript = []
  try {
    for (const id of ['gal','yuki']) if (localStorage.getItem('talk.'+id)) read.add(id)
  } catch {}
  function save(key, value) {
    try { localStorage.setItem('talk.'+key, value) } catch {}
  }

  function atEnd() {
    return page.answers?.length === skyQuestions.length
  }
  function scheduleSky() {
    if (!atEnd() || leaving || !talk.open || log.open || !sky.hidden) return
    clearTimeout(endingTimer)
    endingTimer = setTimeout(showSky, reduced.matches ? 4500 : 2400)
  }
  function showSky() {
    clearTimeout(endingTimer)
    if (leaving || !talk.open || !sky.hidden || log.open) return
    scene.inert = true
    sky.hidden = false
    window.siteEvent?.('end')
    sky.focus({preventScroll:true})
    endingTimer = setTimeout(leave, 8500)
  }
  function finish() {
    clearInterval(timer)
    line.textContent = current
    $('skip').disabled = true
    if (page.item === 'gal' || page.item === 'yuki') {
      const before = read.size
      read.add(page.item)
      if (before === 1 && read.size === 2) window.siteEvent?.('unlock')
      save(page.item, '1')
    }
    $('sky').hidden = !!page.answers || read.size < 2
    scheduleSky()
  }
  function say(text, delay) {
    clearInterval(timer)
    current = text
    line.textContent = ''
    line.scrollTop = 0
    line.setAttribute('aria-label', text)
    $('skip').disabled = false
    $('sky').hidden = !!page.answers || read.size < 2
    if (reduced.matches) return finish()
    const start = performance.now() + delay
    timer = setInterval(() => {
      const n = Math.floor((performance.now() - start) / 21)
      if (n >= text.length) finish()
      else if (n > 0) line.textContent = text.slice(0,n)
    }, 20)
  }
  function go(next, response) {
    if (leaving) return
    clearTimeout(endingTimer)
    transcript.push({text:current})
    if (response) transcript.push({text:response, visitor:true})
    page = next
    render()
    line.focus({preventScroll:true})
  }
  function option(title, action, href) {
    const index = options.childElementCount
    const el = append(options,href ? 'a' : 'button')
    append(el,'i','0'+(index+1)).ariaHidden = 'true'
    append(el,'span',title)
    if (href) {
      el.href = href
      el.target = '_blank'
      el.rel = 'noopener noreferrer'
    } else el.onclick = action
  }
  function choose(title, next) {
    option(title, () => go(next, title))
  }
  function destination(key) {
    if (key === 'essay' || key === 'gallery') {
      const isArt = key === 'gallery'
      option(isArt ? 'Open Gallery →' : 'Read a paper →', async () => {
        const entry = isArt ? site.gallery[0] : site.essay.find(e => e.kind === 'Paper')
        if (await leave()) preview(entry, !isArt)
      })
    } else {
      const link = site.links.find(entry => entry.title === key)
      option(key === 'Music' ? 'Open Music ↗' : 'Open GitHub ↗', null, link.url)
      if (key === 'GitHub') options.lastElementChild.onclick = () => window.siteEvent?.('github')
    }
  }
  function conversation(delay) {
    const {topic, item} = page
    if (!topic) {
      say(hello, delay)
      for (const [key, branch] of Object.entries(topics)) choose(branch.title, {topic:key})
      return
    }
    const branch = topics[topic]
    if (!item) {
      say(branch.line, 0)
      for (const [key, leaf] of Object.entries(branch.items)) choose(leaf.title, {topic,item:key})
      return
    }
    const leaf = branch.items[item]
    say(leaf.line, 0)
    if (leaf.link) destination(leaf.link)
    const keys = Object.keys(branch.items)
    const next = keys[(keys.indexOf(item)+1)%keys.length]
    choose(branch.items[next].title, {topic,item:next})
    choose('More on this topic', {topic})
    choose(home, {})
  }

  function seven(answers) {
    const n = answers.length
    const question = skyQuestions[n]
    talk.style.setProperty('--light', (n+1)/8)
    $('name').querySelector('small').textContent = question ? '0'+(n+1)+' / 07' : 'END'
    if (question) {
      say(answers[n-1] && question.alternate ? question.alternate : question.line, 0)
      question.answers.forEach((title,i) => choose(title, {answers:[...answers,i]}))
      return
    }
    const endings = [
      ["Same sky, then. Close the tab whenever you're ready—and look up once.", 'Same sky, then. Hoping is already enough to start with.'],
      ["Two different skies, and still a good day. That's more than enough.", 'Even under two different skies, I hope yours clears up today.']
    ]
    say(endings[answers[0]][answers[6]], 0)
  }

  function render(opening = false) {
    $('back').hidden = !page.topic && !page.answers
    $('name').querySelector('small').textContent = ''
    options.replaceChildren()
    if (page.answers) seven(page.answers)
    else {
      talk.style.removeProperty('--light')
      conversation(opening ? 330 : 0)
    }
    if (!reduced.matches) [...options.children].forEach((el,i) => {
      el.animate([{opacity:0, transform:'translateX(32px)'},{opacity:1,transform:'none'}],
        {duration:210,delay:(opening ? 240 : 0)+i*46,fill:'backwards',easing:'ease-out'})
    })
  }

  $('sky').onclick = () => {
    window.siteEvent?.('seven')
    go({answers:[]}, secret)
  }
  $('back').onclick = () => {
    const {answers,topic,item} = page
    if (answers?.length) go({answers:answers.slice(0,-1)})
    else go(item ? {topic} : {})
  }
  line.onclick = () => atEnd() && $('skip').disabled ? showSky() : finish()
  $('skip').onclick = finish
  sky.onclick = leave
  $('history').onclick = () => {
    clearTimeout(endingTimer)
    const article = log.querySelector('article')
    article.replaceChildren()
    for (const {text,visitor} of [...transcript,{text:current}]) {
      const row = append(article,'p')
      if (visitor) row.className = 'question'
      else append(row,'small','Ars1027')
      row.append(text)
    }
    log.showModal()
    log.scrollTop = log.scrollHeight
  }
  log.querySelector('button').onclick = () => log.close()
  log.onclose = () => { if ($('skip').disabled) scheduleSky() }
  talk.onkeydown = e => {
    if (log.open || leaving || !sky.hidden || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    if (/^[1-4]$/.test(e.key)) options.children[Number(e.key)-1]?.click()
    if (e.key === 'Backspace' && !$('back').hidden) {
      e.preventDefault()
      $('back').click()
    }
  }
  talk.oncancel = e => {
    e.preventDefault()
    leave()
  }
  $('close-talk').onclick = leave
  talk.onpointermove = e => {
    if (e.pointerType === 'touch' || leaving || !sky.hidden) return
    pointer = {x:e.clientX, y:e.clientY}
    updateEyes(actor.offsetWidth / portrait.offsetWidth)
  }

  // Keep the original layer elements, so eye tracking continues across the cut.
  function transition(out) {
    if (reduced.matches) return Promise.resolve()
    const travel = (el, from) => {
      const to = el.getBoundingClientRect()
      const transform = 'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+
        (from.width/to.width)+','+(from.height/to.height)+')'
      return el.animate([{transform},{transform:'none'}], {
        duration:out ? 390 : 520, direction:out ? 'reverse':'normal',
        easing:out ? 'cubic-bezier(.6,0,.9,.45)' : 'cubic-bezier(.2,.8,.16,1)',fill:'both'
      })
    }
    const frame = $('profile').getBoundingClientRect()
    const effects = [
      travel(actor,portrait.getBoundingClientRect()),
      travel($('plate'),{left:frame.left, top:frame.top+frame.height*.18, width:frame.width, height:frame.height*.82})
    ]
    for (const el of [$('dialogue'), out ? $('right') : $('mast')]) {
      effects.push(el.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],
        {duration:out ? 145 : 265,delay:out ? 0 : 185, direction:out ? 'reverse':'normal',fill:'both',easing:'ease-out'}))
    }
    return Promise.allSettled(effects.map(a => a.finished)).then(() => effects.forEach(a => a.cancel()))
  }
  async function leave() {
    if (leaving || !talk.open) return false
    leaving = true
    clearInterval(timer)
    clearTimeout(endingTimer)
    talk.style.removeProperty('--light')
    if (sky.hidden) {
      for (const animation of scene.getAnimations({subtree:true})) {
        if (animation.playState === 'running' && animation.effect.getTiming().iterations !== Infinity) animation.finish()
      }
      await transition(true)
    } else {
      // Let the canvas return behind the sky without flashing the dialogue again.
      scene.hidden = true
    }
    portrait.append(...actor.children)
    updateEyes()
    if (!sky.hidden && !reduced.matches) {
      viewport.classList.add('returning')
      await sky.animate([{opacity:getComputedStyle(sky).opacity},{opacity:0}],
        {duration:1050,easing:'ease-in-out'}).finished
    }
    talk.close()
    viewport.classList.remove('talking','returning')
    sky.hidden = true
    scene.hidden = scene.inert = false
    leaving = false
    return true
  }
  return () => {
    if (talk.open) return
    page = {}
    transcript.length = 0
    viewport.classList.add('talking')
    actor.append(...portrait.children)
    render(true)
    talk.showModal()
    window.siteEvent?.('talk')
    talk.scrollTop = 0
    transition(false)
  }
})()
