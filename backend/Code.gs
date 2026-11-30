// Google Apps Script — استقبال الطلبات. التعليمات في README.md
const PRODUCTS_URL='https://raw.githubusercontent.com/USER/REPO/main/products.json'; // عدّله
const PR=PropertiesService.getScriptProperties();
function sheet(){const s=SpreadsheetApp.getActiveSpreadsheet();let t=s.getSheetByName('Orders');if(!t){t=s.insertSheet('Orders');t.appendRow(['ID','التاريخ','الاسم','الموبايل','المحافظة','المنطقة','العنوان','التوصيل','الطلب','الإجمالي','حوّل من','الصورة','الحالة'])}return t}
const out=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doPost(e){try{
 const d=JSON.parse(e.postData.contents),by={};JSON.parse(UrlFetchApp.fetch(PRODUCTS_URL).getContentText()).forEach(p=>by[p.id]=p);
 let sub=0;const lines=d.items.map(i=>{const p=by[i.id];if(!p)throw 'bad item';const q=Math.max(1,Math.min(20,i.qty|0));sub+=p.price*q;return p.name+' × '+q});
 if(!d.payFrom&&!d.shot)throw 'no proof';
 const id='LG'+Math.random().toString(36).slice(2,7).toUpperCase(),total=sub+Math.max(0,Math.min(200,d.fee|0));
 let url='';if(d.shot)url=DriveApp.createFile(Utilities.newBlob(Utilities.base64Decode(d.shot.split(',')[1]),'image/jpeg',id+'.jpg')).getUrl();
 sheet().appendRow([id,new Date(),d.name,"'"+d.phone,d.gov,d.city,d.address,d.delivery,lines.join('، '),total,"'"+(d.payFrom||''),url,'قيد التأكيد']);
 const link=ScriptApp.getService().getUrl()+'?key='+PR.getProperty('ADMIN_KEY')+'&id='+id+'&action=';
 const m=`طلب جديد ${id}\n${d.name} - ${d.phone}\n${d.gov} - ${d.city}\n${d.address}\n${d.delivery}\n${lines.join('، ')}\nالإجمالي: ${total} ج.م\nحوّل من: ${d.payFrom||'—'}\nالصورة: ${url||'—'}\n\nتأكيد الدفع: ${link}confirm\nرفض: ${link}reject`;
 MailApp.sendEmail(Session.getEffectiveUser().getEmail(),'طلب جديد '+id,m);
 const t=PR.getProperty('TG_TOKEN'),c=PR.getProperty('TG_CHAT');if(t&&c)UrlFetchApp.fetch('https://api.telegram.org/bot'+t+'/sendMessage',{method:'post',payload:{chat_id:c,text:m}});
 return out({ok:1,id})}catch(x){return out({ok:0,error:String(x)})}}
function doGet(e){const a=e.parameter,t=sheet(),v=t.getDataRange().getValues(),r=v.findIndex(x=>x[0]==a.id);
 if(r<1)return out({ok:0});
 if(a.action=='status')return out({ok:1,status:v[r][12]});
 if(a.key&&a.key==PR.getProperty('ADMIN_KEY')&&(a.action=='confirm'||a.action=='reject')){const s=a.action=='confirm'?'مؤكد':'مرفوض';t.getRange(r+1,13).setValue(s);return ContentService.createTextOutput(a.id+' → '+s)}
 return out({ok:0})}
