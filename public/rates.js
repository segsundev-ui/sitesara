'use strict'
// Valores de referência. O registro da contribuição permanece sempre em BRL.
const showCurrency = (() => {
  const total = document.querySelector('[data-i18n="s7p1"]')
  const cards = [...document.querySelectorAll('.cost-card')]
  const quote = document.getElementById('quote')
  const input = document.getElementById('amount')
  const helper = document.getElementById('equivalent')
  const program = [10000,3800]
  const dollars = new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  const source = 'https://api.frankfurter.dev/v2/rate/USD/BRL?providers=ECB'
  let reference = {date:'2026-12-15',rate:5.7825}
  let enabled = false, loading = false, checked = 0
  function recent(data) {
    const age = Date.now() - Date.parse(data.date+'T00:00:00Z')
    return /^\d{4}-\d{2}-\d{2}$/.test(data.date) && age >= -86400000 && age < 8*86400000 &&
      Number.isFinite(data.rate) && data.rate > 0
  }
  const usd = value => 'US$' + dollars.format(value / reference.rate)
  const asOf = () => new Date(reference.date+'T00:00:00Z').toLocaleDateString('en-US',{dateStyle:'medium',timeZone:'UTC'})
  function preview() {
    const value = Number(input.value.replace(',','.'))
    helper.hidden = !(enabled && recent(reference) && input.validity.valid && value > 0)
    helper.textContent = helper.hidden ? '' : 'About '+usd(value)+' at the '+asOf()+' rate. Your pledge is recorded in BRL.'
  }
  function render() {
    const convert = enabled && recent(reference)
    if (!quote) return preview()
    quote.hidden = !enabled
    if (enabled) {
      const amount = convert ? 'approximately '+usd(48000)+' (R$ 48,000)' : 'R$ 48,000'
      total.textContent = 'The full year costs '+amount+'. This includes tuition, accommodation at the farm, daily meals, learning materials and transportation provided by the school.'
      quote.textContent = convert ? 'US$1 = R$ '+reference.rate.toFixed(4)+' · '+asOf()+' · European Central Bank via Frankfurter. USD amounts are estimates. Your bank’s rate and fees may vary.' :
        loading ? 'Checking the USD exchange rate…' : 'A recent exchange rate is unavailable. All amounts are in Brazilian reais.'
    }
    const gift = program[1] / 38
    const monthly = convert ? program[1] / reference.rate : program[1]
    const sum = document.getElementById('giftSum')
    document.getElementById('giftAmount').textContent = convert ? usd(gift) : 'R$\u00a0' + gift
    document.getElementById('giftResult').textContent = convert ? '≈ US$' : '= R$\u00a0'
    sum.dataset.count = String(monthly)
    sum.dataset.digits = convert ? '2' : '0'
    sum.textContent = convert ? dollars.format(monthly) : monthly.toLocaleString(enabled ? 'en-US' : 'pt-BR')
    if (enabled) {
      const money = value => convert ? usd(value) : 'R$' + value.toLocaleString('en-US')
      const estimate = convert ? 'about ' : ''
      document.querySelector('[data-i18n="exampleText"]').textContent =
        'With 38 people giving ' + estimate + money(gift) + ' each month, we could cover the monthly installment of ' +
        money(program[1]) + '. Over ten months, that adds up to ' + money(program[1] * 10) +
        '. The ' + money(program[0]) + ' deposit is separate.'
    }
    cards.forEach((card,i)=>{
      const original = card.querySelector('.original')
      const brl = (i?'10 × ':'')+'R$ '+program[i].toLocaleString(enabled?'en-US':'pt-BR')
      card.querySelector('.big').textContent = convert ? (i?'10 × ':'')+usd(program[i]) : brl
      original.hidden = !convert
      original.textContent = convert ? brl : ''
    })
    preview()
  }
  async function refresh() {
    loading = true
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),5000)
    try {
      const response = await fetch(source,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
      if (!response.ok) return
      const data = await response.json()
      if (data.base === 'USD' && data.quote === 'BRL' && recent(data) && (!recent(reference) || data.date >= reference.date)) reference = data
    } catch {
      // Sem conexão, preservar somente uma referência recente e datada.
    } finally {
      clearTimeout(timer)
      checked = Date.now()
      loading = false
      if (enabled) render()
    }
  }
  input.addEventListener('input',preview)
  input.form.addEventListener('reset',()=>{helper.hidden=true})
  return englishMode => {
    enabled = englishMode
    if (enabled && !loading && Date.now()-checked > 3600000) refresh()
    render()
  }
})()

