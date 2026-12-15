const zoom = document.querySelector('dialog')
const enlarged = zoom.querySelector('img')
for (const image of document.querySelectorAll('figure img')) {
  const button = document.createElement('button')
  button.setAttribute('aria-label', 'Enlarge ' + image.alt)
  image.replaceWith(button)
  button.append(image)
  button.onclick = () => {
    enlarged.src = image.src
    enlarged.alt = image.alt
    zoom.showModal()
    zoom.scrollTo(0, 0)
  }
}
zoom.onclick = () => zoom.close()
zoom.onclose = () => enlarged.removeAttribute('src')

const links = [...document.querySelectorAll('nav a[href^="#"]')]
const sections = links.map(link => document.querySelector(link.hash))
let current
function highlightSection() {
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 100)
  const active = links[Math.max(0, index)]
  if (active === current) return
  current?.removeAttribute('aria-current')
  active.setAttribute('aria-current', 'location')
  current = active
  const nav = active.parentElement
  if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, active.offsetLeft - 100)
}
window.addEventListener('scroll', highlightSection, {passive:true})
highlightSection()
