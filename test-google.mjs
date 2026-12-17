// Simulação local. Não abre planilhas, não usa a rede e não envia mensagens.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const rows = [], emails = [], cache = new Map(), properties = new Map()
const owner='sara@example.org'
let failed = false, active=owner, created=0, filter=false, header, overview
function makeSheet(name){
  const sheet={
    setName(value){name=value},
    setFrozenRows(){},setRowHeight(){},setColumnWidth(){},setColumnWidths(){},
    getFilter:()=>filter,getSheetId:()=>123,
    getRange:key=>({
      createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>rows.some(r=>r[0]===id)})}),
      setValue:value=>rows.at(-1)[10]=value,
      setValues(data){
        if(name==='Apoios') header=data[0]
        else overview=data
        return this
      },
      createFilter(){assert(!filter);filter=true},
      setBackground(){return this},setFontColor(){return this},setFontWeight(){return this},
      setVerticalAlignment(){},setNumberFormat(){},setWrap(){},setDataValidation(){}
    }),
    appendRow:r=>rows.push(r),getLastRow:()=>rows.length+1
  }
  return sheet
}
const sheet=makeSheet('Apoios')
let summary
const book={
  getSheetByName:n=>n==='Apoios'?sheet:summary,
  getSheets:()=>[sheet],insertSheet:n=>summary=makeSheet(n),
  getId:()=>'test',getUrl:()=>'mock',setSpreadsheetTimeZone(){}
}
const hash=s=>createHash('sha256').update(s).digest()
const mock = {
  Session:{getEffectiveUser:()=>({getEmail:()=>active})},
  Utilities:{DigestAlgorithm:{},Charset:{},computeDigest:(_,s)=>Array.from(new Int8Array(hash(s))),formatDate:()=>'17/12/2026 12:00'},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>properties.get(k),setProperty:(k,v)=>properties.set(k,v)})},
  LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>true,hasLock:()=>true,releaseLock(){}})},
  SpreadsheetApp:{create(){created++;return book},openById:()=>book,flush(){},
    newDataValidation:()=>({requireValueInList(){return this},setAllowInvalid(){return this},build(){return {}}})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
  MailApp:{getRemainingDailyQuota:()=>50,sendEmail:msg=>{if(failed)throw Error();emails.push(msg)}},
  ContentService:{createTextOutput:s=>({setMimeType:()=>JSON.parse(s)}),MimeType:{}}
}
// Usar uma conta fictícia somente na cópia em memória.
const source=readFileSync('google/Code.gs','utf8')
runInNewContext(source.replace(/[a-f0-9]{64}/,hash(owner).toString('hex')),mock)
active='other@example.org'
assert.throws(()=>mock.configurar(),/conta Google/)
assert.equal(created,0)
active=owner
mock.configurar()
mock.configurar()
assert.equal(created,1)
assert.equal(header.length,14)
assert.equal(overview.length,7)
assert(filter)
assert.equal(emails.length,0)
const data = {id:crypto.randomUUID(),person:'=1+1',email:'test@example.org',phone:'+55 (11) 99999-0000',kind:'once',amount:'12,50',start:'',website:'',message:'=2+2',consent:'on',lang:'pt'}
const post = change=>mock.doPost({parameter:{...data,...change},contentLength:250}).ok
for (const change of [{email:'invalid'},{amount:'-5'},{website:'spam'},{consent:''},{message:'x'.repeat(801)},{phone:'abc123456789'},{phone:'123'},{phone:'1234567890123456'},{phone:'=12345678'},{phone:'12345678\nBCC:other'}]) assert(!post(change))
active='other@example.org'
assert(!post())
active=owner
assert(post())
assert(post())
assert.equal(rows.length,1)
assert.equal(rows[0][2],"'=1+1")
assert.equal(rows[0][5],12.5)
assert.equal(rows[0][7],"'=2+2")
assert.equal(rows[0][12],"'"+data.phone)
assert.equal(emails.length,1)
assert.equal(emails[0].to,owner)
assert.equal(emails[0].name,'Sara Maia | Site de mantenedores')
assert(emails[0].subject.includes(data.id.slice(0,8).toUpperCase()))
assert(emails[0].body.includes(data.id))
assert(emails[0].body.includes('#gid=123&range=A2:N2'))
assert(emails[0].body.includes(data.phone))
assert(emails[0].body.includes(data.email))
assert.equal(rows[0][10],'Enviado')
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

