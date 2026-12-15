const $ = id => document.getElementById(id)
const el = (tag, text, cls) => {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (cls) node.className = cls
  return node
}
const pad = n => String(n).padStart(2, '0')
const time = minutes => Math.floor(minutes/60)+'h '+pad(minutes%60)+'m'
const date = day => new Date(day+'T12:00:00Z').toLocaleDateString('en-US',{day:'numeric',month:'short',timeZone:'UTC'})
function picture(node, url, size) {
  node.onerror = () => {
    node.onerror = null
    node.src = '../neteasecloudmusic.svg'
  }
  node.src = url ? url+'?param='+size+'y'+size : '../neteasecloudmusic.svg'
}
function thumb(url, size) {
  const img = el('img')
  img.loading = 'lazy'
  img.alt = ''
  picture(img,url,size)
  return img
}
function profile() {
  picture($('avatar'),library.avatar,240)
  $('name').textContent = library.name
  $('level').textContent = 'Lv.'+library.level
  $('uid').textContent = 'ID '+library.uid+'  ·  '+library.following+' following  ·  '+library.followers+' followers'
  $('signature').textContent = library.signature
  $('sync').textContent = 'Synced '+library.updated.slice(0,16).replace('T',' ')+' CST (UTC+8)'
  function stat(value, caption) {
    const box = el('div')
    box.append(el('strong',value),el('span',caption))
    $('stats').append(box)
  }
  stat(library.songs.toLocaleString('en-US'),'Songs heard')
  const days = library.daily
  if (!days?.length) return
  stat(time(days.reduce((sum,d)=>sum+d.minutes,0)),days.length===7?'Last 7 days':'This week')
  const chart = el('div',null,'chart')
  const bars = el('div',null,'bars')
  const caption = el('span')
  const max = Math.max(1,...days.map(d=>d.minutes))
  const reset = () => caption.textContent = date(days[0].day)+' – '+date(days.at(-1).day)
  reset()
  for (const day of days) {
    const label = date(day.day)+' · '+day.minutes+' min'
    const button = el('button')
    button.setAttribute('aria-label',label)
    button.style.setProperty('--h',Math.max(4,day.minutes*100/max)+'%')
    button.onfocus = button.onmouseenter = button.onclick = () => caption.textContent = label
    button.onblur = button.onmouseleave = reset
    bars.append(button)
  }
  chart.append(bars,caption)
  $('stats').append(chart)
}

let period = 0, group = 0, allTracks = false, allLists = false
let queue, index, context
const chart = () => period ? library.total : library.week
function feature(list, position, source) {
  queue = list
  context = source
  $('spotlight').hidden = !list.length
  if (!list.length) return
  index = (position + list.length) % list.length
  const item = list[index]
  picture($('sleeve'),item.image,900)
  $('context').textContent = '#'+pad(index+1)+' '+source
  $('context').title = source
  $('track').textContent = item.title
  // A full-width character occupies about twice the space of a Latin letter.
  const length = item.title.replace(/[^\x00-\x7f]/g,'xx').length
  $('track').style.setProperty('--size', Math.min(8.5, Math.max(3, 94 / length))+'cqw')
  $('credit').textContent = item.artist
  $('credit').title = item.album || ''
  $('position').textContent = pad(index+1)+' / '+pad(list.length)
  $('song').href = 'https://music.163.com/song?id='+item.id
  for (const button of document.querySelectorAll('#tracks .row')) {
    button.classList.toggle('current', button.dataset.id === String(item.id))
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const [i,node] of [...document.querySelectorAll('.info > *')].entries()) {
      node.animate([{translate:'-28px 0',opacity:0},{translate:'4px 0',opacity:1},{translate:'0 0'}],
        {duration:225, delay:i*45, fill:'backwards', easing:'ease-out'})
    }
    $('sleeve').animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],{duration:240,easing:'steps(6)'})
  }
}
$('prev').onclick = () => feature(queue,index-1,context)
$('next').onclick = () => feature(queue,index+1,context)

function rows(target, list, source, limit) {
  target.replaceChildren()
  list.slice(0,limit).forEach((item,i) => {
    const row = el('button',null,'row')
    const copy = el('span',null,'copy')
    copy.append(el('strong',item.title),el('span',item.artist))
    row.dataset.id = item.id
    row.classList.toggle('current',queue?.[index]?.id === item.id)
    row.append(el('span',pad(i+1),'num'),thumb(item.image,120),copy)
    if (item.score != null) {
      const bar = el('span',null,'score')
      bar.title = item.plays ? item.plays+' plays' : 'Relative listening score'
      bar.style.setProperty('--value',item.score+'%')
      row.append(bar)
      if (item.plays) row.append(el('span',item.plays+'×','plays'))
    }
    row.onclick = () => {
      if ($('list').open) $('list').close()
      feature(list,i,source)
      $('spotlight').scrollIntoView({block:'center'})
    }
    target.append(row)
  })
}
const title = () => period ? 'All time' : 'On repeat'
function renderTracks() {
  const list = chart()
  rows($('tracks'),list,title(),allTracks?list.length:10)
  if (!list.length) $('tracks').textContent = 'No chart available.'
  $('more').hidden = list.length<=10
  $('more').textContent = allTracks?'Show less':'Show all '+list.length+' tracks'
}
function preview(item) {
  const list = samples[item.id] || []
  $('listname').textContent = item.title
  $('creator').textContent = item.creator+' · '+item.count+' tracks'
  picture($('art'),item.image,240)
  rows($('items'),list,item.title,list.length)
  $('summary').textContent = list.length ? 'Preview · '+list.length+' of '+item.count+' tracks' : 'No public track preview available.'
  $('list').showModal()
  $('list').scrollTop = 0
}
function renderLists() {
  const lists = library.playlists.filter(item=>item.own === (group===0))
  $('shelf').replaceChildren()
  for (const item of lists.slice(0,allLists?lists.length:9)) {
    const card = el('button',null,'card')
    card.title = item.title
    card.append(thumb(item.image,360),el('strong',item.title),el('span',item.count+' tracks'))
    card.onclick = () => preview(item)
    $('shelf').append(card)
  }
  $('expand').hidden = lists.length<=9
  $('expand').textContent = allLists?'Show less':'Show all '+lists.length+' playlists'
}
function toggle(id, apply) {
  const buttons = [...$(id).children]
  buttons.forEach((button,i) => {
    button.onclick = () => {
      buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
      apply(i)
    }
  })
}
toggle('period',i=>{
  period=i
  allTracks=false
  feature(chart(),0,title())
  renderTracks()
})
toggle('group',i=>{ group=i; allLists=false; renderLists() })
$('more').onclick = () => {
  allTracks=!allTracks
  renderTracks()
  if (!allTracks) $('period').scrollIntoView({block:'center'})
}
$('expand').onclick = () => {
  allLists=!allLists
  renderLists()
  if (!allLists) $('group').scrollIntoView({block:'center'})
}
$('list').onclick = e=>{
  const r=$('list').getBoundingClientRect()
  if (e.target===$('list') && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) $('list').close()
}
profile()
feature(chart(),0,title())
renderTracks()
renderLists()
