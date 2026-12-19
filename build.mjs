import {readFileSync,accessSync} from 'node:fs'
const pages = ['/', '/historia/', '/missoes/', '/formacao/', '/forms/']
const html = new Map(pages.map(path=>[path, readFileSync('public'+path+'index.html','utf8')]))
for (const [path, page] of html) {
  const canonical = 'https://www.vaicomsara.site'+path
  const images = [...page.matchAll(/property="og:image" content="([^"]+)"/g)].map(match=>match[1])
  if (!images.length || !page.slice(0,900).includes('property="og:image" content="'+images[0]+'"') ||
      !page.includes('rel="canonical" href="'+canonical+'"') ||
      !page.includes('property="og:url" content="'+canonical+'"') ||
      !images.some(image=>page.includes('name="twitter:image" content="'+image+'"'))) {
    throw Error('Confira a prévia de compartilhamento de '+path)
  }
  for (const image of images) {
    const src = new URL(image)
    if (src.protocol !== 'https:' || !['www.vaicomsara.site','raw.githubusercontent.com'].includes(src.hostname)) {
      throw Error('Origem de imagem inválida em '+path)
    }
    accessSync('public/social/'+src.pathname.split('/').pop())
  }
  for (const [,url] of page.matchAll(/(?:src|href|srcset)="([^ "]+)[" ]/g)) {
    const target = new URL(url, 'https://local.test'+path)
    if (target.hostname !== 'local.test') continue
    if (target.pathname.endsWith('/')) {
      const destination = html.get(target.pathname)
      if (!destination || target.hash && !destination.includes('id="'+target.hash.slice(1)+'"')) {
        throw Error('Link inválido em '+path+' → '+url)
      }
    } else accessSync('public'+target.pathname)
  }
}
console.log('Arquivos e links internos verificados em '+pages.length+' páginas.')
