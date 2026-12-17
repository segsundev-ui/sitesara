'use strict'
// O texto original mantém o tamanho da linha e o valor final para leitores de tela.
;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const elements = document.querySelectorAll('[data-count]')
  const frames = new Map()

  function finish(el) {
    cancelAnimationFrame(frames.get(el))
    frames.delete(el)
    el.classList.remove('counting')
    el.removeAttribute('data-frame')
  }

  function start(el,now) {
    const total = Number(el.dataset.count)
    const decimal = el.dataset.digits === '2' || !Number.isInteger(total)
    const steps = decimal ? Math.round(total * 100) : total
    const equation = el.closest('.equation')
    const duration = equation ? 1550 : decimal ? 1900 : 1450
    const delay = total === 8 && matchMedia('(min-width:941px)').matches ? 250 : 70
    const begin = now + delay
    const format = new Intl.NumberFormat(document.documentElement.lang,{
      minimumFractionDigits:decimal ? 2 : 0,
      maximumFractionDigits:decimal ? 2 : 0
    })
    let previous = -1
    function tick(now) {
      const progress = Math.max(0,(now - begin) / duration)
      if (progress >= 1 || motion.matches) return finish(el)
      const eased = 1 - Math.pow(1 - progress, total === 8 ? 1.35 : 2.3)
      // Uma nova cotação pode chegar durante a contagem.
      if (Number(el.dataset.count) !== total) return finish(el)
      const value = equation ? Math.round(38 * eased) * (total / 38) :
        Math.round(steps * eased) / (decimal ? 100 : 1)
      if (previous !== value) {
        el.dataset.frame = format.format(value)
        previous = value
      }
      frames.set(el,requestAnimationFrame(tick))
    }
    tick(performance.now())
    el.classList.add('counting')
  }

  const stop = () => elements.forEach(finish)
  let previousY = window.scrollY
  let pending = false
  const played = new Set()
  function onScroll(now) {
    pending = false
    const y = Math.max(0,window.scrollY)
    const delta = y - previousY
    previousY = y
    if (!delta) return
    if (delta < 0 && frames.size) stop()
    const edge = innerHeight * .92
    for (const el of elements) {
      const rect = el.getBoundingClientRect()
      if (rect.top >= innerHeight) {
        played.delete(el)
      } else if (delta > 0 && rect.top + delta >= edge && rect.top < edge &&
                 rect.bottom > 0 && !played.has(el)) {
        played.add(el)
        if (!motion.matches) start(el,now)
      }
    }
  }
  addEventListener('scroll',() => {
    if (!pending) requestAnimationFrame(onScroll)
    pending = true
  },{passive:true})
  motion.addEventListener?.('change',stop)
  new MutationObserver(stop).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()

