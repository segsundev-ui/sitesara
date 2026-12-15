import {readFileSync,accessSync} from 'node:fs'
const page=readFileSync('public/index.html','utf8')
for (const [,file] of page.matchAll(/(?:src|href|srcset)="(\/[^ "]+)[" ]/g)) accessSync('public'+file)
for (const [,anchor] of page.matchAll(/href="#([^"]+)"/g)) {
  if(!page.includes('id="'+anchor+'"')) throw Error('Link inválido: '+anchor)
}
console.log('Arquivos e links internos verificados.')
