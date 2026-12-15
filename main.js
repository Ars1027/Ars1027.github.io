const viewport = document.querySelector('main')
const paper = document.querySelector('canvas')
const world = document.querySelector('#world')
const dialog = document.querySelector('#preview')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x, low, high) => Math.max(low, Math.min(x, high))
const random = (lo, hi) => lo + Math.random() * (hi - lo)

// A fixed sheet of ink dots pans with the cards. Beyond the fade, repeat its outermost tone.
function printScreen() {
  const side = 1776
  const ctx = paper.getContext('2d', { alpha: false })
  paper.width = paper.height = side
  paper.style.margin = -side/2 + 'px'
  const raster = ctx.createImageData(side, side)
  const pixels = new Uint32Array(raster.data.buffer)
  for (let y = 0; y < side; ++y) {
    const dy = y + .5 - side/2
    const row = (y % 12 - 5.5) ** 2
    for (let x = 0; x < side; ++x) {
      const dx = x + .5 - side/2
      const seed = Math.sin(Math.floor(dx/12)*87.2 + Math.floor(dy/12)*16.8) * 43758
      const noise = (seed - Math.floor(seed) - .5) * 112
      const tone = clamp((Math.sqrt(dx*dx + dy*dy) - 120 + noise)/700, 0, 1)
      const ink = (x%12 - 5.5) ** 2 + row <= 7.75 ** 2 * tone
      pixels[y*side + x] = ink ? 0xff000000 : 0xffffffff
    }
  }
  ctx.putImageData(raster,0,0)
  viewport.style.background = 'radial-gradient(circle,#fff 0 0.8px,#000 1px) 0 0 / 12px 12px'
}

const cards = [{x:0,y:0,w:332,h:240}]
const camera = {x:0,y:0,tx:0,ty:0}
const eyes = [...document.querySelectorAll('#portrait .eye')]
let drag, pointer, frame = 0, zoom = 1

function updateEyes(scale = 1) {
  if (!eyes.length) return
  if (!pointer || reduced.matches) {
    for (const eye of eyes) eye.style.transform = ''
    return
  }
  const nx = innerWidth ? clamp((pointer.x - (innerWidth/2 + camera.x*zoom)) / (innerWidth/2), -1, 1) : 0
  const ny = innerHeight ? clamp((pointer.y - (innerHeight/2 + camera.y*zoom)) / (innerHeight/2), -1, 1) : 0
  const transform = 'translate(' + (nx*2.5*scale).toFixed(2) + 'px,' + (ny*1.8*scale).toFixed(2) + 'px)'
  for (const eye of eyes) eye.style.transform = transform
}

const dimensions = {
  link: [64,64,0], essay:[180,64,-70], web:[240,150,-25],
  book:[182,257,45], room:[240,180,20], disc:[220,200,-10]
}

function append(parent, tag, text) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  parent.append(node)
  return node
}
function picture(parent, src) {
  const img = append(parent,'img')
  img.src = src
  img.alt = ''
  img.draggable = false
  return img
}
function paint(el, type, entry) {
  const {title, image, thumbnail, summary, kind, icon, url} = entry
  if (type === 'link') {
    const inner = append(el,'b')
    picture(inner,icon)
    append(inner,'span',title)
  } else if (type === 'essay') {
    const header = append(el,'header')
    append(header,'em',kind)
    append(header,'small',entry.year)
    append(el,'strong',entry.label)
    picture(el,image)
  } else if (type === 'web') {
    append(el,'small',url)
    const screen = append(el,'div')
    picture(screen,image)
    const info = append(screen,'section')
    append(info,'strong',title)
    append(info,'span',summary)
  } else if (type === 'book') {
    picture(el,thumbnail || image)
  } else if (type === 'room' || type === 'disc') {
    const scene = append(el,'div')
    scene.className = 'tilt'
    picture(scene,thumbnail || image)
  }
}

const full = dialog.querySelector('#full')
const viewer = dialog.querySelector('#viewer')
const galleryNav = dialog.querySelector('#gallery-nav')
const details = dialog.querySelector('#details')
let artIndex = 0
function showArtwork(index) {
  const works = site.gallery
  artIndex = (index + works.length) % works.length
  const entry = works[artIndex]
  full.classList.remove('zoom')
  full.src = entry.image
  window.siteEvent?.('art-' + entry.image.split('/').pop().split('.')[0])
  full.alt = 'Artwork '+(artIndex+1)+' of '+works.length
  galleryNav.querySelector('span').textContent = (artIndex+1)+' / '+works.length
  viewer.scrollTo(0,0)
}
galleryNav.firstElementChild.onclick = () => showArtwork(artIndex-1)
galleryNav.lastElementChild.onclick = () => showArtwork(artIndex+1)
dialog.onkeydown = e => {
  if (viewer.hidden || full.classList.contains('zoom')) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    showArtwork(artIndex + (e.key === 'ArrowLeft' ? -1 : 1))
  }
}
function preview(entry, article) {
  window.siteEvent?.(article ? 'essay' : 'gallery')
  dialog.classList.toggle('art', !article)
  viewer.hidden = article
  galleryNav.hidden = article || site.gallery.length < 2
  details.hidden = !article
  dialog.querySelector('h2').textContent = article ? entry.title : 'Gallery'
  if (article) {
    dialog.querySelector('#publication').textContent = entry.kind + ' / ' + entry.year
    for (const field of ['original','credit','authors','contribution']) {
      details.querySelector('#'+field).textContent = entry[field] || ''
    }
    details.querySelector('#note').textContent = entry.summary
    details.querySelector('#cover img').src = entry.image
    const link = details.querySelector('#source')
    details.querySelector('#cover').href = link.href = 'essays/'+entry.slug+'/index.html'
    link.textContent = entry.kind === 'Paper' ? 'View paper ↗' : 'View patent ↗'
    const publisher = details.querySelector('#publisher')
    publisher.hidden = !entry.url
    if (entry.url) publisher.href = entry.url
    else publisher.removeAttribute('href')
  } else {
    showArtwork(site.gallery.indexOf(entry))
  }
  dialog.showModal()
  dialog.scrollTop = 0
}
dialog.onclose = () => {
  full.removeAttribute('src')
  full.classList.remove('zoom')
}
full.onclick = e => {
  const rect = full.getBoundingClientRect()
  const u = (e.clientX-rect.left)/rect.width
  const v = (e.clientY-rect.top)/rect.height
  if (full.classList.toggle('zoom')) {
    viewer.scrollTo(full.width*u-viewer.clientWidth/2,full.height*v-viewer.clientHeight/2)
  }
}
dialog.onclick = e => {
  if (e.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
}

function addCard(entry,type) {
  const [width,height,angle] = dimensions[type]
  const direct = type === 'web' || (type === 'link' && entry.url)
  const el = document.createElement(direct ? 'a' : 'button')
  el.className = 'tile '+type
  el.setAttribute('aria-label',entry.title || 'View artwork '+(site.gallery.indexOf(entry)+1))
  el.style.width = width+'px'
  el.style.height = height+'px'
  paint(el,type,entry)
  if (direct) {
    el.href = entry.url
    el.addEventListener('click', () => {
      if (type === 'web') {
        window.siteEvent?.('projects')
        window.siteEvent?.('repo-' + new URL(entry.url).pathname.split('/').pop())
      } else if (entry.title !== 'Music') window.siteEvent?.(entry.title.toLowerCase())
    })
    el.target = '_blank'
    el.rel = 'noopener noreferrer'
    el.draggable = false
  } else {
    el.setAttribute('aria-haspopup','dialog')
    el.onclick = type === 'link' ? () => openTalk() : () => preview(entry,type==='essay')
  }
  const card = {type,el,width,height,w:width,h:height,scale:1,hot:false}
  if (type === 'link') {
    placeLink(card)
  } else {
    const spread = Math.sqrt(-2*Math.log(1-Math.random())) * Math.cos(2*Math.PI*Math.random())
    const a = angle * Math.PI/180 + spread * Math.PI*.45
    card.x = Math.cos(a)*166
    card.y = Math.sin(a)*166
  }
  const tilt = el.querySelector('.tilt')
  const focus = on => {
    card.hot = on
    el.classList.toggle('hot',on)
    if (!on && tilt) tilt.style.transform = ''
    requestDraw()
  }
  el.onpointerenter = e => { if (!drag && e.pointerType !== 'touch') focus(true) }
  el.onpointerleave = () => focus(false)
  el.onfocus = () => {
    if (!viewport.classList.contains('talking') && el.matches(':focus-visible')) {
      camera.tx = -card.x
      camera.ty = -card.y
      focus(true)
    }
  }
  el.onblur = () => focus(false)
  if (tilt) el.onpointermove = e => {
    if (!card.hot || reduced.matches) return
    const rect = el.getBoundingClientRect()
    const u = (e.clientX-rect.left)/rect.width*2-1
    const v = (e.clientY-rect.top)/rect.height*2-1
    const room = type==='room'
    tilt.style.transform = 'rotateX('+(-v*(room?30:22))+'deg) rotateY('+(room?30*u-20:22*u)+'deg)'
  }
  cards.push(card)
  world.append(el)
  requestDraw()
  return card
}

const promptLine = document.querySelector('#profile p')
const greeting = promptLine.textContent
let restore
for (const button of document.querySelectorAll('nav button')) {
  const key = button.dataset.group
  const list = [...site[key]]
  button.onclick = () => {
    clearTimeout(restore)
    promptLine.textContent = greeting
    if (!list.length) {
      promptLine.textContent = 'Nothing here yet.'
      restore = setTimeout(() => { promptLine.textContent = greeting },1800)
      return
    }
    const [entry] = list.splice(Math.floor(Math.random()*list.length),1)
    const type = key === 'essay' ? 'essay' : key === 'projects' ? 'web' : entry.style || 'book'
    const card = addCard(entry,type)
    button.disabled = !list.length
    card.reveal = innerWidth < 720 || innerHeight < 520
  }
}

// Settle along the axis of least overlap. The profile stays at world (0,0).
function step() {
  let moving = false
  for (const card of cards.slice(1)) {
    const {width,height,hot,type} = card
    const text = type === 'essay'
    const end = hot ? (text ? 1.414*width/height : 1.6) : 1
    let next = card.scale + (end - card.scale)*.2
    if (Math.abs(next-end)<.001 || reduced.matches) next = end
    if (next !== card.scale) moving = true
    card.scale = next
    card.w = text ? width : width*next
    if (text) card.y += (height*next-card.h)/2
    card.h = height*next
  }
  for (const card of cards.slice(1)) {
    let fx=0, fy=0, nx=0, ny=0
    for (const other of cards) {
      if (card===other) continue
      const dx = card.x-other.x, dy = card.y-other.y
      const px = (card.w+other.w)/2+20-Math.abs(dx)
      const py = (card.h+other.h)/2+20-Math.abs(dy)
      if (px<=0 || py<=0) continue
      if (px<py) { fx += Math.sign(dx || 1)*px; nx++ }
      else { fy += Math.sign(dy || 1)*py; ny++ }
    }
    const pull = (offset,size) => -Math.sign(offset)*Math.max(0,Math.abs(offset)-size)
    const vx = nx ? fx/nx : pull(card.x,166+card.w/2+19)
    const vy = ny ? fy/ny : pull(card.y,120+card.h/2+19)
    if (Math.max(Math.abs(vx),Math.abs(vy))>2.8) {
      card.x += vx*.033
      card.y += vy*.033
      moving = true
    }
    if (card.reveal) {
      camera.tx = -card.x
      camera.ty = -card.y
      if (!moving) card.reveal = false
    }
  }
  return moving
}

function requestDraw() {
  if (!frame) frame = requestAnimationFrame(draw)
}
function draw() {
  frame = 0
  let moving = step()
  if (reduced.matches) {
    for (let i=0; i<200 && moving; i++) moving = step()
    moving = false
  }
  for (const c of cards.slice(1)) {
    const text = c.type==='essay'
    if (text) c.el.style.height = c.h+'px'
    if (c.type==='web') c.el.style.setProperty('--rise',((c.scale-1)/.6).toFixed(3))
    c.el.style.transform = 'translate(-50%,-50%) translate('+c.x+'px,'+c.y+'px) scale('+(text?1:c.scale)+')'
  }
  for (const axis of ['x','y']) {
    const delta = camera['t'+axis]-camera[axis]
    if (Math.abs(delta)<.2 || reduced.matches) camera[axis] += delta
    else { camera[axis] += delta*.16; moving = true }
  }
  const x = Math.round(camera.x*zoom), y = Math.round(camera.y*zoom)
  const shift = 'translate('+x+'px,'+y+'px)'
  world.style.transform = shift+' scale('+zoom+')'
  paper.style.transform = shift
  viewport.style.backgroundPosition = (innerWidth/2+x-6)+'px '+(innerHeight/2+y-6)+'px'
  if (!viewport.classList.contains('talking')) updateEyes()
  if (moving) requestDraw()
}
function stopFollowing() {
  for (const c of cards) c.reveal = false
}
function center() {
  stopFollowing()
  camera.tx = camera.ty = 0
  // Leave room on at least one axis for the 64px links around the profile.
  zoom = Math.min(1, (innerWidth-12)/332, (innerHeight-12)/240,
    Math.max((innerWidth-12)/508, (innerHeight-12)/416))
  requestDraw()
}
window.onresize = () => {
  center()
  for (const card of cards) {
    if (card.type === 'link' && !fitsScreen(card)) placeLink(card)
  }
}
window.onkeydown = e => {
  if (e.key==='Escape' && !document.querySelector('dialog[open]')) center()
}
viewport.ondblclick = e => { if (!e.target.closest('button,a')) center() }
viewport.onpointerdown = e => {
  if (e.button || !e.isPrimary) return
  stopFollowing()
  drag = {id:e.pointerId,x:e.clientX,y:e.clientY,tx:camera.tx,ty:camera.ty}
}
viewport.onpointermove = e => {
  if (e.pointerType !== 'touch') {
    pointer = {x:e.clientX,y:e.clientY}
    updateEyes()
  }
  if (drag?.id !== e.pointerId) return
  const dx = e.clientX-drag.x, dy = e.clientY-drag.y
  if (!drag.active && Math.hypot(dx,dy)<=3) return
  if (!drag.active) {
    drag.active = true
    viewport.setPointerCapture(e.pointerId)
    viewport.classList.add('dragging')
  }
  const limit = (axis,size) => Math.max(...cards.map(c => Math.abs(c[axis])+c[size]/2))
  camera.tx = clamp(drag.tx+dx/zoom,-limit('x','w'),limit('x','w'))
  camera.ty = clamp(drag.ty+dy/zoom,-limit('y','h'),limit('y','h'))
  requestDraw()
}
viewport.onpointerup = viewport.onpointercancel = viewport.onlostpointercapture = e => {
  if (e.pointerId!==drag?.id) return
  drag = null
  viewport.classList.remove('dragging')
}
function fitsScreen({x,y}) {
  return (Math.abs(x)+32)*zoom <= innerWidth/2-4 &&
         (Math.abs(y)+32)*zoom <= innerHeight/2-4
}

function placeLink(card) {
  // On phones, reserve enough space along the two available edges for all links.
  const portrait = innerWidth/(2*zoom) < 295
  const landscape = innerHeight/(2*zoom) < 250
  if (portrait || landscape) {
    const vertical = (innerWidth-12)/508 < (innerHeight-12)/416
    const across = vertical ? 'x' : 'y'
    const along = vertical ? 'y' : 'x'
    const distance = vertical ? 172 : 218
    const limit = Math.min(440,((vertical ? innerHeight : innerWidth)-12)/(2*zoom)-32)
    const span = vertical ? 110 : 90
    const free = []
    for (const sign of [-1,1]) {
      for (const lane of [-span,0,span]) {
        if (!cards.some(c => c !== card && c.type === 'link' &&
          Math.sign(c[along]) === sign && Math.abs(c[across]-lane)<84)) {
          free.push([sign,lane])
        }
      }
    }
    const [sign,lane] = free[Math.floor(Math.random()*free.length)]
    card[along] = sign*random(distance,limit)
    card[across] = lane+random(-1,1)*(span-84)/2
    return
  }
  // Sample the same annulus as the reference, then let step() draw the icons in.
  for (let attempt=0; attempt<80; attempt++) {
    const angle = random(0, 2*Math.PI)
    const radius = random(180, 440)
    card.x = radius*Math.cos(angle)
    card.y = radius*Math.sin(angle)
    if (!fitsScreen(card)) continue
    if (!cards.some(other => other !== card &&
      Math.abs(card.x-other.x) < other.w/2+36 &&
      Math.abs(card.y-other.y) < other.h/2+36)) return
  }
  card.x = random(-130,130)
  card.y = Math.random()<.5 ? -172 : 172
}

printScreen()
center()
for (const entry of site.links) addCard(entry,'link')

