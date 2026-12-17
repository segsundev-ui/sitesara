import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.js':'text/javascript; charset=utf-8','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'}
http.createServer(async(req,res)=>{
  let path=req.url.split('?')[0]
  if (!/^\/[a-z0-9/.-]*$/i.test(path)||path.includes('..')||!['GET','HEAD'].includes(req.method)) return res.writeHead(400).end()
  if(!extname(path)&&!path.endsWith('/')) return res.writeHead(301,{Location:path+'/'}).end()
  if(path.endsWith('/')) path+='index.html'
  try{
    const file=await readFile(new URL('./public'+path,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(path)]||'text/plain','Cache-Control':'no-store'})
    res.end(file)
  }catch{res.writeHead(404).end('404')}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
