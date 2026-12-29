// Paste the installer-generated version into a new private, bound spreadsheet.
const MENU = __PRODUCTS__
const STATES = ['Menunggu konfirmasi','Dikonfirmasi','Selesai','Batal']
const COLUMNS = ['Kode','Waktu WIB','Status','Nama','No. WA','Toples','Subtotal (Rp)','Dibutuhkan','Pembayaran','Penyerahan','Catatan','Rincian'].concat(MENU.map(function(p){return p.name}))

function setup(){
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const props = PropertiesService.getScriptProperties()
  let sheet = book.getSheetByName('Pesanan')
  let summary = book.getSheetByName('Ringkasan')
  if ((sheet || summary) && props.getProperty('BOOK') !== book.getId()) {
    throw Error('Gunakan spreadsheet baru agar data lama tetap aman.')
  }
  if (!sheet) {
    sheet = book.insertSheet('Pesanan',0)
    sheet.getRange(1,1,1,COLUMNS.length).setValues([COLUMNS])
    sheet.getRange(1,1,1,COLUMNS.length).setBackground('#153c31').setFontColor('#ffedc5').setFontWeight('bold')
    sheet.setFrozenRows(1)
    sheet.setFrozenColumns(1)
    sheet.setColumnWidths(1,COLUMNS.length,170)
    sheet.setColumnWidth(1,210)
    sheet.setColumnWidths(10,3,260)
    sheet.getRange('E2:E').setNumberFormat('@')
    sheet.getRange('G2:G').setNumberFormat('#,##0')
    sheet.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES,true).setAllowInvalid(false).build())
  }
  if (!summary) {
    summary = book.insertSheet('Ringkasan',1)
    const data = [['Status','Pesanan','Toples','Subtotal (Rp)']]
    STATES.forEach(function(s,i){
      const condition = '(Pesanan!C2:C=A'+(i+2)+')'
      data.push([s,'=SUMPRODUCT('+condition+'*1)','=SUMPRODUCT('+condition+'*Pesanan!F2:F)','=SUMPRODUCT('+condition+'*Pesanan!G2:G)'])
    })
    data.push(['','','',''],['Varian','Toples selesai','',''])
    MENU.forEach(function(p,i){
      const col = String.fromCharCode(77+i)
      data.push([p.name,'=SUMPRODUCT((Pesanan!C2:C=A4)*Pesanan!'+col+'2:'+col+')','',''])
    })
    summary.getRange(1,1,data.length,4).setValues(data)
    summary.setColumnWidth(1,240)
    summary.setColumnWidths(2,3,150)
    summary.getRange('D2:D5').setNumberFormat('#,##0')
    ;[1,7].forEach(function(row){
      summary.getRange(row,1,1,4).setBackground('#153c31').setFontColor('#ffedc5').setFontWeight('bold')
    })
    summary.getRange('A4:D4').setBackground('#d9edda')
  }
  props.setProperties({BOOK:book.getId(),TOKEN:'__TOKEN__'})
  book.setActiveSheet(sheet)
}

function reply_(value){
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)
}

function safe_(value){
  // Keep free text and phone numbers literal, including leading zeroes.
  return value ? "'"+String(value) : ''
}

function doPost(e){
  try {
    const input = JSON.parse(e.postData.contents)
    const props = PropertiesService.getScriptProperties()
    if (!input.token || input.token !== props.getProperty('TOKEN')) return reply_({ok:false})
    const book = SpreadsheetApp.openById(props.getProperty('BOOK'))
    const sheet = book.getSheetByName('Pesanan')
    if (!sheet || sheet.getRange(1,1,1,COLUMNS.length).getValues()[0].join('|')!==COLUMNS.join('|')) return reply_({ok:false})
    if (input.check === true) return reply_({ok:true,ready:true})
    const o = input.order
    if (!o || !/^RK-\d{8}-[A-Z0-9]{7}$/.test(o.reference)) return reply_({ok:false})
    const lock = LockService.getScriptLock()
    lock.waitLock(7000)
    try {
      const last = sheet.getLastRow()
      const found = last>1 && sheet.getRange(2,1,last-1,1).createTextFinder(o.reference).matchEntireCell(true).findNext()
      if (!found) {
        const row = [o.reference,Utilities.formatDate(new Date(),'Asia/Jakarta','yyyy-MM-dd HH:mm:ss'),STATES[0],
          safe_(o.name),safe_(o.contact),o.jars,o.subtotal,safe_(o.date),safe_(o.payment),safe_(o.delivery),safe_(o.notes),safe_(o.details)]
        MENU.forEach(function(p){row.push(o.quantities[p.id] || 0)})
        if (last>=sheet.getMaxRows()) {
          sheet.insertRowsAfter(last,100)
          sheet.getRange(last+1,3,100,1).setDataValidation(sheet.getRange('C2').getDataValidation())
        }
        sheet.getRange(last+1,1,1,row.length).setValues([row])
        SpreadsheetApp.flush()
      }
      return reply_({ok:true,reference:o.reference})
    } finally {
      lock.releaseLock()
    }
  } catch(err) {
    return reply_({ok:false})
  }
}
