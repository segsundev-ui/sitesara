import {readFileSync,accessSync} from 'node:fs'
const pages = ['/', '/historia/', '/missoes/', '/formacao/']
const html = new Map(pages.map(path=>[path, readFileSync('public'+path+'index.html','utf8')]))
for (const [path, page] of html) {
  const image = page.match(/property="og:image" content="([^"]+)"/)?.[1]
  if (!image?.startsWith('https://raw.githubusercontent.com/segsundev-ui/sitesara/') ||
      !page.slice(0,900).includes('property="og:image" content="'+image+'"') ||
      !page.includes('name="twitter:image" content="'+image+'"')) {
    throw Error('Confira a prévia de compartilhamento de '+path)
  }
  accessSync('public/social/'+new URL(image).pathname.split('/').pop())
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
