const openTalk = (() => {
  const $ = id => document.getElementById(id)
  const talk = $('talk'), log = $('log'), options = $('options'), line = $('line')
  const actor = $('actor'), portrait = $('portrait')
  const hello = ["Hey, I'm Ars1027. Most of the buttons here take you somewhere. This one lets you stay and chat.", '嗨，我是 Ars1027。别的按钮带你去逛逛，这个按钮让你留下来聊两句。']
  const home = ['Ask something else', '换个话题']
  const secret = ['Seven questions', '七个问题']
  let lang = 0, page = {}, current, timer, leaving = false
  const read = new Set(), transcript = []
  try {
    lang = localStorage.getItem('talk.lang') === 'zh' ? 1 : 0
    for (const id of ['gal','yuki']) if (localStorage.getItem('talk.'+id)) read.add(id)
  } catch {}
  function save(key, value) {
    try { localStorage.setItem('talk.'+key, value) } catch {}
  }

  function finish() {
    clearInterval(timer)
    line.textContent = current[lang]
    $('skip').disabled = true
    if (page.item === 'gal' || page.item === 'yuki') {
      read.add(page.item)
      save(page.item, '1')
    }
    $('sky').hidden = !!page.answers || read.size < 2
  }
  function say(text, delay) {
    clearInterval(timer)
    current = text
    line.textContent = ''
    line.scrollTop = 0
    line.setAttribute('aria-label', text[lang])
    $('skip').disabled = false
    $('sky').hidden = !!page.answers || read.size < 2
    if (reduced.matches) return finish()
    const start = performance.now() + delay
    timer = setInterval(() => {
      const n = Math.floor((performance.now() - start) / (lang ? 43 : 21))
      if (n >= text[lang].length) finish()
      else if (n > 0) line.textContent = text[lang].slice(0,n)
    }, 20)
  }
  function go(next, response) {
    if (leaving) return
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
    append(el,'span',title[lang])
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
      option(isArt ? ['Open Gallery →','打开画廊 →'] : ['Read a paper →','看看论文 →'], async () => {
        const entry = isArt ? site.gallery[0] : site.essay.find(e => e.kind === 'Paper')
        if (await leave()) preview(entry, !isArt)
      })
    } else {
      const link = site.links.find(entry => entry.title === key)
      option(key === 'Music' ? ['Open Music ↗','去网易云听歌 ↗'] : ['Open GitHub ↗','逛逛 GitHub ↗'], null, link.url)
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
    choose(['More on this topic','继续聊这个话题'], {topic})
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
    const first = answers[0] ? ['Two skies, then. ', '那就让两片天空'] : ['One sky, then. ', '那就让同一片天空']
    const middle = answers[5] ? ['I’ll leave the window open. ', '留在你空下的那扇窗里。'] : ['I’ll save you a place beside my name. ', '记住并排写在这一页的两个名字。']
    const last = answers[6] ? ['We can sit here until the light changes.', '我不走。再坐一会儿，看看光怎么变。'] : ['On three, look up with me. One, two…', '数到三，我们一起抬头。一、二……']
    say([0,1].map(i => first[i]+middle[i]+last[i]), 0)
    option(['Back to the homepage','回到首页'], leave)
    choose(['Ask me again','再问我一次'], {answers:[]})
    choose(home, {})
  }

  function render(opening = false) {
    talk.lang = lang ? 'zh-CN' : 'en'
    talk.ariaLabel = lang ? '与 Ars1027 对话' : 'Talk to Ars1027'
    $('back').hidden = !page.topic && !page.answers
    $('back').textContent = lang ? '‹ 返回' : '‹ Back'
    $('lang').textContent = lang ? 'EN' : '中文'
    $('history').textContent = lang ? '☰ 记录' : '☰ Log'
    $('log-title').textContent = lang ? '对话记录' : 'Log'
    log.querySelector('button').ariaLabel = lang ? '关闭记录' : 'Close log'
    $('close-talk').ariaLabel = lang ? '关闭对话' : 'Close'
    $('skip').ariaLabel = lang ? '显示整句' : 'Show full line'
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

  $('sky').onclick = () => go({answers:[]}, secret)
  $('back').onclick = () => {
    const {answers,topic,item} = page
    if (answers?.length) go({answers:answers.slice(0,-1)})
    else go(item ? {topic} : {})
  }
  $('lang').onclick = () => {
    lang = 1-lang
    save('lang',lang ? 'zh' : 'en')
    render()
  }
  line.onclick = $('skip').onclick = finish
  $('history').onclick = () => {
    const article = log.querySelector('article')
    article.replaceChildren()
    for (const {text,visitor} of [...transcript,{text:current}]) {
      const row = append(article,'p')
      if (visitor) row.className = 'question'
      else append(row,'small','Ars1027')
      row.append(text[lang])
    }
    log.showModal()
    log.scrollTop = log.scrollHeight
  }
  log.querySelector('button').onclick = () => log.close()
  talk.onkeydown = e => {
    if (log.open || leaving || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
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
    if (e.pointerType === 'touch' || leaving) return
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
    talk.style.removeProperty('--light')
    for (const animation of $('scene').getAnimations({subtree:true})) {
      if (animation.playState === 'running' && animation.effect.getTiming().iterations !== Infinity) animation.finish()
    }
    await transition(true)
    portrait.append(...actor.children)
    talk.close()
    viewport.classList.remove('talking')
    updateEyes()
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
    talk.scrollTop = 0
    transition(false)
  }
})()
