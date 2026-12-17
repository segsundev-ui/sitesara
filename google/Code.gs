// Execute configurar na conta da Sara. Implante o aplicativo como a própria Sara.
const props = PropertiesService.getScriptProperties();
const FUSO = 'America/Sao_Paulo';
const CABECALHOS = ['Protocolo','Registro','Nome','E-mail','Tipo','Valor (R$)','Início','Mensagem','Idioma','Consentimento','Aviso por e-mail','Acompanhamento','Telefone','País do telefone'];

// Confere a conta indicada sem gravar o endereço em texto aberto no repositório.
function contaSara() {
  const email = Session.getEffectiveUser().getEmail().trim().toLowerCase();
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,email,Utilities.Charset.UTF_8);
  const hash = bytes.map(b => (b & 255).toString(16).padStart(2,'0')).join('');
  if (hash !== '5ca3436a11f77156beb2a0e1dac4564fe27a4b1d426d21a6b48712c3dbf6c2d0') {
    throw Error('Use a conta Google da Sara para configurar e implantar o aplicativo.');
  }
  return email;
}

function configurar() {
  const email = contaSara();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const id = props.getProperty('SHEET_ID');
    const book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('Sara Maia — Controle de mantenedores');
    if (!id) {
      book.getSheets()[0].setName('Apoios');
      props.setProperty('SHEET_ID',book.getId());
    }
    const sheet = book.getSheetByName('Apoios');
    if (!sheet) throw Error('Confira o nome da aba Apoios antes de continuar.');
    book.setSpreadsheetTimeZone(FUSO);
    sheet.getRange('A1:N1').setValues([CABECALHOS]).setBackground('#173b32')
      .setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1,36);
    [175,160,210,230,100,125,100,320,85,130,150,165,160,145].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
    sheet.getRange('B2:B').setNumberFormat('dd/mm/yyyy hh:mm');
    sheet.getRange('F2:F').setNumberFormat('"R$" #,##0.00');
    sheet.getRange('G2:G').setNumberFormat('@');
    sheet.getRange('H2:H').setWrap(true);
    sheet.getRange('M2:M').setNumberFormat('@');
    sheet.getRange('L2:L').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Novo','Em contato','Confirmado','Encerrado'],true).setAllowInvalid(false).build());
    if (!sheet.getFilter()) sheet.getRange('A1:N').createFilter();

    const resumo = book.getSheetByName('Resumo') || book.insertSheet('Resumo');
    resumo.getRange('A1:B7').setValues([
      ['Sara Maia · Site','Intenções de apoio'],
      ['Formulários registrados','=COUNTA(Apoios!A2:A)'],
      ['Aguardando contato','=SUMPRODUCT(--(Apoios!L2:L="Novo"))'],
      ['Apoio mensal previsto','=SUMPRODUCT((Apoios!E2:E="Mensal")*(Apoios!L2:L<>"Encerrado")*Apoios!F2:F)'],
      ['Ofertas únicas previstas','=SUMPRODUCT((Apoios!E2:E="Única")*(Apoios!L2:L<>"Encerrado")*Apoios!F2:F)'],
      ['Avisos a verificar','=SUMPRODUCT((Apoios!A2:A<>"")*(Apoios!K2:K<>"Enviado"))'],
      ['Valores declarados','Sem confirmação de pagamento']
    ]);
    resumo.setColumnWidths(1,2,265);
    resumo.getRange('A1:B1').setBackground('#173b32').setFontColor('#ffffff').setFontWeight('bold');
    resumo.getRange('B4:B5').setNumberFormat('"R$" #,##0.00');
    resumo.getRange('A6:B6').setBackground('#f3ead7');
    resumo.setFrozenRows(1);
    SpreadsheetApp.flush();
    props.setProperty('EMAIL',email);
    console.log('Planilha: '+book.getUrl()+' | De e para: '+email+' | Cota disponível: '+MailApp.getRemainingDailyQuota());
  } finally {
    lock.releaseLock();
  }
}

const DDI = {"AC":"247","AD":"376","AE":"971","AF":"93","AG":"1","AI":"1","AL":"355","AM":"374","AO":"244","AR":"54","AS":"1","AT":"43","AU":"61","AW":"297","AX":"358","AZ":"994","BA":"387","BB":"1","BD":"880","BE":"32","BF":"226","BG":"359","BH":"973","BI":"257","BJ":"229","BL":"590","BM":"1","BN":"673","BO":"591","BQ":"599","BR":"55","BS":"1","BT":"975","BW":"267","BY":"375","BZ":"501","CA":"1","CC":"61","CD":"243","CF":"236","CG":"242","CH":"41","CI":"225","CK":"682","CL":"56","CM":"237","CN":"86","CO":"57","CR":"506","CU":"53","CV":"238","CW":"599","CX":"61","CY":"357","CZ":"420","DE":"49","DJ":"253","DK":"45","DM":"1","DO":"1","DZ":"213","EC":"593","EE":"372","EG":"20","EH":"212","ER":"291","ES":"34","ET":"251","FI":"358","FJ":"679","FK":"500","FM":"691","FO":"298","FR":"33","GA":"241","GB":"44","GD":"1","GE":"995","GF":"594","GG":"44","GH":"233","GI":"350","GL":"299","GM":"220","GN":"224","GP":"590","GQ":"240","GR":"30","GT":"502","GU":"1","GW":"245","GY":"592","HK":"852","HN":"504","HR":"385","HT":"509","HU":"36","ID":"62","IE":"353","IL":"972","IM":"44","IN":"91","IO":"246","IQ":"964","IR":"98","IS":"354","IT":"39","JE":"44","JM":"1","JO":"962","JP":"81","KE":"254","KG":"996","KH":"855","KI":"686","KM":"269","KN":"1","KP":"850","KR":"82","KW":"965","KY":"1","KZ":"7","LA":"856","LB":"961","LC":"1","LI":"423","LK":"94","LR":"231","LS":"266","LT":"370","LU":"352","LV":"371","LY":"218","MA":"212","MC":"377","MD":"373","ME":"382","MF":"590","MG":"261","MH":"692","MK":"389","ML":"223","MM":"95","MN":"976","MO":"853","MP":"1","MQ":"596","MR":"222","MS":"1","MT":"356","MU":"230","MV":"960","MW":"265","MX":"52","MY":"60","MZ":"258","NA":"264","NC":"687","NE":"227","NF":"672","NG":"234","NI":"505","NL":"31","NO":"47","NP":"977","NR":"674","NU":"683","NZ":"64","OM":"968","PA":"507","PE":"51","PF":"689","PG":"675","PH":"63","PK":"92","PL":"48","PM":"508","PR":"1","PS":"970","PT":"351","PW":"680","PY":"595","QA":"974","RE":"262","RO":"40","RS":"381","RU":"7","RW":"250","SA":"966","SB":"677","SC":"248","SD":"249","SE":"46","SG":"65","SH":"290","SI":"386","SJ":"47","SK":"421","SL":"232","SM":"378","SN":"221","SO":"252","SR":"597","SS":"211","ST":"239","SV":"503","SX":"1","SY":"963","SZ":"268","TA":"290","TC":"1","TD":"235","TG":"228","TH":"66","TJ":"992","TK":"690","TL":"670","TM":"993","TN":"216","TO":"676","TR":"90","TT":"1","TV":"688","TW":"886","TZ":"255","UA":"380","UG":"256","US":"1","UY":"598","UZ":"998","VA":"39","VC":"1","VE":"58","VG":"1","VI":"1","VN":"84","VU":"678","WF":"681","WS":"685","XK":"383","YE":"967","YT":"262","ZA":"27","ZM":"260","ZW":"263"};

function validar(d) {
  const keys = ['id','person','email','kind','amount','start','message','website','consent','lang'];
  if (!d || keys.some(k => typeof d[k] !== 'string') || d.website || d.consent !== 'on') return false;
  d.person = d.person.trim();
  d.email = d.email.trim();
  if (d.phone !== undefined && typeof d.phone !== 'string') return false;
  d.phone = (d.phone || '').trim();
  d.country = d.country || '';
  if (d.country && (typeof d.country !== 'string' || !/^[A-Z]{2}$/.test(d.country) || !DDI[d.country] || !d.phone.startsWith('+' + DDI[d.country]) || !/^\+[1-9][0-9]{5,14}$/.test(d.phone))) return false;
  if (d.country === 'BR' && !/^\+55[1-9][1-9](?:9[0-9]{8}|[2-5][0-9]{7})$/.test(d.phone)) return false;
  if (!d.country && d.phone && (d.phone.length > 25 || !/^\+?[0-9 ().-]+$/.test(d.phone) || !/^\d{8,15}$/.test(d.phone.replace(/\D/g,'')))) return false;
  return /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(d.id)
    && d.person.length > 0 && d.person.length <= 90 && !/[\r\n\x00]/.test(d.person)
    && d.email.length <= 150 && /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(d.email)
    && ['once','monthly'].includes(d.kind) && ['pt','en'].includes(d.lang)
    && /^\d{1,7}([.,]\d{1,2})?$/.test(d.amount) && Number(d.amount.replace(',','.')) > 0
    && (!d.start || /^\d{4}-(0[1-9]|1[012])$/.test(d.start)) && d.message.length <= 800;
}

function texto(s) {
  return /^[\s\u200b]*[=+@-]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const reply = (ok,id) => ContentService.createTextOutput(JSON.stringify({ok,id})).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    if (!e || e.contentLength > 16000 || !validar(e.parameter)) return reply(false);
    const d = e.parameter;
    const email = contaSara();
    if (props.getProperty('EMAIL') !== email || !props.getProperty('SHEET_ID')) return reply(false);
    if (!lock.tryLock(8000)) return reply(false);
    const book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sheet = book.getSheetByName('Apoios');
    if (sheet.getRange(1,1,sheet.getLastRow(),1).createTextFinder(d.id).matchEntireCell(true).findNext()) return reply(true,d.id);
    const cache = CacheService.getScriptCache();
    const key = 'mail-' + d.email.toLowerCase();
    const minute = 'count-' + Math.floor(Date.now()/60000);
    const count = Number(cache.get(minute) || 0);
    if (cache.get(key) || count >= 30) return reply(false);
    const tipo = d.kind === 'once' ? 'Única' : 'Mensal';
    const valor = Number(d.amount.replace(',','.'));
    const registro = new Date();
    sheet.appendRow([d.id,registro,texto(d.person),texto(d.email),tipo,valor,d.start, texto(d.message),d.lang,'Sim','Pendente','Novo',texto(d.phone),d.country]);
    SpreadsheetApp.flush();
    cache.put(key,'1',60);
    cache.put(minute,String(count+1),65);
    const row = sheet.getLastRow();
    try {
      const protocolo = d.id.slice(0,8).toUpperCase();
      const data = Utilities.formatDate(registro,FUSO,'dd/MM/yyyy HH:mm');
      const link = book.getUrl()+'#gid='+sheet.getSheetId()+'&range=A'+row+':N'+row;
      MailApp.sendEmail({
        to:email,
        name:'Sara Maia | Site de mantenedores',
        subject:'[Site da Sara] Novo apoio · '+tipo+' · #'+protocolo,
        body:[
          'Olá, Sara!',
          'O site recebeu uma nova intenção de apoio em '+data+' (horário de Brasília).',
          'Protocolo: '+d.id,
          'Abrir registro na planilha: '+link,
          '',
          'Contato informado no formulário',
          'Nome: '+d.person,
          'E-mail: '+d.email,
          'Telefone: '+(d.phone || 'Não informado'),
          'País do telefone: '+(d.country || 'Não informado'),
          'Idioma: '+(d.lang === 'pt' ? 'Português' : 'Inglês'),
          '',
          'Contribuição: '+tipo,
          'Valor: R$ '+valor.toFixed(2).replace('.',','),
          'Início previsto: '+(d.start || 'Não informado'),
          'Este registro não confirma pagamento.',
          '',
          'Mensagem do visitante:',
          d.message || 'Sem mensagem.'
        ].join('\n')
      });
      sheet.getRange(row,11).setValue('Enviado');
    } catch (_) {
      sheet.getRange(row,11).setValue('Verificar envio');
    }
    return reply(true,d.id);
  } catch (_) {
    return reply(false);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
