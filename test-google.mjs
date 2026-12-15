// Simulação local. Não abre planilhas, não usa a rede e não envia mensagens.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const rows = [], emails = [], cache = new Map()
let failed = false
const sheet = {
  getRange:()=>({
    createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>rows.some(r=>r[0]===id)})}),
    setValue:value=>rows.at(-1)[10]=value
  }),
  appendRow:r=>rows.push(r),getLastRow:()=>rows.length+1
}
const mock = {
  PropertiesService:{getScriptProperties:()=>({getProperty:()=>'test'})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,hasLock:()=>true,releaseLock(){}})},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet,getUrl:()=>'mock'}),flush(){}},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
  MailApp:{sendEmail:msg=>{if(failed)throw Error();emails.push(msg)}},
  ContentService:{createTextOutput:s=>({setMimeType:()=>JSON.parse(s)}),MimeType:{}}
}
runInNewContext(readFileSync('google/Code.gs','utf8'),mock)
const data = {id:crypto.randomUUID(),person:'=1+1',email:'test@example.org',phone:'+55 (11) 99999-0000',kind:'once',amount:'12,50',start:'',website:'',message:'=2+2',consent:'on',lang:'pt'}
const post = change=>mock.doPost({parameter:{...data,...change},contentLength:250}).ok
for (const change of [{email:'invalid'},{amount:'-5'},{website:'spam'},{consent:''},{message:'x'.repeat(801)},{phone:'abc123456789'},{phone:'123'},{phone:'1234567890123456'},{phone:'=12345678'},{phone:'12345678\nBCC:other'}]) assert(!post(change))
assert(post())
assert(post())
assert.equal(rows.length,1)
assert.equal(rows[0][2],"'=1+1")
assert.equal(rows[0][5],12.5)
assert.equal(rows[0][7],"'=2+2")
assert.equal(rows[0][12],"'"+data.phone)
assert.equal(emails.length,1)
assert(emails[0].body.includes(data.phone))
assert(!post({id:crypto.randomUUID()}))
assert(post({id:crypto.randomUUID(),email:'other@example.org',phone:''}))
assert.equal(rows[1][12],'')
assert(emails[1].body.includes('Não informado'))
failed=true
assert(post({id:crypto.randomUUID(),email:'next@example.org',phone:'(11) 3333-2222'}))
assert.equal(rows[2][10],'Verificar envio')
assert(!post({id:crypto.randomUUID(),email:'check@example.org',phone:'+351912345678',country:'BR'}))
failed=false
for (const [country,phone] of [['BR','+5511999990000'],['PT','+351912345678'],['US','+12025550123']]) {
  assert(post({id:crypto.randomUUID(),email:country+'@example.org',phone,country}))
  assert.equal(rows.at(-1)[13],country)
  assert(emails.at(-1).body.includes(phone))
}
console.log('Simulação do formulário concluída sem erros.')

