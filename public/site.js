'use strict'
let message = ['','']
function updateStatus(...texts) {
  if (texts.length) message = texts
  const status = document.querySelector('[role=status]')
  status.classList.toggle('sent',message.length === 4)
  status.textContent = t(message[0],message[1])
  if (message.length === 4) {
    const title = document.createElement('strong')
    title.textContent = status.textContent
    status.replaceChildren(title,t(message[2],message[3]))
  }
}
function updateWhatsApp() {
  const contact = document.querySelector('#whatsapp')
  const phone = String(window.SARA_WHATSAPP || '').trim()
  if (!/^[1-9][0-9]{7,14}$/.test(phone)) return
  const text = t('Olá, Sara! Vim pelo seu site e gostaria de ajudar na sua formação missionária. Como posso contribuir?',
    'Hi Sara! I found you through your website and would like to support your ministry training. How can I help?')
  contact.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text)
  contact.removeAttribute('aria-disabled')
}
updateWhatsApp()

if (document.querySelector('#pix')) initHome()
function initHome() {
  const pix = document.querySelector('#pix')
  const pixKey = String(window.SARA_PIX_KEY || '').trim()
  if (/^\+55\d{10,11}$/.test(pixKey)) document.querySelector('#pixKeyValue').textContent = pixKey.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, '+55 $1 $2-$3')
  else document.querySelector('#pixKeyRow').hidden = document.querySelector('#copyPixKey').hidden = true
  document.querySelector('#copyPixKey').addEventListener('click', async () => {
    const button = document.querySelector('#copyPixKey')
    try {
      await navigator.clipboard.writeText(pixKey)
      button.textContent = t('✓ Chave Pix copiada','✓ Pix key copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('#pixKeyValue'))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      button.textContent = t('Seleção pronta para copiar','Selection ready to copy')
    }
    setTimeout(() => button.textContent = t('Copiar chave Pix',english.copyPixKey), 2600)
  })
  if (window.SARA_PIX_URL) {
    try {
      const url = new URL(window.SARA_PIX_URL)
      if (url.protocol === 'https:' && !url.username && !url.password) {
        pix.href = url.href
        pix.removeAttribute('aria-disabled')
      }
    } catch { /* Sem link válido, manter o aviso. */ }
  }

  const chapters = [...document.querySelectorAll('.nav a')].map(link => ({
    link, section:document.querySelector(link.hash)
  }))
  let active, queued = false
  function markChapter() {
    queued = false
    const current = chapters.filter(c => c.section.getBoundingClientRect().top <= Math.max(110,innerHeight * .28)).pop()
    if (current === active) return
    active?.link.removeAttribute('aria-current')
    current?.link.setAttribute('aria-current','location')
    active = current
  }
  function scheduleChapter() {
    if (!queued) requestAnimationFrame(markChapter)
    queued = true
  }
  addEventListener('scroll',scheduleChapter,{passive:true})
  addEventListener('resize',scheduleChapter)
  markChapter()

  document.querySelectorAll('.copybtn').forEach(button => {
    button.onclick = async () => {

      const list = document.querySelector('#accounts')
      const details = [...list.querySelectorAll('.bank-group')].map(group => [group.querySelector('.eyebrow').textContent,...[...group.querySelectorAll('.bank-row')].map(row => [...row.children].map(child => child.textContent).join(' — '))].join('\n')).join('\n\n')
      try {
        await navigator.clipboard.writeText(details)
        button.textContent = t('✓ Dados copiados','✓ Copied')
      } catch {
        const range = document.createRange()
        range.selectNodeContents(list)
        getSelection().removeAllRanges()
        getSelection().addRange(range)
        button.textContent = t('Seleção pronta para copiar','Selection ready to copy')
      }
      setTimeout(() => button.textContent = t('Copiar dados bancários',english.copyBank), 2600)
    }
  })
}

const phoneInput = document.getElementById('phone')
const country = document.getElementById('country')
const hint = document.getElementById('phoneHint')
const phoneLib = window.libphonenumber
function populateCountries() {
  if (!phoneLib) return
  const keep = country.value || 'BR'
  const locale = t('pt-BR','en')
  const names = typeof Intl.DisplayNames === 'function' && new Intl.DisplayNames([locale],{type:'region'})
  const label = code => (names ? names.of(code) : code) + ' (+' + phoneLib.getCountryCallingCode(code) + ')'
  const group = document.createElement('optgroup')
  group.label = t('Outros países','Other countries')
  const other = phoneLib.getCountries().filter(code => code !== 'BR').map(code => new Option(label(code),code))
  other.sort((a,b) => a.text.localeCompare(b.text,locale))
  group.append(...other)
  country.replaceChildren(new Option(label('BR'),'BR',true),group)
  country.value = keep
}
function validatePhone() {
  const value = phoneInput.value.trim()
  const br = country.value === 'BR'
  phoneInput.placeholder = br ? '(11) 99999-9999' : t('Número local','National number')
  const normal = br ? t('Informe o DDD e o número do celular ou fixo.','Enter the two-digit area code and mobile or landline number.') :
    t('Digite o número nacional, sem o código do país.','Enter the national number without the country code.')
  const error = t('Confira o número e o país selecionado.','Check the number and selected country.')
  let parsed
  if (phoneLib && value && /^\+?[0-9 ().-]+$/.test(value)) {
    parsed = phoneLib.parsePhoneNumberFromString(value,{defaultCountry:country.value,extract:false})
  }
  const invalid = value && (!parsed?.isValid() || parsed.country !== country.value)
  phoneInput.setCustomValidity(invalid ? error : '')
  phoneInput.setAttribute('aria-invalid',String(Boolean(invalid && document.activeElement !== phoneInput)))
  hint.textContent = invalid && document.activeElement !== phoneInput ? error : normal
  return parsed
}
function formatPhone(event) {
  const value = phoneInput.value.trim()
  if (phoneLib && /^\+?[0-9 ().-]+$/.test(value) && !event?.inputType?.startsWith('delete')) {
    const atEnd = phoneInput.selectionStart === phoneInput.value.length
    const typer = new phoneLib.AsYouType(country.value)
    const formatted = typer.input(value)
    const resolved = typer.getNumber()
    if (value.startsWith('+') && resolved?.country && resolved.isValid()) {
      country.value = resolved.country
      phoneInput.value = resolved.formatNational()
    } else if (atEnd || event?.type === 'blur') {
      phoneInput.value = formatted || value
    }
  }
  validatePhone()
}
populateCountries()
validatePhone()
country.onchange = () => {
  phoneInput.value = phoneInput.value.replace(/[^0-9]/g,'')
  formatPhone()
}
phoneInput.addEventListener('input',formatPhone)
phoneInput.addEventListener('blur',formatPhone)
phoneInput.addEventListener('change',validatePhone)
const form = document.querySelector('#form')
if (form) {
  const button = form.querySelector('button')
  const ready = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.SARA_SCRIPT)
  button.disabled = !ready
  if (!ready) updateStatus('Envio ainda indisponível. A conexão com o Google está pendente.','Submission is unavailable until Google is connected.')
  let last = '', id, busy = false
  form.addEventListener('input', () => {
    if (form.querySelector('.sent')) updateStatus('','')
  })
  form.onsubmit = async event => {
    event.preventDefault()
    if (!ready || busy) return
    const phone = validatePhone()
    if (!form.reportValidity()) return
    const data = new URLSearchParams(new FormData(form))
    data.set('phone',phone ? phone.number : '')
    data.set('country',phone ? country.value : '')
    if (!(Number(data.get('amount').replace(',', '.')) > 0)) {
      updateStatus('Informe um valor maior que zero.','Enter a positive amount.')
      form.elements.amount.focus()
      return
    }
    if (last !== data.toString()) {
      id = crypto.randomUUID()
      last = data.toString()
    }
    data.set('id',id)
    data.set('lang',en ? 'en':'pt')
    busy = true
    form.setAttribute('aria-busy','true')
    for (const field of form.elements) field.disabled = true
    updateStatus('Enviando…','Sending…')
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(),30000)
    try {
      const response = await fetch(window.SARA_SCRIPT, {
        method:'POST',body:data,credentials:'omit',referrerPolicy:'no-referrer',
        signal:controller.signal
      })
      const result = await response.json()
      if (!response.ok || result.ok !== true || result.id !== id) throw Error()
      form.reset()
      validatePhone()
      last = ''
      updateStatus('Formulário enviado com sucesso!', 'Form submitted successfully!',
        'Obrigada por caminhar comigo! Em breve, entrarei em contato com você.',
        'Thank you for joining me on this journey! I’ll be in touch soon.')
      form.querySelector('[role=status]').scrollIntoView({block:'center',behavior:'instant'})
    } catch {
      updateStatus('Não foi possível confirmar o registro. Tente novamente sem alterar os campos.','We couldn’t confirm your submission. Please retry without changing the fields.')
    } finally {
      clearTimeout(timer)
      form.removeAttribute('aria-busy')
      busy = false
      for (const field of form.elements) field.disabled = false
    }
  }
}

document.addEventListener('languagechange',()=>{
  showCurrency(en)
  updateWhatsApp()
  populateCountries()
  validatePhone()
  updateStatus()
})
