const KEY='malaz_housekeeping_v1';
let db=load(),cur=null,editId=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{clients:[]}}catch(e){return{clients:[]}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('تعذر الحفظ')}}
const $=id=>document.getElementById(id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('en-US');
const wd=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const fd2=d=>{if(!d)return'—';const x=new Date(d+'T00:00');return `${String(x.getDate()).padStart(2,'0')}/${String(x.getMonth()+1).padStart(2,'0')}/${x.getFullYear()} (${wd[x.getDay()]})`};
const bkKey=b=>{const d=String(b.date||'').trim(),t=String(b.time||'').trim();const [h,m]=t.split(':').map(x=>parseInt(x,10));const tm=t&&!isNaN(h)?h*60+(m||0):1e9;return[d||'9999-99-99',tm]};
const bkSort=(a,b)=>{const x=bkKey(a),y=bkKey(b);return x[0]<y[0]?-1:x[0]>y[0]?1:x[1]-y[1]};
const bkSortDesc=(a,b)=>{const x=bkKey(a),y=bkKey(b),nd=v=>v[0]==='9999-99-99',nt=v=>v[1]===1e9;if(nd(x)!==nd(y))return nd(x)?1:-1;if(x[0]!==y[0])return x[0]<y[0]?1:-1;if(nt(x)!==nt(y))return nt(x)?1:-1;return x[1]-y[1]};
const sums=c=>{let t=0,p=0;c.bookings.forEach(b=>{t+=+b.price||0;if(b.paid)p+=+b.price||0});return{t,p,u:t-p}};

function renderHome(){
  const q=$('q').value.trim().toLowerCase();
  const list=db.clients.filter(c=>c.name.toLowerCase().includes(q));
  $('clients').innerHTML=list.length?list.map(c=>{const s=sums(c);return`<div class="card cl" onclick="openClient('${c.id}')">
    <div class="chead"><span class="fi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></span><div><h3>${esc(c.name)}</h3></div></div>
    <div class="tags"><span class="tag">${c.bookings.length} حجز</span>
    ${s.u>0?`<span class="tag r">متبقي ${fmt(s.u)} ج</span>`:(c.bookings.length?'<span class="tag g">مسدد</span>':'')}</div></div>`}).join('')
    :'<div class="empty" style="grid-column:1/-1">لا يوجد بروكرات بعد — أضف أول بروكر من الأعلى</div>';
}
function addClient(){
  const n=$('cn').value.trim();if(!n){$('cn').focus();return}
  db.clients.unshift({id:uid(),name:n,phone:'',bookings:[]});
  save();$('cn').value='';renderHome();
}
function openClient(id){cur=id;resetForm();location.hash='c';route()}
function goHome(){if(location.hash==='#c'){history.back()}else{location.hash='b';route()}}
function showView(v){$('home').classList.toggle('hide',v!=='h');$('cpage').classList.toggle('hide',v!=='c');$('fpage').classList.toggle('hide',v!=='f');$('wpage').classList.toggle('hide',v!=='w');$('clpage').classList.toggle('hide',v!=='cl');$('ntpage').classList.toggle('hide',v!=='nt');$('ntfpage').classList.toggle('hide',v!=='ntf');$('trpage').classList.toggle('hide',v!=='tr');$('rspage').classList.toggle('hide',v!=='rs');$('rsfpage').classList.toggle('hide',v!=='rsf');
  $('mi-h').classList.toggle('act',v==='h'||v==='c'||v==='f');$('mi-w').classList.toggle('act',v==='w');$('mi-cl').classList.toggle('act',v==='cl');$('mi-nt').classList.toggle('act',v==='nt'||v==='ntf');$('mi-tr').classList.toggle('act',v==='tr');$('mi-rs').classList.toggle('act',v==='rs'||v==='rsf');
  document.querySelector('.brand small').textContent=v==='w'?'العمال والمرتبات':v==='cl'?'العملاء':(v==='nt'||v==='ntf')?'ملاحظات':v==='tr'?'المحذوف مؤخراً':(v==='rs'||v==='rsf')?'حجوزات العملاء':'حجوزات البروكر';
  window.scrollTo(0,0)}
function openMenu(){$('ov').classList.add('on');$('drawer').classList.add('on')}
function closeMenu(){$('ov').classList.remove('on');$('drawer').classList.remove('on')}
function goMenu(v){closeMenu();if(v){if(location.hash!=='#'+v){location.hash=v}route()}else{cur=null;if(location.hash!==''){location.hash=''}route()}}
function route(){const h=location.hash,c=cur&&client();try{sessionStorage.setItem('malaz_view',h+'|'+(cur||''))}catch(e){}
  if(h==='#w'){showView('w');loadWk()}
  else if(h==='#cl'){showView('cl');loadCl()}
  else if(h==='#nt'){showView('nt');renderNotes()}
  else if(h==='#ntf'){showView('ntf')}
  else if(h==='#tr'){showView('tr');renderTrash()}
  else if(h==='#rs'){showView('rs');renderRes()}
  else if(h==='#rsf'){showView('rsf')}
  else if(h==='#f'&&c){$('fname').textContent=c.name;showView('f')}
  else if((h==='#c'||h==='#f')&&c){resetForm();showView('c');renderClient()}
  else if(h==='#b'){cur=null;showView('h');renderHome()}
  else{cur=null;showView('rs');renderRes()}}
window.addEventListener('hashchange',route);
/* ===== العملاء (قسم مدمج) ===== */
function b64u8(b){const bin=atob(b.trim());const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder('utf-8').decode(u)}
/* زرار عايم بيظهر وقت تجهيز الملف ومشاركته (علشان قايمة المشاركة محتاجة ضغطة) */
function wkShare(x){
  const b=document.createElement('button');b.className='btn';b.innerHTML='جاري تجهيز الملف…';
  b.style.cssText='position:fixed;left:0;right:0;bottom:24px;margin:auto;width:max-content;z-index:99999';
  document.body.appendChild(b);
  const t0=Date.now(),t=setInterval(()=>{if((!b.dataset.busy&&!/اضغط/.test(b.innerHTML))||Date.now()-t0>120000){clearInterval(t);b.remove()}},600);
  rsSendDoc(x,b);
}
function wkStmtPdf(d){
  const mny=n=>(Math.round((+n||0)*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
  const [yy,mm]=d.month.split('-'),mn=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][+mm-1];
  const advs=d.advs||[],fd=x=>{const [y,mo,dd]=x.split('-');return dd+'/'+mo+'/'+y};
  const advHtml=advs.length?`<div class="sec">تفاصيل السلف اللي أخدها:</div><table class="bt"><thead><tr><th>م</th><th>التاريخ</th><th>المبلغ</th><th>سبب السلفة</th></tr></thead><tbody>${advs.map((a,i)=>`<tr><td>${i+1}</td><td>${fd(a.date)}</td><td>${mny(a.amount)} ج</td><td>${esc(a.note||'—')}</td></tr>`).join('')}</tbody></table>`:'';
  const dl=d.days.map(x=>{const [y,mo,dd]=x.split('-').map(Number);const wd=new Date(y,mo-1,dd).toLocaleDateString('ar-EG',{weekday:'long'});return `<span style="display:inline-block;border:1px solid #c9a050;border-radius:6px;padding:3px 9px;margin:0 0 6px 6px;font-size:12px">${wd} ${String(dd).padStart(2,'0')}/${String(mo).padStart(2,'0')}</span>`}).join('');
  const body=pdfHead('كشف حساب عامل',mn+' '+yy)+
  `<div class="sec">العامل: ${esc(d.name)}</div>
  <table class="bt"><thead><tr><th>المرتب</th><th>قيمة اليوم</th><th>أيام الحضور</th><th>المستحق</th><th>السلف</th><th>الصافي</th></tr></thead><tbody>
  <tr><td>${mny(d.rate)}</td><td>${mny(d.dayRate)}</td><td>${d.p}</td><td>${mny(d.earned)}</td><td>${d.adv?mny(d.adv):'—'}</td><td class="${d.net<0?'rd':'g'}">${mny(d.net)}</td></tr>
  </tbody></table>
  <div class="sec">الأيام اللي اشتغلها في ${mn} ${yy} (${d.p} يوم):</div>
  <div>${dl||'<span>لا توجد أيام حضور مسجلة</span>'}</div>
  ${advHtml}
  <div class="sum"><div class="r"><span>إجمالي المستحق:</span><span>${mny(d.earned)} ج</span></div><div class="r"><span>إجمالي السلف:</span><span class="rd">${mny(d.adv)} ج</span></div></div>
  <div class="due"><b>صافي المستحق:</b><span>${mny(d.net)} ج</span></div>`;
  const wdn=x=>{const [y,mo,dd]=x.split('-').map(Number);return {wd:new Date(y,mo-1,dd).toLocaleDateString('ar-EG',{weekday:'long'}),dt:String(dd).padStart(2,'0')+'/'+String(mo).padStart(2,'0')+'/'+y}};
  const model={title:'كشف حساب عامل',chip:mn+' '+yy,blocks:[
    {t:'sec',x:'العامل: '+d.name},
    {t:'tbl',head:['المرتب','قيمة اليوم','أيام الحضور','المستحق','السلف','الصافي'],rows:[[mny(d.rate),mny(d.dayRate),String(d.p),mny(d.earned),d.adv?mny(d.adv):'—',[mny(d.net),d.net<0?'rd':'g']]]},
    {t:'sec',x:'الأيام اللي اشتغلها في '+mn+' '+yy+' ('+d.p+' يوم):'},
    ...(d.days.length?[{t:'chips',items:d.days.map(x=>{const q=wdn(x);return q.wd+' '+q.dt.slice(0,5)})}]:[]),
    ...(advs.length?[{t:'sec',x:'تفاصيل السلف اللي أخدها:'},{t:'tbl',head:['م','التاريخ','المبلغ','سبب السلفة'],rows:advs.map((a,i)=>[String(i+1),fd(a.date),mny(a.amount)+' ج',a.note||'—'])}]:[]),
    {t:'sum',rows:[['إجمالي المستحق:',mny(d.earned)+' ج'],['إجمالي السلف:',mny(d.adv)+' ج']]},
    {t:'due',label:'صافي المستحق:',val:mny(d.net)+' ج'}]};
  wkShare({model,name:d.name,label:'كشف حساب '+d.month,body,text:'كشف حساب '+d.name+' - Malaz Cleaning',who:'للعامل'});
}
function wkPayPdf(d){
  const mny=n=>(Math.round((+n||0)*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
  let T={p:0,e:0,v:0,n:0};d.rows.forEach(r=>{T.p+=r.p;T.e+=r.earned;T.v+=r.adv;T.n+=r.net});
  const [yy,mm]=d.month.split('-'),mn=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][+mm-1];
  const body=pdfHead('كشف مرتبات العمال',mn+' '+yy)+
  `<div class="sec">كشف مرتبات شهر ${mn} ${yy}:</div>
  <table class="bt"><thead><tr><th>العامل</th><th>المرتب</th><th>قيمة اليوم</th><th>أيام الحضور</th><th>المستحق</th><th>السلف</th><th>الصافي</th></tr></thead><tbody>
  ${d.rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${mny(r.rate)}</td><td>${mny(r.dayRate)}</td><td>${r.p}</td><td>${mny(r.earned)}</td><td>${r.adv?mny(r.adv):'—'}</td><td class="${r.net<0?'rd':'g'}">${mny(r.net)}</td></tr>`).join('')||'<tr><td colspan="7">لا يوجد عمال</td></tr>'}
  </tbody></table>
  <div class="sum"><div class="r"><span>إجمالي المستحق:</span><span>${mny(T.e)} ج</span></div><div class="r"><span>إجمالي السلف:</span><span class="rd">${mny(T.v)} ج</span></div></div>
  <div class="due"><b>إجمالي الصافي:</b><span>${mny(T.n)} ج</span></div>`;
  pdfOpen(pdfDoc('كشف مرتبات '+d.month+' - Malaz Cleaning',body));
}
function loadWk(){const f=$('wkFrame');if(!f.dataset.ok){f.dataset.ok='1';f.src='./modules/workers.html'}}
function loadCl(){const f=$('clFrame');if(!f.dataset.ok){f.dataset.ok='1';f.src='./modules/clients.html'}}
function gToast(m,ms){const t=$('gtoast');t.textContent=m;t.classList.add('show');clearTimeout(gToast.t);gToast.t=setTimeout(()=>t.classList.remove('show'),ms||2200)}
window.addEventListener('message',async ev=>{
  const f=[$('clFrame'),$('wkFrame')].find(x=>x&&ev.source===x.contentWindow);if(!f||!ev.data)return;
  const d=ev.data,reply=m=>ev.source.postMessage({type:'contacts',...m},'*');
  if(d.type==='cl-h'){f.style.height=Math.max(200,d.h)+'px'}
  else if(d.type==='cl-top'){window.scrollTo({top:0,behavior:'smooth'})}
  else if(d.type==='cl-toast'){gToast(d.msg)}
  else if(d.type==='wk-pdf'){wkPayPdf(d)}
  else if(d.type==='wk-stmt'){wkStmtPdf(d)}
  else if(d.type==='trash-add'&&d.kind==='client'&&d.data){trashAdd({kind:'client',label:d.data.name||'عميل',data:d.data})}
  else if(d.type==='trash-add'&&d.kind==='worker'&&d.data&&d.data.worker){trashAdd({kind:'worker',label:d.data.worker.name||'عامل',data:d.data})}
  else if(d.type==='trash-add'&&d.kind==='advance'&&d.data&&d.data.adv){trashAdd({kind:'advance',label:fmt(d.data.adv.amount)+' ج'+(d.data.wname?' — '+d.data.wname:''),data:d.data})}
  else if(d.type==='pick-contact'){
    if(!('contacts' in navigator)||!('ContactsManager' in window)){reply({error:'المتصفح ده مش بيدعم اختيار جهات الاتصال. شغال على كروم أندرويد.'});return}
    try{
      const res=await navigator.contacts.select(['name','tel'],{multiple:true});
      reply({list:res.filter(c=>c.tel&&c.tel.length).map(c=>({name:(c.name&&c.name[0])||'',tel:c.tel[0]}))});
    }catch(e){reply({error:'تعذر فتح جهات الاتصال. جرّب تفتح الملف من كروم على أندرويد.'})}
  }
});

const client=()=>db.clients.find(c=>c.id===cur);
function renderClient(){
  const c=client();if(!c)return goHome();
  $('ctitle').innerHTML=esc(c.name);
  const s=sums(c);
  $('stats').innerHTML=`<div class="stat"><div>عدد الحجوزات</div><b>${c.bookings.length}</b></div>
  <div class="stat"><div>الإجمالي</div><b>${fmt(s.t)}</b></div>
  <div class="stat"><div>المدفوع</div><b style="color:var(--green)">${fmt(s.p)}</b></div>
  <div class="stat"><div>المتبقي</div><b style="color:var(--red)">${fmt(s.u)}</b></div>`;
  const rows=[...c.bookings].sort(bkSortDesc);
  $('bl').innerHTML=rows.length?rows.map(b=>`<div class="bk">
    <div class="hd"><span class="chip t">${esc(b.type)}</span>
    <button class="chip ${b.paid?'g':'r'}" onclick="togglePaid('${b.id}')">${b.paid?'مدفوع':'غير مدفوع'}</button></div>
    <div class="gr">
      <div><small>المكان</small><b>${esc(b.place)}</b></div>
      <div><small>رقم الوحدة</small><b>${esc(b.unit)}</b></div>
      <div><small>يوم التنظيف</small><b>${fd2(b.date)}</b></div>
      <div><small>الساعة</small><b>${rsTime(b.time)}</b></div>
      <div><small>القائم بالتنظيف</small><b>${esc(b.cleaner)||'—'}</b></div>
      <div><small>الحساب</small><b class="pr">${fmt(b.price)} ج</b></div>
    </div>
    <div class="ft"><button class="btn gray sm" onclick="editB('${b.id}')"><i class="fas fa-pen"></i> تعديل</button><button class="btn red sm" onclick="delB('${b.id}')"><i class="fas fa-trash"></i> حذف</button></div>
  </div>`).join(''):'<div class="empty">لا توجد حجوزات لهذا البروكر</div>';
}
function saveBooking(){
  const c=client();
  const b={type:$('bt').value.trim(),place:$('bp').value.trim(),unit:$('bu').value.trim(),date:$('bd').value,time:bGetTime(),cleaner:$('bc').value.trim(),price:+$('bm').value||0,paid:$('bs').value==='1'};
  if(!b.place||!b.unit){alert('اكتب المكان ورقم الوحدة');return}
  if(editId){Object.assign(c.bookings.find(x=>x.id===editId),b)}else{c.bookings.push({id:uid(),...b})}
  save();closeForm();
}
function editB(id){
  const b=client().bookings.find(x=>x.id===id);editId=id;
  $('bt').value=b.type;$('bp').value=b.place;$('bu').value=b.unit;$('bd').value=b.date;bSetTime(b.time);$('bc').value=b.cleaner;$('bm').value=b.price;$('bs').value=b.paid?'1':'0';
  $('ftitle').textContent='تعديل حجز';$('sv').textContent='تحديث الحجز';location.hash='f';route();
}
function bSetPeriod(v){const e=$('b_tp');e.value=v;e.textContent=v==='pm'?'م':'ص'}
function bTogglePeriod(){bSetPeriod($('b_tp').value==='pm'?'am':'pm')}
function bSetTime(t){
  if(!t){$('b_th').value='';$('b_tm').value='';bSetPeriod('am');return}
  const [h,m]=t.split(':').map(Number);bSetPeriod(h<12?'am':'pm');$('b_th').value=(h%12)||12;$('b_tm').value=String(m||0).padStart(2,'0');
}
function bGetTime(){
  let h=parseInt($('b_th').value,10);if(isNaN(h))return '';
  h=Math.min(12,Math.max(1,h));let m=parseInt($('b_tm').value,10);if(isNaN(m))m=0;m=Math.min(59,Math.max(0,m));
  const pm=$('b_tp').value==='pm';h=pm?(h===12?12:h+12):(h===12?0:h);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
}
function resetForm(){editId=null;['bt','bp','bu','bd','bc','bm'].forEach(i=>$(i).value='');bSetTime('');$('bs').value='0';
  $('ftitle').textContent='إضافة حجز';$('sv').textContent='حفظ الحجز'}
function openForm(){resetForm();$('bd').value=rsTodayStr();location.hash='f';route()}
function closeForm(){if(location.hash==='#f'){history.back()}else{location.hash='c';route()}}
function togglePaid(id){const b=client().bookings.find(x=>x.id===id);b.paid=!b.paid;save();renderClient()}
function delB(id){if(!confirm('حذف هذا الحجز؟\nهيتنقل للمحذوف مؤخراً وتقدر ترجعه خلال 30 يوم.'))return;const c=client(),b=c.bookings.find(x=>x.id===id);if(b)trashAdd({kind:'booking',brokerId:c.id,brokerName:c.name,label:((b.place||'')+' '+(b.unit||'')).trim()||'حجز',data:b});c.bookings=c.bookings.filter(x=>x.id!==id);save();renderClient()}
function delClient(){if(!confirm('حذف البروكر وكل حجوزاته؟\nهيتنقل للمحذوف مؤخراً وتقدر ترجعه خلال 30 يوم.'))return;const bc=client();if(bc)trashAdd({kind:'broker',label:bc.name,data:bc});db.clients=db.clients.filter(c=>c.id!==cur);save();cur=null;goHome()}

const WM_D='M1135 430l17 -4 244 1 4 -1 2 -3 15 -74 0 -2 -2 -1 -3 1 -5 8 -12 15 -17 18 -18 12 -13 5 -12 4 -19 2 -71 1 -2 -1 -1 -1 1 -3 30 -47 105 -165 18 -26 1 -2 0 -2 -4 -1 -195 0 -17 0 -3 1 -6 20 -11 45 0 3 1 1 4 -1 14 -19 13 -14 12 -9 12 -6 17 -5 12 -2 55 0 2 1 1 2 -11 17 -102 159 -36 56 -3 2 -7 -3 -7 -6 -5 -10 -4 -13 -1 -18 -1 -113 -2 -15 -4 -11 -6 -13 -8 -12 -9 -10 -12 -9 -15 -9 -13 -5 -15 -4 -19 -3 -11 -1 -28 1 -21 3 -11 3 -14 6 -12 6 -10 6 -13 12 -3 4 -3 4 3 18 5 16 2 2 3 -1 5 -19 6 -12 7 -9 11 -10 13 -7 11 -4 12 -2 20 0 14 2 13 6 9 6 9 10 7 11 5 15 2 18 -1 4 -2 1 -8 3 -43 11 -43 12 -27 11 -12 6 -9 6 -11 11 -9 12 -6 13 -3 12 -1 14 2 11 4 14 6 11 5 7 0 2 -3 3 -6 3 -5 1 -6 1 -5 -1 -4 -2 -5 -3 -4 -5 -3 -6 -3 -10 -3 -25 1 -354 -1 -2 -2 -2 -11 1 -15 6 -41 21 -33 18 -2 2 0 2 7 0 8 3 7 6 3 4 3 5 4 15 0 280 0 9 4 19 -1 2 -2 3 -12 9 -11 4 -6 0 -5 -1 -6 -3 -3 -3 -4 -4 -3 -7 -3 -11 -1 -18 0 -104 -2 -18 -6 -20 -6 -12 -10 -14 -14 -13 -20 -12 -14 -6 -14 -4 -15 -2 -10 -1 -20 0 -16 1 -15 3 -12 3 -21 9 -10 6 -9 6 -11 10 -4 6 -1 3 1 6 3 13 4 13 1 1 2 1 2 -2 3 -14 7 -13 8 -12 11 -10 14 -8 14 -4 19 -2 16 2 12 3 8 4 8 6 8 8 6 9 3 7 3 9 3 12 0 11 -2 3 -81 21 -34 13 -14 6 -13 9 -10 10 -9 11 -6 12 -4 13 0 18 1 9 2 8 7 14 9 12 11 9 18 8 13 4 17 2 17 0 15 -3 18 -6 13 -6 10 -6 21 -18 2 0 2 1 3 8 5 8 10 11 8 5 8 3 19 4 23 0 16 -3 18 -7 10 -6 12 -8 2 1 10 10 9 6 11 4 11 3 23 1 11 -2 8 -1 14 -5 20 -12 16 9 16 6 17 3 18 0 20 -3 11 -3 13 -5 16 -10 23 -19 3 2 3 9 7 11 6 6 9 6 10 4 15 3 13 1 14 -1zM1754 426l-1 -2 -8 -5 -5 -6 -4 -10 -1 -9 0 -294 -2 -3 -3 -1 -6 1 -47 15 -1 2 0 2 8 3 4 5 3 7 1 7 1 257 -1 8 -4 10 -5 6 -7 4 -1 2 0 1 2 1 73 0 4 -1zM2390 178l6 -3 3 -3 4 -4 3 -4 2 -10 0 -5 -2 -6 -5 -9 -9 -6 -9 -2 -9 1 -7 4 -5 8 -3 6 -1 6 1 10 4 7 7 7 4 2 6 2 10 -1zM531 477l1 -2 -2 -2 -12 -2 -10 -3 -12 -5 -11 -7 -13 -13 -6 -9 -8 -17 -6 -20 -2 -12 -2 -17 0 -122 -1 -14 -2 -10 -7 -18 -9 -14 -10 -11 -14 -10 -15 -6 -15 -2 -23 -1 -17 4 -16 6 -17 12 -12 11 -7 7 -5 7 -2 2 -2 -1 -5 -12 -7 -11 -10 -9 -10 -6 -15 -7 -11 -2 -13 -1 -16 1 -15 3 -11 4 -11 5 -17 12 -9 9 -8 10 -3 1 -1 -2 0 -38 -1 -2 -2 -1 -9 0 -9 2 -22 9 -34 18 -31 19 0 2 2 0 24 -4 11 -1 4 1 2 3 -5 8 -1 5 0 160 0 9 -4 12 -4 6 -7 7 -11 5 -1 2 1 1 121 0 3 0 0 -1 0 -2 -10 -5 -7 -7 -4 -6 -3 -11 0 -158 1 -6 3 -9 5 -9 6 -6 7 -6 7 -4 7 -2 10 -1 7 1 9 2 8 3 5 4 5 5 6 8 3 7 3 10 2 20 0 172 2 1 2 0 90 1 2 -1 1 -1 -1 -2 -10 -5 -6 -6 -5 -10 -2 -11 0 -157 1 -8 4 -8 5 -9 6 -6 9 -5 7 -3 9 -2 9 0 14 4 10 6 7 7 3 5 6 15 3 22 0 90 2 22 3 15 5 14 7 14 6 11 11 14 17 16 12 9 17 9 17 6 18 4 16 1 25 0zM2745 513l19 -3 15 -4 13 -5 10 -5 8 -6 10 -9 8 -13 5 -13 1 -10 -1 -11 -1 -6 -3 -7 -6 -9 -8 -7 -10 -6 -12 -5 -19 -3 -74 -3 -15 -3 -6 -3 -5 -5 -2 -5 0 -6 2 -5 3 -5 5 -4 4 -2 3 0 13 5 18 3 25 0 16 -3 9 -3 13 -7 12 -8 7 -7 9 -14 3 -7 3 -9 2 -18 -2 -15 -4 -13 -8 -14 -9 -11 -13 -10 -4 -2 -1 -3 1 -2 7 -2 13 -1 10 2 11 4 4 2 3 0 2 -2 2 -7 2 -11 1 -9 -2 -3 -6 -2 -8 -1 -8 1 -10 2 -6 3 -12 9 -14 14 -23 -5 -19 -1 -18 1 -19 6 -15 9 -12 9 -6 8 -5 8 -5 14 -3 16 -1 11 2 11 3 12 6 11 7 9 9 9 9 6 1 2 -1 2 -9 4 -9 9 -6 7 -4 7 -2 7 -1 9 1 8 2 7 6 9 6 5 6 4 1 2 -2 1 -16 10 -6 5 -4 5 -3 5 -3 8 0 10 1 7 5 10 8 7 10 6 12 5 18 4 21 3 16 1 19 -1zM1597 429l11 -2 12 -3 9 -4 10 -5 8 -8 9 -10 12 -18 1 -4 -2 -2 -2 1 -10 11 -15 9 -9 3 -13 2 -12 0 -14 -3 -12 -6 -11 -8 -8 -9 -8 -12 -6 -13 -6 -18 -4 -24 0 -13 2 -22 2 -12 9 -19 6 -8 7 -8 11 -6 8 -2 7 -2 8 1 12 2 7 4 6 3 7 7 9 11 6 12 4 13 1 1 2 1 2 -2 13 -39 -3 -4 -9 -6 -7 -3 -16 -6 -13 -3 -13 -1 -20 -1 -14 2 -10 3 -15 6 -15 10 -6 5 -8 10 -10 14 -8 20 -5 22 -1 12 0 12 2 14 2 11 2 9 5 13 10 17 14 18 7 6 9 7 17 8 16 5 10 1 10 0zM1868 429l9 -2 11 -4 11 -5 9 -6 6 -6 11 -13 9 -14 -1 -3 -1 -1 -2 0 -10 10 -13 9 -10 4 -8 2 -8 1 -11 -1 -10 -2 -11 -5 -8 -5 -8 -7 -8 -10 -6 -10 -6 -13 -3 -10 -3 -16 -1 -17 1 -2 2 0 127 0 2 -2 1 -1 0 -13 -4 -20 -6 -16 -9 -16 -10 -11 -13 -9 -15 -7 -10 -2 -9 -1 -17 0 -18 4 -16 6 -8 6 -9 7 -8 9 -7 8 -5 10 -7 14 -5 18 -2 21 1 22 4 24 8 20 10 16 13 16 16 12 18 7 20 4 17 0zM2338 426l0 -2 -8 -5 -4 -4 -3 -5 -2 -8 -1 -139 -3 -14 -4 -10 -6 -10 -6 -7 -12 -10 -15 -6 -12 -1 -16 1 -10 3 -12 6 -14 12 -9 12 -3 1 -1 0 0 -2 0 -30 -1 -2 -2 -1 -13 4 -42 15 0 2 6 2 6 6 2 6 2 8 0 147 -1 8 -3 10 -5 6 -8 5 0 2 2 1 71 0 3 -1 -1 -2 -7 -5 -5 -6 -1 -4 -2 -9 0 -135 2 -8 3 -6 6 -8 5 -4 12 -6 13 -2 13 2 7 3 5 4 5 5 4 7 5 15 0 26 0 108 -1 5 -3 8 -4 5 -8 5 0 2 2 1 72 0 2 -1zM2112 429l10 -2 9 -4 9 -7 2 -4 0 -1 -2 -1 -10 4 -5 0 -4 -1 -3 -1 -3 -4 -4 -9 -2 -14 0 -113 -3 -15 -4 -11 -5 -8 -8 -11 -11 -9 -11 -6 -19 -6 -20 -1 -17 1 -17 5 -14 7 -14 10 -6 5 -2 5 5 29 2 3 2 0 1 -1 4 -14 6 -13 5 -6 7 -6 9 -6 8 -3 10 -2 9 1 6 1 10 4 7 6 6 7 6 12 3 11 1 9 0 13 -1 3 -6 2 -55 18 -15 5 -16 9 -11 10 -7 7 -5 10 -3 8 -1 7 0 14 1 11 3 9 5 10 4 5 6 6 10 6 9 4 8 2 13 1 17 -3 12 -4 13 -8 10 -9 6 -7 3 -1 2 1 1 7 4 8 3 4 6 5 7 4 8 2 7 0 9 0zM2424 426l-1 -2 -8 -5 -5 -6 -2 -7 -2 -8 0 -189 -2 -3 -4 0 -11 2 -39 14 -3 2 0 2 6 2 6 5 2 6 2 10 0 142 0 10 -3 11 -5 7 -8 4 -1 2 0 1 2 1 73 0 3 -1zM2635 426l-1 -3 -7 -3 -4 -5 -3 -5 -2 -9 -1 -8 0 -119 -1 -11 -2 -13 -4 -10 -6 -10 -7 -8 -7 -7 -6 -3 -13 -5 -14 -2 -14 1 -10 3 -12 6 -14 12 -12 14 -1 -2 0 -31 -2 -2 -8 0 -50 17 0 2 0 1 7 2 5 5 3 5 2 11 0 141 0 10 -3 11 -5 7 -3 2 -6 3 -1 3 3 1 72 0 2 -1 0 -2 -7 -4 -5 -7 -3 -7 -1 -7 0 -135 1 -4 3 -7 5 -7 4 -4 8 -6 6 -3 13 -2 14 2 6 3 8 6 4 4 3 7 3 8 2 12 0 126 -3 14 -5 6 -6 4 -1 3 2 1 71 0 3 -1zM2738 349l-11 0 -10 -3 -6 -4 -7 -5 -6 -7 -7 -13 -5 -13 -3 -12 -1 -11 1 -17 3 -15 3 -9 7 -10 6 -7 9 -5 11 -3 11 0 10 3 10 6 7 7 6 9 7 14 3 11 2 14 0 14 -2 14 -4 12 -3 8 -7 9 -8 6 -6 4 -10 3zM1893 291l-83 0 -3 -1 0 -3 1 -12 5 -23 6 -14 9 -11 6 -6 6 -3 7 -2 5 -1 6 1 8 2 6 3 6 5 4 5 5 9 7 17 2 15 1 15 -1 3 -3 1zM602 401l-13 0 -13 -4 -10 -6 -9 -10 -6 -13 -3 -13 0 -13 3 -15 5 -12 10 -12 6 -7 13 -9 10 -6 13 -6 33 -9 8 -2 2 2 1 2 -1 106 -3 4 -8 7 -13 8 -13 5 -12 3zM1008 401l-14 0 -12 -3 -12 -7 -9 -9 -5 -11 -3 -8 -1 -8 0 -17 3 -13 6 -12 6 -8 9 -9 13 -9 11 -6 13 -6 30 -9 8 -2 2 1 2 3 0 106 -2 3 -5 5 -8 6 -9 5 -11 5 -12 3zM2028 406l-9 0 -10 -3 -9 -6 -6 -8 -4 -9 -2 -11 0 -11 2 -11 4 -8 5 -8 4 -5 8 -6 10 -6 19 -9 23 -7 2 3 0 16 0 60 0 6 -5 6 -8 8 -12 6 -12 3zM2745 503l-26 -1 -18 -3 -13 -6 -11 -9 -5 -6 -4 -6 -2 -8 0 -6 0 -7 2 -8 4 -6 4 -6 4 -2 6 1 21 3 44 1 17 2 13 3 10 7 5 8 2 10 -2 10 -6 9 -8 7 -10 6 -14 5 -13 2z';
function wmSvg(h){return '<svg viewBox="0 0 2838 518" width="'+Math.round(h*2838/518)+'" height="'+h+'" role="img" aria-label="malaz cleaning" style="display:block"><path fill="#231815" fill-rule="evenodd" d="'+WM_D+'"/></svg>'}
document.querySelectorAll('.wmslot').forEach(function(e){e.innerHTML=wmSvg(+e.dataset.h)});
const PDF_CSS=`
@page{size:A4;margin:12mm}
img{pointer-events:none;-webkit-user-drag:none;user-select:none;-webkit-touch-callout:none}
.hd{-webkit-touch-callout:none;user-select:none}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Tajawal,Tahoma,sans-serif;color:#0f172a;margin:0;font-size:15px}
.hd{display:flex;justify-content:space-between;align-items:center;padding:6px 4px 14px}
.br{display:flex;align-items:center;gap:14px}
.br img{height:70px;width:auto;display:block}
.br svg.lt{height:70px;width:84.5px;display:block;flex:none}
.nm svg.tg{width:217px;height:auto;display:block;margin-top:8px}
.nm{display:flex;flex-direction:column;align-items:center;line-height:1.2}
.nm em{font-style:normal;font-size:14px;text-align:center;letter-spacing:.1em;text-transform:uppercase;color:#C9A050;font-weight:700;margin-top:4px}
.tl{text-align:left}
.tl h1{margin:0 0 8px;font-size:22px;font-weight:800}
.chip{display:inline-block;background:#0f172a;color:#e0bc6b;border:1px solid #C9A050;border-radius:8px;padding:3px 12px;font-weight:800;font-size:13px}
.rule{height:5px;background:linear-gradient(to left,#C9A050 40%,#0f172a 100%)}
.rule2{height:3px;background:#0f172a;margin-top:2px}
.sec{display:flex;align-items:center;gap:10px;font-weight:800;font-size:17px;margin:20px 4px 10px}
.mh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:18px 0 8px;padding:10px 14px;background:#faf6ea;border:1px solid #eadfbf;border-right:5px solid #C9A050;border-radius:8px;font-weight:800;font-size:15px;page-break-after:avoid}
.mh small{color:#8a6a1f;font-weight:600;font-size:12px}
.mh b{color:#c0392b;white-space:nowrap}
.sec::before{content:"";width:6px;height:22px;background:#C9A050;border-radius:2px;display:block}
table{width:100%;border-collapse:collapse}
th{background:#0f172a;color:#fff;font-weight:700;padding:13px 14px;text-align:right;border-bottom:3px solid #C9A050;font-size:14px}
td{padding:13px 14px;border-bottom:1px solid #e2e8f0;font-size:15px}
.kv td:first-child{background:#edf2f9;font-weight:800;width:1%;white-space:nowrap;padding-left:36px}
.kv tr:nth-child(even) td:last-child{background:#f8fafc}
.kv td:last-child{white-space:pre-wrap}
.bt th,.bt td{text-align:center;font-size:13.5px;padding:11px 6px}
.bt td:first-child{background:#edf2f9;font-weight:800}
.bt tr:nth-child(even) td{background:#f8fafc}
.bt tr:nth-child(even) td:first-child{background:#edf2f9}
.sum{margin-top:20px;background:#faf6ea;border:1px solid #eadfbf;border-right:5px solid #C9A050;border-radius:8px;padding:6px 16px;page-break-inside:avoid}
.sum .r{display:flex;justify-content:space-between;padding:12px 0;font-weight:800;font-size:16px}
.sum .r+.r{border-top:1.5px dashed #d9c98f}
.g{color:#1a8a50;font-weight:800}.rd{color:#c0392b;font-weight:800}
.due{margin-top:14px;background:#0f172a;border:1px solid #C9A050;border-radius:10px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;page-break-inside:avoid}
.due b{color:#e0bc6b;font-size:17px}
.due span{color:#fff;font-size:34px;font-weight:800}
.ft{margin-top:22px;border-top:2px solid #C9A050;padding-top:8px;display:flex;justify-content:space-between;font-size:11px;color:#64748b}
`;
const TAG_D='M63.6 1.4L63.6 20.4 23.8 20.4 23.8 41.0 53.5 41.0 53.5 59.5 23.8 59.5 23.8 99.0 0.0 99.0 0.0 1.4ZM88.7 49.9L88.8 46.4 89.2 43.0 89.7 39.6 90.4 36.3 91.4 33.2 92.5 30.1 93.9 27.1 95.5 24.2 97.2 21.4 99.1 18.8 101.2 16.4 103.4 14.0 105.8 11.9 108.3 9.9 110.9 8.1 113.7 6.4 116.6 4.9 119.6 3.6 122.6 2.5 125.7 1.6 128.9 0.9 132.2 0.4 135.5 0.1 138.9 0.0 142.3 0.1 145.7 0.4 148.9 0.9 152.1 1.6 155.3 2.5 158.3 3.6 161.3 4.9 164.2 6.4 167.0 8.1 169.6 9.9 172.1 11.9 174.4 14.0 176.6 16.4 178.7 18.8 180.5 21.4 182.3 24.2 183.8 27.1 185.2 30.1 186.3 33.2 187.2 36.3 187.9 39.6 188.5 43.0 188.8 46.4 188.9 49.9 188.8 53.5 188.5 56.9 187.9 60.3 187.2 63.5 186.3 66.7 185.1 69.8 183.8 72.8 182.2 75.7 180.5 78.5 178.6 81.2 176.5 83.6 174.3 85.9 172.0 88.1 169.5 90.1 166.9 91.9 164.1 93.6 161.2 95.1 158.3 96.4 155.2 97.5 152.1 98.4 148.9 99.1 145.7 99.6 142.3 99.9 138.9 100.0 135.5 99.9 132.2 99.6 128.9 99.1 125.7 98.4 122.6 97.5 119.6 96.4 116.6 95.1 113.7 93.6 110.9 91.9 108.3 90.1 105.8 88.1 103.4 85.9 101.2 83.6 99.1 81.2 97.2 78.5 95.5 75.7 93.9 72.8 92.5 69.8 91.4 66.7 90.4 63.5 89.7 60.3 89.2 56.9 88.8 53.5 88.7 49.9ZM164.7 49.9L164.6 46.8 164.2 43.8 163.7 41.0 162.9 38.3 161.9 35.8 160.7 33.5 159.3 31.3 157.6 29.3 155.8 27.5 153.8 25.9 151.7 24.6 149.5 23.5 147.0 22.6 144.5 22.0 141.8 21.7 138.9 21.6 136.1 21.7 133.3 22.0 130.8 22.6 128.3 23.5 126.0 24.5 123.9 25.9 121.9 27.4 120.1 29.2 118.5 31.2 117.0 33.4 115.8 35.7 114.8 38.2 114.1 40.9 113.5 43.7 113.2 46.7 113.1 49.9 113.2 53.1 113.5 56.1 114.1 58.9 114.8 61.6 115.8 64.1 117.0 66.4 118.5 68.6 120.1 70.6 121.9 72.4 123.9 74.0 126.0 75.3 128.3 76.4 130.8 77.2 133.3 77.8 136.1 78.2 138.9 78.3 141.8 78.2 144.5 77.8 147.0 77.2 149.5 76.4 151.7 75.3 153.8 73.9 155.8 72.3 157.6 70.5 159.3 68.5 160.7 66.3 161.9 64.0 162.9 61.5 163.7 58.8 164.2 56.0 164.6 53.1 164.7 49.9ZM268.6 99.0L248.3 62.2 242.6 62.2 242.6 99.0 218.8 99.0 218.8 1.4 258.7 1.4 261.5 1.5 264.3 1.6 266.9 2.0 269.4 2.4 271.8 3.0 274.1 3.7 276.3 4.5 278.4 5.4 280.3 6.5 282.2 7.6 283.9 8.9 285.5 10.2 286.9 11.6 288.3 13.2 289.5 14.8 290.5 16.5 291.5 18.3 292.3 20.1 293.0 22.0 293.6 23.9 294.0 25.9 294.3 27.9 294.5 30.0 294.6 32.1 294.5 34.5 294.2 36.9 293.8 39.1 293.2 41.3 292.4 43.5 291.5 45.6 290.4 47.6 289.1 49.5 287.6 51.4 286.0 53.1 284.2 54.6 282.3 56.1 280.2 57.3 277.9 58.5 275.5 59.5 272.9 60.4 295.4 99.0ZM242.6 45.3L257.3 45.3 258.9 45.3 260.4 45.1 261.7 44.9 263.0 44.5 264.2 44.1 265.3 43.5 266.2 42.9 267.1 42.1 267.9 41.3 268.5 40.4 269.1 39.4 269.6 38.3 269.9 37.1 270.2 35.9 270.3 34.5 270.4 33.1 270.3 31.7 270.2 30.5 269.9 29.3 269.6 28.1 269.1 27.1 268.5 26.1 267.9 25.2 267.1 24.3 266.2 23.6 265.3 22.9 264.2 22.4 263.0 21.9 261.7 21.6 260.4 21.3 258.9 21.2 257.3 21.1 242.6 21.1ZM453.9 1.4L453.9 99.0 430.2 99.0 430.2 58.8 393.2 58.8 393.2 99.0 369.4 99.0 369.4 1.4 393.2 1.4 393.2 39.6 430.2 39.6 430.2 1.4ZM483.7 49.9L483.8 46.4 484.1 43.0 484.6 39.6 485.4 36.3 486.3 33.2 487.5 30.1 488.9 27.1 490.4 24.2 492.2 21.4 494.1 18.8 496.2 16.4 498.4 14.0 500.7 11.9 503.2 9.9 505.9 8.1 508.7 6.4 511.6 4.9 514.5 3.6 517.6 2.5 520.7 1.6 523.9 0.9 527.2 0.4 530.5 0.1 533.9 0.0 537.3 0.1 540.6 0.4 543.9 0.9 547.1 1.6 550.2 2.5 553.3 3.6 556.2 4.9 559.2 6.4 561.9 8.1 564.6 9.9 567.1 11.9 569.4 14.0 571.6 16.4 573.6 18.8 575.5 21.4 577.2 24.2 578.8 27.1 580.1 30.1 581.3 33.2 582.2 36.3 582.9 39.6 583.4 43.0 583.7 46.4 583.8 49.9 583.7 53.5 583.4 56.9 582.9 60.3 582.2 63.5 581.2 66.7 580.1 69.8 578.7 72.8 577.2 75.7 575.4 78.5 573.5 81.2 571.5 83.6 569.3 85.9 567.0 88.1 564.5 90.1 561.9 91.9 559.1 93.6 556.2 95.1 553.2 96.4 550.2 97.5 547.1 98.4 543.9 99.1 540.6 99.6 537.3 99.9 533.9 100.0 530.5 99.9 527.2 99.6 523.9 99.1 520.7 98.4 517.6 97.5 514.5 96.4 511.6 95.1 508.7 93.6 505.9 91.9 503.2 90.1 500.7 88.1 498.4 85.9 496.2 83.6 494.1 81.2 492.2 78.5 490.4 75.7 488.9 72.8 487.5 69.8 486.3 66.7 485.4 63.5 484.6 60.3 484.1 56.9 483.8 53.5 483.7 49.9ZM559.6 49.9L559.5 46.8 559.2 43.8 558.7 41.0 557.9 38.3 556.9 35.8 555.7 33.5 554.3 31.3 552.6 29.3 550.8 27.5 548.8 25.9 546.7 24.6 544.4 23.5 542.0 22.6 539.5 22.0 536.8 21.7 533.9 21.6 531.0 21.7 528.3 22.0 525.7 22.6 523.3 23.5 521.0 24.5 518.9 25.9 516.9 27.4 515.1 29.2 513.4 31.2 512.0 33.4 510.8 35.7 509.8 38.2 509.0 40.9 508.5 43.7 508.1 46.7 508.0 49.9 508.1 53.1 508.5 56.1 509.0 58.9 509.8 61.6 510.8 64.1 512.0 66.4 513.4 68.6 515.1 70.6 516.9 72.4 518.9 74.0 521.0 75.3 523.3 76.4 525.7 77.2 528.3 77.8 531.0 78.2 533.9 78.3 536.8 78.2 539.5 77.8 542.0 77.2 544.4 76.4 546.7 75.3 548.8 73.9 550.8 72.3 552.6 70.5 554.3 68.5 555.7 66.3 556.9 64.0 557.9 61.5 558.7 58.8 559.2 56.0 559.5 53.1 559.6 49.9ZM637.1 1.4L637.1 59.8 637.2 61.9 637.4 63.9 637.7 65.8 638.2 67.6 638.8 69.2 639.5 70.7 640.4 72.1 641.4 73.3 642.6 74.4 643.8 75.4 645.2 76.2 646.7 76.8 648.4 77.4 650.2 77.7 652.1 78.0 654.1 78.0 656.1 78.0 658.0 77.7 659.8 77.4 661.4 76.8 663.0 76.2 664.4 75.4 665.7 74.4 666.9 73.3 667.9 72.1 668.8 70.7 669.6 69.2 670.2 67.6 670.7 65.8 671.0 63.9 671.3 61.9 671.3 59.8 671.3 1.4 695.1 1.4 695.1 59.7 695.0 62.9 694.8 66.0 694.3 68.9 693.7 71.7 692.9 74.4 692.0 77.0 690.8 79.5 689.5 81.8 688.1 84.0 686.5 86.0 684.8 87.9 683.0 89.7 681.1 91.3 679.0 92.8 676.9 94.2 674.6 95.4 672.2 96.5 669.8 97.4 667.2 98.2 664.7 98.9 662.0 99.4 659.3 99.7 656.5 99.9 653.7 100.0 650.8 99.9 648.0 99.7 645.3 99.4 642.7 98.9 640.2 98.2 637.7 97.5 635.3 96.5 633.0 95.5 630.8 94.3 628.7 92.9 626.7 91.4 624.9 89.8 623.1 88.0 621.5 86.1 620.0 84.1 618.6 81.8 617.4 79.5 616.3 77.0 615.4 74.5 614.6 71.7 614.1 68.9 613.7 66.0 613.4 62.9 613.3 59.7 613.3 1.4ZM725.7 69.8L751.0 69.8 751.2 71.1 751.5 72.4 751.8 73.5 752.2 74.6 752.7 75.6 753.3 76.5 754.0 77.3 754.8 78.1 755.6 78.8 756.5 79.3 757.4 79.8 758.5 80.2 759.5 80.5 760.7 80.8 761.9 80.9 763.1 80.9 764.4 80.9 765.6 80.8 766.8 80.6 767.8 80.3 768.9 80.0 769.8 79.6 770.7 79.1 771.5 78.5 772.2 77.9 772.8 77.2 773.3 76.4 773.8 75.6 774.1 74.7 774.3 73.8 774.5 72.8 774.5 71.8 774.5 70.9 774.4 70.0 774.2 69.2 773.9 68.5 773.6 67.7 773.2 67.0 772.7 66.4 772.1 65.8 771.5 65.2 770.8 64.7 770.1 64.1 769.4 63.6 768.6 63.2 767.8 62.7 767.0 62.3 766.1 61.9 765.2 61.5 764.1 61.1 763.0 60.7 761.8 60.3 760.5 59.8 759.1 59.4 757.6 58.9 756.0 58.4 753.7 57.7 751.5 57.0 749.4 56.2 747.4 55.5 745.6 54.8 743.8 54.0 742.1 53.3 740.6 52.6 739.1 51.8 737.7 50.9 736.3 50.0 735.0 49.0 733.8 47.8 732.6 46.6 731.4 45.3 730.3 43.9 729.3 42.5 728.4 40.9 727.7 39.2 727.1 37.4 726.6 35.5 726.2 33.4 726.0 31.3 726.0 29.1 726.1 25.8 726.6 22.6 727.4 19.7 728.4 16.9 729.8 14.3 731.5 11.9 733.5 9.7 735.9 7.7 738.4 5.9 741.2 4.3 744.1 3.0 747.2 1.9 750.5 1.1 754.0 0.5 757.7 0.1 761.6 0.0 765.5 0.1 769.3 0.5 772.8 1.1 776.2 1.9 779.3 3.0 782.3 4.3 785.0 5.9 787.6 7.7 789.9 9.7 792.0 12.0 793.7 14.4 795.2 17.0 796.4 19.7 797.2 22.7 797.8 25.9 798.2 29.2 772.4 29.2 772.3 28.1 772.1 27.0 771.8 25.9 771.4 25.0 770.9 24.1 770.4 23.2 769.7 22.5 769.0 21.8 768.1 21.1 767.2 20.6 766.3 20.1 765.3 19.7 764.3 19.4 763.1 19.2 762.0 19.1 760.8 19.1 759.7 19.1 758.7 19.2 757.8 19.4 756.9 19.6 756.0 20.0 755.2 20.3 754.5 20.8 753.8 21.3 753.2 22.0 752.6 22.6 752.2 23.4 751.8 24.1 751.5 25.0 751.3 25.9 751.2 26.9 751.2 28.0 751.2 29.1 751.4 30.2 751.8 31.2 752.3 32.2 752.9 33.1 753.7 33.9 754.6 34.6 755.6 35.3 756.8 36.0 758.1 36.7 759.6 37.4 761.3 38.1 763.1 38.8 765.1 39.5 767.2 40.3 769.5 41.0 771.8 41.8 774.0 42.6 776.1 43.4 778.1 44.2 779.9 44.9 781.7 45.7 783.3 46.4 784.9 47.1 786.3 47.9 787.7 48.8 789.1 49.7 790.4 50.7 791.6 51.8 792.8 53.0 794.0 54.3 795.1 55.6 796.1 57.1 797.0 58.6 797.7 60.3 798.3 62.0 798.8 63.8 799.1 65.8 799.3 67.8 799.4 70.0 799.3 72.0 799.2 74.0 798.8 76.0 798.4 77.9 797.8 79.8 797.0 81.6 796.2 83.4 795.2 85.1 794.1 86.8 792.8 88.4 791.5 89.8 790.0 91.2 788.4 92.6 786.7 93.8 784.8 94.9 782.9 96.0 780.8 96.9 778.6 97.7 776.4 98.4 774.1 99.0 771.6 99.4 769.1 99.7 766.5 99.9 763.8 100.0 761.2 99.9 758.6 99.8 756.1 99.5 753.7 99.1 751.3 98.6 749.0 98.0 746.8 97.3 744.6 96.5 742.5 95.6 740.6 94.6 738.7 93.4 737.0 92.2 735.3 90.9 733.8 89.4 732.4 87.9 731.1 86.2 729.9 84.5 728.8 82.6 727.9 80.7 727.2 78.7 726.6 76.6 726.1 74.4 725.8 72.2 725.7 69.8ZM854.5 20.4L854.5 40.2 886.3 40.2 886.3 58.6 854.5 58.6 854.5 80.0 890.5 80.0 890.5 99.0 830.7 99.0 830.7 1.4 890.5 1.4 890.5 20.4ZM979.2 99.0L946.4 55.9 946.4 99.0 922.6 99.0 922.6 1.4 946.4 1.4 946.4 44.2 979.0 1.4 1006.9 1.4 969.1 49.2 1008.3 99.0ZM1060.1 20.4L1060.1 40.2 1091.9 40.2 1091.9 58.6 1060.1 58.6 1060.1 80.0 1096.1 80.0 1096.1 99.0 1036.3 99.0 1036.3 1.4 1096.1 1.4 1096.1 20.4ZM1152.0 20.4L1152.0 40.2 1183.8 40.2 1183.8 58.6 1152.0 58.6 1152.0 80.0 1188.0 80.0 1188.0 99.0 1128.2 99.0 1128.2 1.4 1188.0 1.4 1188.0 20.4ZM1258.7 64.0L1243.9 64.0 1243.9 99.0 1220.1 99.0 1220.1 1.4 1258.7 1.4 1261.5 1.5 1264.3 1.6 1266.9 2.0 1269.4 2.4 1271.9 3.0 1274.2 3.7 1276.3 4.5 1278.4 5.4 1280.4 6.5 1282.2 7.6 1283.9 8.9 1285.5 10.2 1286.9 11.7 1288.2 13.2 1289.4 14.8 1290.5 16.6 1291.5 18.4 1292.3 20.2 1293.0 22.2 1293.5 24.2 1294.0 26.2 1294.3 28.4 1294.5 30.6 1294.5 32.8 1294.5 34.9 1294.3 37.0 1294.0 39.0 1293.6 40.9 1293.0 42.9 1292.4 44.7 1291.6 46.6 1290.7 48.3 1289.6 50.0 1288.4 51.7 1287.1 53.2 1285.7 54.7 1284.2 56.1 1282.5 57.3 1280.6 58.5 1278.7 59.7 1276.6 60.7 1274.4 61.6 1272.1 62.3 1269.7 62.9 1267.1 63.4 1264.4 63.7 1261.6 63.9 1258.7 64.0ZM1270.3 32.8L1270.3 31.4 1270.1 30.1 1269.9 28.8 1269.5 27.6 1269.0 26.6 1268.5 25.5 1267.8 24.6 1267.0 23.8 1266.1 23.0 1265.1 22.4 1264.0 21.8 1262.8 21.4 1261.5 21.0 1260.0 20.8 1258.5 20.6 1256.9 20.6 1243.9 20.6 1243.9 45.1 1256.9 45.1 1258.5 45.0 1260.0 44.9 1261.5 44.6 1262.8 44.3 1264.0 43.8 1265.1 43.3 1266.1 42.6 1267.0 41.9 1267.8 41.0 1268.5 40.1 1269.0 39.1 1269.5 38.0 1269.9 36.8 1270.1 35.6 1270.3 34.2 1270.3 32.8ZM1347.4 1.4L1347.4 99.0 1323.6 99.0 1323.6 1.4ZM1468.7 99.0L1444.9 99.0 1405.1 38.8 1405.1 99.0 1381.3 99.0 1381.3 1.4 1405.1 1.4 1444.9 61.9 1444.9 1.4 1468.7 1.4ZM1567.4 32.3L1566.7 31.1 1566.0 30.0 1565.1 28.9 1564.2 28.0 1563.2 27.1 1562.2 26.3 1561.0 25.5 1559.8 24.8 1558.6 24.2 1557.3 23.7 1555.9 23.3 1554.5 22.9 1553.0 22.6 1551.5 22.4 1549.9 22.3 1548.2 22.3 1545.4 22.4 1542.7 22.7 1540.2 23.3 1537.8 24.1 1535.6 25.2 1533.5 26.5 1531.5 28.1 1529.7 29.8 1528.1 31.8 1526.7 33.9 1525.5 36.2 1524.5 38.7 1523.8 41.3 1523.2 44.1 1522.9 47.0 1522.8 50.1 1522.9 53.3 1523.2 56.4 1523.8 59.4 1524.6 62.1 1525.6 64.6 1526.9 67.0 1528.4 69.2 1530.1 71.1 1532.0 72.9 1534.1 74.5 1536.3 75.8 1538.8 76.8 1541.4 77.7 1544.1 78.2 1547.1 78.6 1550.2 78.7 1552.3 78.7 1554.4 78.4 1556.4 78.1 1558.3 77.6 1560.1 77.0 1561.8 76.2 1563.4 75.3 1565.0 74.3 1566.5 73.1 1567.8 71.8 1569.1 70.4 1570.2 68.8 1571.3 67.2 1572.2 65.4 1573.1 63.5 1573.8 61.5 1543.6 61.5 1543.6 43.9 1595.4 43.9 1595.4 66.1 1594.7 68.3 1593.8 70.4 1592.9 72.6 1591.8 74.7 1590.6 76.7 1589.3 78.7 1587.9 80.7 1586.4 82.6 1584.8 84.5 1583.0 86.3 1581.2 87.9 1579.2 89.5 1577.2 91.0 1575.0 92.4 1572.7 93.8 1570.3 95.0 1567.9 96.1 1565.3 97.1 1562.7 97.9 1560.0 98.5 1557.2 99.1 1554.3 99.4 1551.4 99.6 1548.4 99.7 1544.8 99.6 1541.3 99.3 1538.0 98.8 1534.7 98.1 1531.5 97.2 1528.4 96.2 1525.5 94.9 1522.6 93.4 1519.8 91.7 1517.2 89.9 1514.8 88.0 1512.5 85.8 1510.4 83.6 1508.4 81.1 1506.6 78.5 1504.9 75.8 1503.4 72.9 1502.1 70.0 1501.1 66.9 1500.2 63.7 1499.5 60.5 1499.0 57.1 1498.7 53.6 1498.6 50.1 1498.7 46.5 1499.0 43.0 1499.5 39.7 1500.2 36.4 1501.1 33.2 1502.1 30.1 1503.4 27.2 1504.9 24.3 1506.6 21.5 1508.4 18.9 1510.4 16.5 1512.5 14.2 1514.7 12.1 1517.2 10.1 1519.8 8.3 1522.5 6.6 1525.4 5.1 1528.3 3.8 1531.4 2.8 1534.6 1.9 1537.8 1.2 1541.2 0.7 1544.7 0.4 1548.2 0.3 1552.5 0.4 1556.7 0.8 1560.6 1.5 1564.4 2.4 1568.0 3.6 1571.4 5.1 1574.7 6.8 1577.8 8.8 1580.7 11.0 1583.3 13.4 1585.7 16.0 1587.8 18.9 1589.6 21.9 1591.3 25.2 1592.6 28.6 1593.7 32.3ZM1665.7 69.8L1691.0 69.8 1691.2 71.1 1691.5 72.4 1691.8 73.5 1692.3 74.6 1692.8 75.6 1693.4 76.5 1694.0 77.3 1694.8 78.1 1695.6 78.8 1696.5 79.3 1697.5 79.8 1698.5 80.2 1699.6 80.5 1700.7 80.8 1701.9 80.9 1703.1 80.9 1704.4 80.9 1705.6 80.8 1706.8 80.6 1707.9 80.3 1708.9 80.0 1709.8 79.6 1710.7 79.1 1711.5 78.5 1712.2 77.9 1712.8 77.2 1713.4 76.4 1713.8 75.6 1714.1 74.7 1714.4 73.8 1714.5 72.8 1714.5 71.8 1714.5 70.9 1714.4 70.0 1714.2 69.2 1713.9 68.5 1713.6 67.7 1713.2 67.0 1712.7 66.4 1712.1 65.8 1711.5 65.2 1710.8 64.7 1710.1 64.1 1709.4 63.6 1708.6 63.2 1707.8 62.7 1707.0 62.3 1706.1 61.9 1705.2 61.5 1704.2 61.1 1703.1 60.7 1701.8 60.3 1700.5 59.8 1699.1 59.4 1697.6 58.9 1696.1 58.4 1693.7 57.7 1691.5 57.0 1689.4 56.2 1687.5 55.5 1685.6 54.8 1683.8 54.0 1682.2 53.3 1680.6 52.6 1679.1 51.8 1677.7 50.9 1676.4 50.0 1675.0 49.0 1673.8 47.8 1672.6 46.6 1671.4 45.3 1670.3 43.9 1669.3 42.5 1668.4 40.9 1667.7 39.2 1667.1 37.4 1666.6 35.5 1666.3 33.4 1666.1 31.3 1666.0 29.1 1666.2 25.8 1666.6 22.6 1667.4 19.7 1668.5 16.9 1669.9 14.3 1671.6 11.9 1673.6 9.7 1675.9 7.7 1678.4 5.9 1681.2 4.3 1684.1 3.0 1687.3 1.9 1690.6 1.1 1694.1 0.5 1697.7 0.1 1701.6 0.0 1705.5 0.1 1709.3 0.5 1712.8 1.1 1716.2 1.9 1719.3 3.0 1722.3 4.3 1725.1 5.9 1727.6 7.7 1729.9 9.7 1732.0 12.0 1733.7 14.4 1735.2 17.0 1736.4 19.7 1737.3 22.7 1737.9 25.9 1738.2 29.2 1712.5 29.2 1712.3 28.1 1712.1 27.0 1711.8 25.9 1711.5 25.0 1711.0 24.1 1710.4 23.2 1709.7 22.5 1709.0 21.8 1708.2 21.1 1707.3 20.6 1706.3 20.1 1705.3 19.7 1704.3 19.4 1703.2 19.2 1702.0 19.1 1700.8 19.1 1699.7 19.1 1698.7 19.2 1697.8 19.4 1696.9 19.6 1696.0 20.0 1695.3 20.3 1694.5 20.8 1693.8 21.3 1693.2 22.0 1692.7 22.6 1692.2 23.4 1691.8 24.1 1691.6 25.0 1691.3 25.9 1691.2 26.9 1691.2 28.0 1691.3 29.1 1691.5 30.2 1691.8 31.2 1692.3 32.2 1692.9 33.1 1693.7 33.9 1694.6 34.6 1695.6 35.3 1696.8 36.0 1698.2 36.7 1699.7 37.4 1701.3 38.1 1703.2 38.8 1705.1 39.5 1707.3 40.3 1709.5 41.0 1711.9 41.8 1714.0 42.6 1716.1 43.4 1718.1 44.2 1720.0 44.9 1721.7 45.7 1723.4 46.4 1724.9 47.1 1726.4 47.9 1727.8 48.8 1729.1 49.7 1730.4 50.7 1731.7 51.8 1732.9 53.0 1734.0 54.3 1735.1 55.6 1736.1 57.1 1737.0 58.6 1737.8 60.3 1738.4 62.0 1738.8 63.8 1739.2 65.8 1739.4 67.8 1739.4 70.0 1739.4 72.0 1739.2 74.0 1738.8 76.0 1738.4 77.9 1737.8 79.8 1737.1 81.6 1736.2 83.4 1735.2 85.1 1734.1 86.8 1732.8 88.4 1731.5 89.8 1730.0 91.2 1728.4 92.6 1726.7 93.8 1724.8 94.9 1722.9 96.0 1720.8 96.9 1718.7 97.7 1716.4 98.4 1714.1 99.0 1711.7 99.4 1709.1 99.7 1706.5 99.9 1703.8 100.0 1701.2 99.9 1698.6 99.8 1696.1 99.5 1693.7 99.1 1691.3 98.6 1689.0 98.0 1686.8 97.3 1684.6 96.5 1682.6 95.6 1680.6 94.6 1678.8 93.4 1677.0 92.2 1675.4 90.9 1673.8 89.4 1672.4 87.9 1671.1 86.2 1669.9 84.5 1668.8 82.6 1668.0 80.7 1667.2 78.7 1666.6 76.6 1666.2 74.4 1665.9 72.2 1665.7 69.8ZM1794.5 20.4L1794.5 40.2 1826.4 40.2 1826.4 58.6 1794.5 58.6 1794.5 80.0 1830.5 80.0 1830.5 99.0 1770.7 99.0 1770.7 1.4 1830.5 1.4 1830.5 20.4ZM1912.5 99.0L1892.2 62.2 1886.5 62.2 1886.5 99.0 1862.7 99.0 1862.7 1.4 1902.6 1.4 1905.4 1.5 1908.1 1.6 1910.8 2.0 1913.3 2.4 1915.7 3.0 1918.0 3.7 1920.2 4.5 1922.3 5.4 1924.2 6.5 1926.1 7.6 1927.8 8.9 1929.4 10.2 1930.8 11.6 1932.2 13.2 1933.4 14.8 1934.4 16.5 1935.4 18.3 1936.2 20.1 1936.9 22.0 1937.5 23.9 1937.9 25.9 1938.2 27.9 1938.4 30.0 1938.5 32.1 1938.4 34.5 1938.1 36.9 1937.7 39.1 1937.1 41.3 1936.3 43.5 1935.4 45.6 1934.3 47.6 1933.0 49.5 1931.5 51.4 1929.9 53.1 1928.1 54.6 1926.2 56.1 1924.1 57.3 1921.8 58.5 1919.4 59.5 1916.8 60.4 1939.3 99.0ZM1886.5 45.3L1901.2 45.3 1902.8 45.3 1904.3 45.1 1905.6 44.9 1906.9 44.5 1908.1 44.1 1909.2 43.5 1910.1 42.9 1911.0 42.1 1911.8 41.3 1912.4 40.4 1913.0 39.4 1913.5 38.3 1913.8 37.1 1914.1 35.9 1914.2 34.5 1914.3 33.1 1914.2 31.7 1914.1 30.5 1913.8 29.3 1913.5 28.1 1913.0 27.1 1912.4 26.1 1911.8 25.2 1911.0 24.3 1910.1 23.6 1909.2 22.9 1908.1 22.4 1906.9 21.9 1905.6 21.6 1904.3 21.3 1902.8 21.2 1901.2 21.1 1886.5 21.1ZM2061.7 1.4L2027.1 99.0 1997.3 99.0 1962.7 1.4 1988.0 1.4 2012.2 75.1 2036.5 1.4ZM2112.0 1.4L2112.0 99.0 2088.3 99.0 2088.3 1.4ZM2191.0 0.3L2195.3 0.4 2199.4 0.9 2203.4 1.6 2207.2 2.6 2210.8 3.9 2214.3 5.4 2217.6 7.3 2220.8 9.5 2223.8 11.9 2226.5 14.5 2228.9 17.3 2231.1 20.3 2233.1 23.5 2234.8 27.0 2236.2 30.6 2237.4 34.5 2211.2 34.5 2210.4 33.0 2209.6 31.6 2208.7 30.3 2207.7 29.1 2206.6 28.0 2205.5 27.0 2204.2 26.0 2202.9 25.2 2201.6 24.4 2200.2 23.8 2198.7 23.2 2197.2 22.8 2195.7 22.4 2194.1 22.2 2192.4 22.0 2190.8 22.0 2188.1 22.1 2185.5 22.5 2183.1 23.1 2180.8 23.9 2178.7 25.0 2176.6 26.3 2174.7 27.8 2173.0 29.6 2171.4 31.6 2170.0 33.8 2168.8 36.1 2167.9 38.6 2167.1 41.2 2166.6 44.0 2166.3 47.0 2166.1 50.1 2166.3 53.2 2166.6 56.1 2167.1 58.9 2167.9 61.6 2168.8 64.1 2170.0 66.4 2171.4 68.5 2173.0 70.5 2174.7 72.3 2176.6 73.9 2178.7 75.2 2180.8 76.3 2183.1 77.1 2185.5 77.7 2188.1 78.0 2190.8 78.2 2192.4 78.1 2194.1 78.0 2195.7 77.7 2197.2 77.4 2198.7 76.9 2200.2 76.4 2201.6 75.7 2202.9 75.0 2204.2 74.1 2205.5 73.2 2206.6 72.2 2207.7 71.0 2208.7 69.8 2209.6 68.5 2210.4 67.1 2211.2 65.6 2237.4 65.6 2236.2 69.5 2234.8 73.2 2233.1 76.6 2231.1 79.8 2228.9 82.8 2226.5 85.6 2223.8 88.2 2220.8 90.6 2217.6 92.7 2214.3 94.6 2210.8 96.2 2207.2 97.4 2203.4 98.4 2199.4 99.2 2195.3 99.6 2191.0 99.7 2187.5 99.6 2184.1 99.3 2180.8 98.8 2177.6 98.1 2174.5 97.2 2171.4 96.2 2168.5 94.9 2165.7 93.4 2162.9 91.7 2160.4 89.9 2158.0 88.0 2155.7 85.8 2153.6 83.6 2151.6 81.1 2149.8 78.5 2148.2 75.8 2146.7 72.9 2145.5 70.0 2144.4 66.9 2143.5 63.7 2142.8 60.5 2142.3 57.1 2142.0 53.6 2141.9 50.1 2142.0 46.5 2142.3 43.0 2142.8 39.7 2143.5 36.4 2144.4 33.2 2145.5 30.1 2146.7 27.2 2148.2 24.3 2149.8 21.5 2151.6 18.9 2153.6 16.5 2155.7 14.2 2158.0 12.1 2160.4 10.1 2162.9 8.3 2165.7 6.6 2168.5 5.1 2171.4 3.8 2174.5 2.8 2177.6 1.9 2180.8 1.2 2184.1 0.7 2187.5 0.4 2191.0 0.3ZM2292.4 20.4L2292.4 40.2 2324.3 40.2 2324.3 58.6 2292.4 58.6 2292.4 80.0 2328.5 80.0 2328.5 99.0 2268.7 99.0 2268.7 1.4 2328.5 1.4 2328.5 20.4ZM2357.8 69.8L2383.1 69.8 2383.3 71.1 2383.6 72.4 2383.9 73.5 2384.3 74.6 2384.8 75.6 2385.4 76.5 2386.1 77.3 2386.9 78.1 2387.7 78.8 2388.6 79.3 2389.5 79.8 2390.6 80.2 2391.6 80.5 2392.8 80.8 2394.0 80.9 2395.2 80.9 2396.5 80.9 2397.7 80.8 2398.9 80.6 2399.9 80.3 2401.0 80.0 2401.9 79.6 2402.8 79.1 2403.6 78.5 2404.3 77.9 2404.9 77.2 2405.4 76.4 2405.9 75.6 2406.2 74.7 2406.4 73.8 2406.6 72.8 2406.6 71.8 2406.6 70.9 2406.5 70.0 2406.3 69.2 2406.0 68.5 2405.7 67.7 2405.3 67.0 2404.8 66.4 2404.2 65.8 2403.6 65.2 2402.9 64.7 2402.2 64.1 2401.5 63.6 2400.7 63.2 2399.9 62.7 2399.1 62.3 2398.2 61.9 2397.3 61.5 2396.2 61.1 2395.1 60.7 2393.9 60.3 2392.6 59.8 2391.2 59.4 2389.7 58.9 2388.1 58.4 2385.8 57.7 2383.6 57.0 2381.5 56.2 2379.5 55.5 2377.7 54.8 2375.9 54.0 2374.2 53.3 2372.7 52.6 2371.2 51.8 2369.8 50.9 2368.4 50.0 2367.1 49.0 2365.9 47.8 2364.7 46.6 2363.5 45.3 2362.4 43.9 2361.4 42.5 2360.5 40.9 2359.8 39.2 2359.2 37.4 2358.7 35.5 2358.4 33.4 2358.1 31.3 2358.1 29.1 2358.2 25.8 2358.7 22.6 2359.5 19.7 2360.5 16.9 2361.9 14.3 2363.6 11.9 2365.6 9.7 2368.0 7.7 2370.5 5.9 2373.3 4.3 2376.2 3.0 2379.3 1.9 2382.6 1.1 2386.1 0.5 2389.8 0.1 2393.7 0.0 2397.6 0.1 2401.4 0.5 2404.9 1.1 2408.3 1.9 2411.4 3.0 2414.4 4.3 2417.1 5.9 2419.7 7.7 2422.0 9.7 2424.1 12.0 2425.8 14.4 2427.3 17.0 2428.5 19.7 2429.3 22.7 2429.9 25.9 2430.3 29.2 2404.5 29.2 2404.4 28.1 2404.2 27.0 2403.9 25.9 2403.5 25.0 2403.0 24.1 2402.5 23.2 2401.8 22.5 2401.1 21.8 2400.2 21.1 2399.3 20.6 2398.4 20.1 2397.4 19.7 2396.4 19.4 2395.2 19.2 2394.1 19.1 2392.9 19.1 2391.8 19.1 2390.8 19.2 2389.9 19.4 2389.0 19.6 2388.1 20.0 2387.3 20.3 2386.6 20.8 2385.9 21.3 2385.3 22.0 2384.7 22.6 2384.3 23.4 2383.9 24.1 2383.6 25.0 2383.4 25.9 2383.3 26.9 2383.3 28.0 2383.3 29.1 2383.5 30.2 2383.9 31.2 2384.4 32.2 2385.0 33.1 2385.8 33.9 2386.7 34.6 2387.7 35.3 2388.9 36.0 2390.2 36.7 2391.7 37.4 2393.4 38.1 2395.2 38.8 2397.2 39.5 2399.3 40.3 2401.6 41.0 2403.9 41.8 2406.1 42.6 2408.2 43.4 2410.2 44.2 2412.0 44.9 2413.8 45.7 2415.4 46.4 2417.0 47.1 2418.4 47.9 2419.8 48.8 2421.2 49.7 2422.5 50.7 2423.7 51.8 2424.9 53.0 2426.1 54.3 2427.2 55.6 2428.2 57.1 2429.1 58.6 2429.8 60.3 2430.4 62.0 2430.9 63.8 2431.2 65.8 2431.4 67.8 2431.5 70.0 2431.4 72.0 2431.3 74.0 2430.9 76.0 2430.5 77.9 2429.9 79.8 2429.1 81.6 2428.3 83.4 2427.3 85.1 2426.2 86.8 2424.9 88.4 2423.6 89.8 2422.1 91.2 2420.5 92.6 2418.8 93.8 2416.9 94.9 2415.0 96.0 2412.9 96.9 2410.7 97.7 2408.5 98.4 2406.2 99.0 2403.7 99.4 2401.2 99.7 2398.6 99.9 2395.9 100.0 2393.3 99.9 2390.7 99.8 2388.2 99.5 2385.8 99.1 2383.4 98.6 2381.1 98.0 2378.9 97.3 2376.7 96.5 2374.6 95.6 2372.7 94.6 2370.8 93.4 2369.1 92.2 2367.4 90.9 2365.9 89.4 2364.5 87.9 2363.2 86.2 2362.0 84.5 2360.9 82.6 2360.0 80.7 2359.3 78.7 2358.7 76.6 2358.2 74.4 2357.9 72.2 2357.8 69.8Z',TAG_VW=2431.5,TAG_VH=100.0;
/* اللوجو كرسم vector (مش صورة) عشان ميتحددش في الـ PDF */
const LOTUS_SVG='<svg class="lt" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 530" aria-hidden="true"><defs><linearGradient id="lotg" gradientUnits="userSpaceOnUse" x1="287.9" y1="521.4" x2="351.1" y2="16.8"><stop offset="0.000" stop-color="#bd923f"/><stop offset="0.143" stop-color="#c49a47"/><stop offset="0.286" stop-color="#c99d48"/><stop offset="0.429" stop-color="#cea049"/><stop offset="0.571" stop-color="#d5a852"/><stop offset="0.714" stop-color="#d1a552"/><stop offset="0.857" stop-color="#daae58"/><stop offset="1.000" stop-color="#d9ad58"/></linearGradient></defs><path fill="url(#lotg)" fill-rule="evenodd" d="M12.3 222.3L12.3 241.0 12.7 241.3 13.0 254.3 13.3 254.7 13.3 257.7 13.7 258.0 13.7 263.3 14.0 263.7 14.0 267.0 14.3 267.3 14.3 271.0 15.0 273.3 15.3 278.7 16.0 280.7 16.0 285.3 16.3 285.7 16.3 287.7 16.7 288.0 17.7 295.3 18.0 295.7 18.3 299.7 18.7 300.0 19.0 303.0 20.0 306.0 20.3 310.3 21.3 313.0 21.7 316.0 22.3 317.7 22.3 319.3 23.7 322.7 24.3 327.7 25.0 329.0 25.0 330.0 26.0 332.3 26.3 335.0 28.3 340.7 28.3 342.0 29.7 344.7 30.3 346.7 30.3 348.0 31.3 349.7 32.3 354.0 33.3 355.7 34.3 359.3 35.7 361.7 36.7 365.0 37.3 365.7 38.3 369.0 40.0 372.0 40.3 373.7 42.0 376.3 42.3 378.0 44.0 380.7 44.7 383.0 46.0 385.0 46.3 386.7 48.0 389.3 48.3 391.0 49.3 392.0 50.7 395.0 52.0 396.3 52.3 397.7 53.3 398.7 53.3 399.3 56.3 404.0 58.3 408.0 60.0 410.0 60.7 411.7 62.0 413.3 62.0 414.0 64.3 416.7 64.7 417.7 65.7 418.7 66.7 420.7 68.0 422.0 68.3 423.0 78.3 436.0 88.0 447.0 88.3 447.0 96.7 455.7 111.7 468.7 119.0 473.7 120.3 475.0 122.3 476.0 126.3 479.0 131.7 482.0 132.7 483.0 135.0 484.0 140.7 487.7 142.0 488.0 144.0 489.3 154.3 494.3 155.0 494.3 155.7 495.0 159.0 496.0 162.0 497.7 162.7 497.7 167.0 499.7 169.0 500.0 172.3 501.7 174.3 502.0 178.3 503.7 179.3 503.7 185.0 505.7 186.0 505.7 186.3 506.0 187.3 506.0 187.7 506.3 188.7 506.3 189.0 506.7 190.0 506.7 192.7 507.7 195.3 508.0 196.7 508.7 198.0 508.7 199.7 509.3 204.7 510.0 205.0 510.3 206.3 510.3 206.7 510.7 211.0 511.3 211.3 511.7 213.3 511.7 213.7 512.0 217.3 512.3 219.3 513.0 221.0 513.0 221.3 513.3 229.3 514.0 229.7 514.3 231.7 514.3 232.0 514.7 234.0 514.7 234.3 515.0 237.7 515.0 238.0 515.3 241.0 515.3 241.3 515.7 245.3 515.7 245.7 516.0 250.3 516.0 250.7 516.3 255.7 516.3 256.0 516.7 290.3 516.7 290.7 517.0 292.3 517.0 292.7 516.7 293.7 517.0 294.0 516.7 305.3 516.7 305.7 516.3 305.7 515.0 304.3 511.7 304.3 510.3 303.7 509.0 303.7 507.7 303.3 507.3 302.7 503.7 302.0 502.3 301.3 498.7 300.0 495.0 300.0 493.7 299.7 493.3 299.0 489.7 298.0 487.0 297.3 481.7 296.0 477.3 295.3 471.3 295.0 471.0 294.3 466.7 294.0 466.3 293.0 457.7 292.3 455.3 292.3 452.7 291.7 450.7 291.3 444.7 291.0 444.3 290.7 439.7 290.3 439.3 290.3 436.0 290.0 435.7 289.7 425.0 289.3 424.7 289.3 419.7 289.0 419.3 289.0 400.0 289.3 399.7 289.7 384.3 290.0 384.0 290.3 376.3 290.7 376.0 290.7 373.7 291.0 373.3 291.3 368.7 291.7 368.3 291.7 365.3 292.0 365.0 292.0 363.0 292.7 361.0 292.7 359.0 293.3 357.3 293.7 353.3 294.0 353.0 294.7 348.3 295.3 347.0 296.0 342.3 298.0 335.3 298.0 334.0 300.0 328.0 300.0 326.7 300.7 325.3 300.7 324.3 301.7 322.3 302.0 320.0 303.7 316.3 303.7 315.3 305.0 311.3 305.7 310.3 306.0 308.3 307.7 305.3 308.0 303.3 309.7 300.3 309.7 299.3 310.7 298.0 312.0 294.3 313.7 291.3 314.0 289.7 317.0 283.7 317.7 283.0 318.0 281.7 320.0 279.0 320.3 279.0 321.7 280.7 322.0 282.0 322.7 282.7 324.0 285.3 324.0 286.0 324.7 286.7 324.7 287.3 325.7 288.7 325.7 289.3 328.0 293.7 328.0 294.3 330.0 298.3 330.7 300.7 331.7 302.3 332.0 304.0 333.7 307.3 334.0 309.3 335.7 313.0 336.0 315.3 336.7 316.3 338.0 320.3 338.0 321.3 339.0 323.7 339.0 324.7 339.7 326.0 339.7 327.0 340.7 330.0 340.7 331.3 341.3 332.3 341.7 335.0 342.7 338.0 342.7 339.3 343.7 342.3 344.3 347.7 345.0 349.3 345.0 351.0 345.3 351.3 345.3 353.0 346.0 355.3 346.0 357.3 346.3 357.7 346.3 359.3 347.0 361.7 347.0 364.0 347.7 366.0 348.0 373.7 348.3 374.0 348.3 377.0 348.7 377.3 348.7 382.0 349.0 382.3 349.0 386.3 349.3 386.7 349.3 392.0 349.7 392.3 349.7 412.3 349.3 412.7 349.7 413.0 349.7 415.0 349.3 415.3 349.3 419.7 349.0 420.0 349.0 424.7 348.7 425.0 348.7 429.0 348.3 429.3 348.3 433.3 348.0 433.7 348.0 436.7 347.7 437.0 347.7 440.3 347.3 440.7 346.7 448.3 346.0 450.7 346.0 453.3 345.7 453.7 345.0 459.7 344.7 460.0 344.3 463.3 344.0 463.7 343.3 469.7 343.0 470.0 343.0 471.3 342.7 471.7 342.7 473.0 342.3 473.3 342.3 474.7 341.7 476.7 341.7 478.7 340.7 481.0 340.7 482.7 340.3 483.0 340.0 486.0 338.0 493.0 337.7 496.0 336.0 501.0 336.0 502.3 335.0 505.0 334.7 507.3 334.0 508.7 333.7 511.0 332.7 513.3 332.3 516.3 333.7 517.0 334.0 516.7 335.0 517.0 383.7 517.0 384.0 516.7 390.7 516.7 391.0 516.3 393.0 516.3 393.3 516.0 403.0 515.7 403.3 515.3 405.3 515.3 405.7 515.0 409.3 515.0 409.7 514.7 411.7 514.7 414.0 514.0 419.3 513.7 419.7 513.3 423.0 513.0 424.7 512.3 428.3 512.0 428.7 511.7 440.0 509.7 440.3 509.3 444.0 508.7 445.3 508.0 446.7 508.0 450.7 506.7 454.3 506.0 460.7 503.7 463.7 503.0 465.7 502.0 467.7 501.7 471.0 500.0 472.0 500.0 473.7 499.0 478.0 497.7 485.3 494.0 486.0 494.0 489.3 492.0 491.0 491.7 491.7 491.0 493.0 490.7 494.3 489.7 495.0 489.7 501.0 486.0 503.3 485.0 504.3 484.0 505.0 484.0 510.3 480.3 512.0 479.7 526.0 469.7 527.7 468.0 532.0 465.0 536.0 461.7 536.3 461.0 538.0 460.0 551.7 447.0 554.0 444.0 557.0 441.0 561.0 436.3 562.0 434.7 565.7 430.7 570.7 423.7 572.0 422.3 578.3 412.7 580.0 410.7 580.3 409.7 585.7 401.3 586.3 399.7 587.7 398.0 588.0 396.7 589.3 395.0 591.0 391.3 593.7 387.0 593.7 386.3 596.3 381.3 596.3 380.7 597.0 380.0 598.0 378.0 598.0 377.3 599.0 376.0 599.3 374.3 601.7 369.7 602.0 368.0 605.0 361.3 606.0 357.7 607.0 356.0 608.3 351.3 609.7 348.3 610.0 346.0 611.3 342.7 612.0 339.3 613.0 337.3 615.0 328.3 615.7 327.0 615.7 325.3 616.3 323.7 616.3 322.3 617.3 319.7 618.0 313.7 619.0 311.0 619.3 307.7 619.7 307.3 619.7 305.3 620.0 305.0 620.0 303.7 620.3 303.3 620.3 302.0 621.0 300.0 621.0 298.3 621.3 298.0 621.3 296.3 621.7 296.0 621.7 293.7 622.3 291.3 622.3 288.7 623.0 287.0 623.7 278.3 624.0 278.0 624.0 275.7 624.3 275.3 624.7 269.0 625.3 267.0 625.7 255.7 626.0 255.3 626.0 248.0 626.3 247.7 626.3 239.3 626.7 239.0 626.7 233.3 627.0 233.0 627.0 223.3 626.3 222.3 625.3 222.0 622.7 222.0 622.3 221.7 615.7 221.7 615.3 221.3 611.3 221.3 611.0 221.0 607.7 221.0 607.3 220.7 601.3 220.7 601.0 220.3 595.7 220.3 595.3 220.0 570.3 220.0 570.0 220.3 569.0 220.3 568.7 220.0 568.3 220.3 556.7 220.3 556.3 220.7 553.3 220.7 553.0 221.0 550.7 221.0 550.3 221.3 542.7 221.7 542.3 222.0 533.7 222.7 530.3 223.7 529.7 223.3 529.0 222.3 529.0 147.0 528.7 146.7 528.7 144.0 529.0 143.7 529.0 140.3 528.7 140.0 528.7 139.0 529.0 138.7 528.7 136.7 528.0 136.3 525.7 136.3 525.3 136.7 523.3 136.7 523.0 137.0 521.7 137.0 519.7 137.7 513.0 138.3 509.7 139.3 502.3 140.3 498.3 141.7 496.7 141.7 495.0 142.3 493.0 142.3 490.7 143.3 486.3 143.7 483.3 144.7 481.7 144.7 479.0 145.7 476.0 146.0 474.3 146.7 472.7 146.7 471.3 147.3 470.3 147.3 467.3 148.3 465.7 148.3 463.3 149.3 458.3 150.3 456.0 151.3 455.0 151.3 450.7 152.7 449.3 152.7 442.3 155.0 440.0 152.0 437.0 145.7 434.0 141.0 434.0 140.3 432.0 137.7 431.0 135.3 429.3 133.0 429.3 132.3 426.0 127.7 425.7 126.7 422.3 122.0 421.3 120.0 419.7 118.0 419.3 116.7 417.7 115.0 417.0 113.3 416.3 113.0 415.3 111.0 408.0 101.7 407.0 99.7 400.0 91.3 399.3 90.0 396.3 87.0 395.0 84.7 394.0 84.0 391.7 80.7 389.0 77.7 388.0 77.0 380.0 67.7 379.3 67.3 377.3 64.7 376.7 64.3 368.0 55.0 366.7 54.0 361.3 48.3 356.0 43.7 353.0 40.3 350.3 38.3 347.7 35.7 345.7 34.3 343.3 31.7 338.3 27.7 335.0 24.3 333.7 23.7 333.0 22.7 330.7 20.7 329.0 19.7 327.0 17.7 320.7 12.7 319.7 12.7 312.3 18.3 307.7 22.7 304.7 24.7 299.3 29.7 297.7 30.7 297.0 31.7 293.7 34.3 290.7 37.3 288.7 38.7 287.7 40.0 282.7 44.3 282.0 45.3 264.0 63.0 252.0 76.3 250.7 78.3 248.0 81.0 243.7 86.7 241.7 88.7 240.0 91.3 232.3 100.7 231.7 102.0 226.3 109.0 225.3 111.0 222.3 114.7 215.7 124.7 211.7 131.7 210.7 132.7 209.7 135.0 208.3 136.7 205.7 142.0 204.0 144.3 203.3 146.3 202.7 147.0 199.0 154.0 198.0 154.3 197.0 153.7 192.3 152.7 191.3 152.0 189.0 151.7 187.0 150.7 185.7 150.7 181.0 149.0 180.0 149.0 175.7 147.7 174.3 147.7 170.3 146.3 168.7 146.3 167.3 145.7 164.7 145.3 163.3 144.7 160.7 144.3 160.3 144.0 158.7 144.0 154.3 142.7 152.7 142.7 151.0 142.0 144.3 141.0 143.0 140.3 139.0 140.0 135.7 139.0 134.0 139.0 133.7 138.7 130.3 138.3 130.0 138.0 125.3 137.7 125.0 137.3 121.3 137.0 119.3 136.3 112.7 136.0 112.3 135.7 110.3 136.0 110.3 220.7 109.3 222.0 103.3 221.7 103.0 221.3 100.7 221.3 100.3 221.0 98.3 221.0 98.0 220.7 94.7 220.7 94.3 220.3 91.7 220.3 91.3 220.0 87.3 220.0 87.0 219.7 81.0 219.7 80.7 219.3 75.7 219.3 75.3 219.0 64.3 219.0 64.0 218.7 52.0 218.7 51.7 219.0 43.7 219.0 43.3 219.3 37.3 219.3 37.0 219.7 33.7 219.7 33.3 220.0 24.0 220.3 23.7 220.7 20.7 220.7 20.3 221.0 17.7 221.0 17.3 221.3 13.3 221.7ZM442.3 277.3L442.7 277.7 442.7 283.3 442.3 283.7 442.3 287.0 442.0 287.3 441.7 295.7 441.3 296.0 441.3 298.0 441.0 298.3 441.0 300.3 440.7 300.7 440.7 303.3 440.0 305.7 439.7 310.0 439.3 310.3 439.0 313.7 438.3 315.7 438.3 317.3 437.7 319.3 437.7 321.7 436.7 324.0 436.7 325.3 435.7 328.3 435.7 330.0 434.7 332.7 434.7 334.0 434.0 335.3 433.7 338.0 432.3 341.3 432.0 344.0 430.0 349.3 430.0 350.3 429.0 353.3 428.3 354.3 428.3 355.3 427.0 359.3 424.3 365.7 423.7 368.3 421.7 372.3 421.7 373.3 420.0 376.3 420.0 377.3 417.7 381.7 417.0 383.7 416.3 384.3 415.7 387.0 415.0 387.7 414.0 389.7 414.0 390.3 411.7 394.3 411.3 395.7 408.7 400.0 408.0 402.0 406.3 404.7 405.3 407.3 404.3 408.3 403.0 411.3 400.7 414.7 399.0 418.0 394.0 425.3 393.3 427.0 392.3 428.0 392.0 429.0 388.3 434.0 387.3 436.0 384.7 439.3 382.0 443.7 375.0 453.0 373.7 454.3 373.0 454.3 372.7 454.0 372.7 451.7 373.0 451.3 373.0 448.3 373.3 448.0 373.3 446.0 373.7 445.7 374.3 432.0 374.7 431.7 374.7 427.7 375.0 427.3 375.0 422.3 375.3 422.0 375.3 384.7 375.0 384.3 374.7 374.7 374.3 374.3 374.3 371.7 374.0 371.3 374.0 367.3 373.7 367.0 373.3 360.0 373.0 359.7 373.0 357.7 372.7 357.3 372.3 354.0 372.0 353.7 372.0 351.7 371.3 349.3 370.7 342.7 373.3 339.3 373.7 338.3 377.7 332.3 379.0 331.0 379.7 329.7 387.0 320.3 387.7 320.0 389.3 317.7 396.0 310.7 403.0 304.0 412.0 296.7 412.3 296.0 416.0 293.7 420.7 290.0 421.7 289.7 426.7 286.0 431.0 283.7 432.0 282.7 441.7 277.3ZM198.3 276.3L199.0 276.3 200.7 277.7 202.0 278.0 204.3 279.7 205.0 279.7 208.3 281.7 217.0 287.7 221.0 290.0 227.7 295.0 236.0 302.0 240.3 306.0 251.7 317.7 263.3 332.3 269.0 341.3 269.0 343.3 268.0 346.3 267.3 352.0 267.0 352.3 266.7 355.7 266.3 356.0 266.0 361.0 265.7 361.3 265.7 363.7 265.3 364.0 265.3 366.3 265.0 366.7 265.0 369.0 264.7 369.3 264.7 371.3 264.3 371.7 264.3 374.7 264.0 375.0 264.0 377.7 263.7 378.0 263.3 388.0 263.0 388.3 263.0 393.0 262.7 393.3 262.7 417.0 263.0 417.3 263.0 424.0 263.3 424.3 263.3 428.0 263.7 428.3 264.3 443.0 264.7 443.3 264.7 445.7 265.3 448.0 265.3 451.7 265.7 452.0 265.0 453.0 261.7 449.0 259.0 444.7 256.3 441.7 256.0 440.7 247.7 428.7 245.3 424.3 240.3 416.7 239.0 413.7 236.3 409.7 235.7 407.7 233.3 404.0 227.3 392.0 227.3 391.3 226.3 390.0 226.0 388.3 222.0 380.3 222.0 379.7 221.3 378.7 221.3 377.7 220.0 375.7 219.3 372.7 218.3 371.3 217.7 368.7 215.3 363.7 214.7 360.7 213.7 359.0 213.7 358.0 212.3 355.0 211.0 350.0 210.3 349.0 209.3 344.3 208.0 341.3 207.0 336.3 206.3 335.3 205.7 330.7 203.7 323.7 203.7 321.7 203.0 320.0 202.7 316.7 202.0 315.3 201.3 309.3 201.0 309.0 201.0 307.7 200.7 307.3 200.7 306.0 200.0 304.0 200.0 302.0 199.7 301.7 199.3 294.7 198.7 292.3 198.7 289.7 198.3 289.3 198.3 286.7 198.0 286.3 198.0 278.7 197.7 278.3 197.7 277.3ZM502.7 254.7L503.3 255.3 503.3 257.0 503.7 257.3 503.7 262.7 503.3 263.0 503.3 327.0 503.0 327.3 503.0 329.7 502.7 330.0 502.7 332.3 502.3 332.7 502.3 334.7 502.0 335.0 501.7 339.7 501.0 341.3 500.7 344.0 500.0 345.3 499.7 348.3 498.7 350.3 498.7 351.3 498.0 352.3 497.3 355.3 496.0 358.0 496.0 359.0 495.0 360.7 495.0 361.3 494.0 363.0 493.0 366.0 492.3 366.7 492.3 367.3 489.3 373.3 488.7 374.0 488.3 375.3 481.3 386.7 471.3 400.0 470.3 400.7 467.3 404.7 463.3 409.0 461.3 410.7 449.0 423.3 447.3 424.3 445.0 426.7 442.7 428.3 438.7 432.3 436.7 433.7 434.7 435.7 430.7 438.3 425.0 443.3 422.7 444.7 421.3 446.0 420.3 446.3 419.0 447.7 417.0 448.7 409.0 454.7 408.0 454.7 407.7 454.3 408.0 453.3 415.7 442.3 420.0 434.7 423.7 429.3 426.0 424.7 429.0 420.0 430.7 416.3 431.3 415.7 432.0 413.7 432.7 413.0 435.0 408.0 435.7 407.3 435.7 406.7 436.7 405.3 436.7 404.7 439.7 399.3 440.0 397.7 440.7 397.0 442.0 393.3 444.0 389.7 444.7 387.3 448.0 380.0 449.0 376.3 451.3 371.3 452.3 367.7 453.7 365.0 453.7 364.0 454.7 361.7 454.7 360.7 455.7 358.7 456.0 356.3 456.7 355.3 457.0 353.0 457.7 352.0 457.7 351.0 460.0 343.7 460.0 342.3 461.7 337.3 462.0 333.7 463.0 331.3 463.0 329.7 463.7 328.0 464.0 324.3 464.7 322.7 464.7 320.7 465.3 319.3 465.3 317.7 465.7 317.3 465.7 315.0 466.0 314.7 466.0 312.7 466.7 310.7 466.7 308.0 467.0 307.7 467.0 305.7 467.3 305.3 467.7 298.0 468.0 297.7 468.0 292.3 468.3 292.0 468.3 287.0 468.7 286.7 468.7 279.7 469.0 279.3 469.0 266.0 468.7 265.7 470.7 264.0 472.7 263.7 473.7 263.0 479.3 261.3 483.3 259.7 487.7 258.7 488.7 258.0 491.3 257.7 492.3 257.0 493.3 257.0 495.7 256.0 496.7 256.0 499.7 255.0ZM137.3 253.3L139.7 254.0 141.0 254.0 143.3 255.0 148.3 256.0 156.3 258.7 157.3 258.7 158.3 259.3 160.3 259.7 161.3 260.3 169.7 263.0 171.3 264.3 171.7 287.0 172.0 287.3 172.3 295.7 172.7 296.0 173.0 301.0 173.3 301.3 173.3 303.3 174.0 305.7 174.3 311.0 175.0 313.0 175.0 315.0 175.7 316.7 176.7 324.3 177.7 327.0 177.7 328.7 178.0 329.0 178.7 333.3 179.7 336.0 180.0 339.0 181.3 342.7 182.0 346.7 182.7 347.7 182.7 348.7 185.7 357.3 185.7 358.3 187.3 363.3 188.0 364.3 188.7 367.3 190.0 370.0 190.7 372.7 191.7 374.3 192.7 378.0 193.7 379.7 194.3 382.3 195.7 384.7 196.7 388.0 197.7 389.3 198.0 391.0 199.7 394.0 200.7 397.0 201.3 397.7 201.3 398.3 204.0 403.3 204.0 404.0 205.7 406.7 206.7 409.3 207.7 410.7 208.3 413.0 209.0 413.7 214.0 423.3 215.7 425.7 216.0 427.0 216.7 427.7 217.7 430.0 219.3 432.3 223.0 439.0 225.0 441.7 228.3 447.7 229.7 449.3 230.3 451.0 231.7 452.7 231.3 453.7 225.7 450.0 219.0 444.7 216.7 443.3 209.0 437.0 202.7 432.3 198.0 428.0 196.7 427.3 196.0 426.3 188.7 420.0 177.7 408.7 176.0 407.3 175.0 405.7 174.3 405.3 172.3 402.7 170.0 400.3 161.3 389.3 161.0 388.3 154.3 379.0 147.3 366.3 147.3 365.7 145.7 362.7 145.3 361.0 142.3 354.7 142.3 353.7 141.7 352.7 141.7 351.7 140.0 347.3 140.0 346.0 139.7 345.7 139.0 341.7 138.0 338.7 137.7 335.7 137.3 335.3 137.3 332.7 137.0 332.3 136.7 328.0 136.3 327.7 136.3 256.7 136.7 256.3 136.7 254.0ZM598.3 245.7L599.0 246.3 599.0 251.7 598.7 252.0 598.7 255.7 598.3 256.0 598.0 267.0 597.7 267.3 597.7 269.7 597.3 270.0 597.3 274.0 597.0 274.3 597.0 276.3 596.7 276.7 595.7 287.3 595.3 287.7 595.3 289.3 595.0 289.7 595.0 291.0 594.3 293.0 594.3 295.0 593.7 297.3 593.3 301.3 592.7 303.0 592.7 304.3 592.0 305.7 592.0 307.7 591.7 308.0 591.3 311.3 590.7 312.7 588.0 324.3 586.3 328.7 586.0 331.0 584.0 336.7 584.0 337.7 582.7 340.7 581.0 346.3 580.3 347.3 579.0 352.0 578.0 353.7 577.7 355.3 576.0 358.3 575.7 360.0 573.0 365.3 572.0 368.3 571.0 369.7 570.0 371.7 570.0 372.3 565.7 380.3 565.7 381.0 560.3 389.3 557.3 395.0 556.3 396.0 556.0 397.0 553.0 401.0 550.0 406.0 548.7 407.3 546.0 411.3 544.0 413.3 543.0 415.0 540.3 418.0 539.7 419.3 536.3 422.7 534.3 425.3 519.7 440.3 516.7 442.3 511.3 447.3 509.7 448.3 509.0 449.3 506.7 450.7 506.0 451.7 504.0 453.0 502.7 453.3 499.3 456.0 498.0 456.3 495.7 458.3 494.7 458.7 494.7 459.0 493.0 460.3 491.7 460.7 491.3 461.3 490.7 461.3 489.7 462.3 488.7 462.3 484.3 465.3 483.7 465.3 483.0 466.0 476.3 469.3 474.7 469.7 472.0 471.3 471.3 471.3 462.7 475.3 461.0 475.7 459.3 476.7 458.3 476.7 456.7 477.7 452.3 478.7 451.3 479.3 449.3 479.7 448.0 480.3 445.7 480.7 443.7 481.7 442.7 481.7 441.3 482.3 440.3 482.3 436.3 483.7 434.7 483.7 434.3 484.0 430.3 484.7 427.3 485.7 422.0 486.3 421.7 486.7 420.3 486.7 418.3 487.3 415.7 487.3 415.3 487.7 411.0 488.0 410.7 488.3 407.3 488.3 407.0 488.0 408.7 486.3 417.0 481.3 430.0 472.0 431.0 471.7 432.7 470.0 437.7 466.7 440.7 464.0 446.3 460.0 448.3 458.0 449.7 457.3 453.3 454.0 455.0 453.0 461.0 448.0 474.0 436.0 484.0 425.7 485.7 423.3 494.0 414.0 505.3 398.0 505.7 397.0 509.7 391.0 509.7 390.3 511.7 387.3 513.0 384.3 513.7 383.7 514.0 382.3 514.7 381.7 518.0 374.3 518.0 373.3 518.7 372.7 518.7 372.0 519.7 370.3 520.0 368.3 521.3 366.0 523.0 360.3 523.7 359.3 523.7 358.0 525.0 354.3 525.0 353.3 525.7 351.7 525.7 349.7 526.0 349.3 527.0 343.7 527.3 343.3 527.7 337.3 528.0 337.0 528.7 329.7 529.0 329.3 529.0 249.7 530.0 248.7 533.3 248.3 533.7 248.0 539.7 247.7 540.0 247.3 542.0 247.3 542.3 247.0 545.3 247.0 545.7 246.7 548.3 246.7 548.7 246.3 551.3 246.3 551.7 246.0 557.0 246.0 557.3 245.7 572.0 245.3 572.3 245.0 583.7 245.0 584.0 245.3 595.0 245.3 595.3 245.7ZM41.7 245.3L42.3 245.0 44.3 245.0 44.7 244.7 60.0 244.3 60.3 244.0 61.0 244.3 61.3 244.0 80.0 244.3 80.3 244.7 88.3 245.0 88.7 245.3 95.0 245.7 95.3 246.0 99.0 246.0 99.3 246.3 101.3 246.3 101.7 246.7 103.3 246.7 105.7 247.3 108.0 247.3 108.3 247.7 109.3 247.7 110.3 248.7 110.3 305.3 110.0 305.7 110.0 324.0 110.3 324.3 110.3 327.7 110.7 328.0 110.7 330.3 111.0 330.7 111.0 333.0 111.3 333.3 112.0 340.0 112.3 340.3 112.7 343.3 113.7 346.0 113.7 347.7 114.7 350.7 114.7 352.0 115.7 354.0 115.7 355.3 117.0 359.3 117.7 360.3 118.3 363.3 119.7 366.0 120.0 367.7 126.7 382.7 128.0 384.3 128.7 386.3 131.3 390.3 131.3 391.0 132.3 393.0 142.7 408.0 143.7 408.7 144.0 409.7 147.3 413.7 148.0 415.0 160.0 428.0 162.7 431.3 163.0 431.3 171.0 439.7 176.0 444.0 176.7 445.0 190.7 457.0 209.0 471.3 210.0 471.7 212.3 473.7 217.3 476.7 220.7 479.3 221.7 479.7 223.7 481.3 227.7 483.7 229.7 485.3 230.7 485.7 232.0 487.0 231.7 487.7 226.7 487.0 226.3 486.7 224.3 486.7 222.7 486.0 218.0 485.7 217.7 485.3 216.3 485.3 216.0 485.0 214.7 485.0 212.7 484.3 209.0 484.0 205.0 482.7 200.7 482.0 197.0 480.7 190.7 479.3 189.7 478.7 184.7 477.3 183.0 476.3 180.0 475.7 178.3 474.7 174.3 473.3 172.0 472.0 170.3 471.7 169.0 470.7 167.3 470.3 156.3 465.0 154.3 463.7 153.7 463.7 152.0 462.3 150.3 461.7 149.3 460.7 148.7 460.7 145.0 458.0 141.7 456.3 136.7 452.7 134.7 451.7 130.7 448.3 129.7 448.0 125.7 444.3 124.7 444.0 112.3 433.0 105.7 426.0 96.3 414.7 95.7 414.3 95.0 413.0 91.7 409.0 91.3 408.0 90.3 407.0 89.0 404.7 87.7 403.3 85.7 399.7 84.3 398.3 83.7 396.7 79.7 391.0 79.7 390.3 78.3 387.7 73.7 380.0 73.7 379.3 73.0 378.7 65.3 362.7 64.7 360.3 63.7 358.7 63.3 357.0 62.0 354.7 61.3 352.0 60.0 349.3 59.3 346.7 58.0 344.0 57.3 341.3 55.7 337.3 55.7 336.3 53.7 331.0 53.7 329.7 52.0 325.3 51.7 322.7 50.3 319.3 50.3 318.0 49.7 316.3 49.7 314.7 49.3 314.3 48.7 310.7 48.0 309.3 47.7 305.7 47.0 303.7 46.7 300.3 46.0 299.0 46.0 297.0 45.7 296.7 45.0 291.3 44.7 291.0 44.3 287.7 44.0 287.3 44.0 284.3 43.7 284.0 43.7 282.0 43.3 281.7 43.3 278.7 43.0 278.3 43.0 276.0 42.7 275.7 42.7 273.7 42.3 273.3 42.3 270.3 42.0 270.0 41.7 262.0 41.3 261.7 41.3 256.3 41.0 256.0 41.0 247.0 40.7 246.7ZM427.7 188.7L428.0 190.7 429.3 193.3 430.0 196.3 431.7 200.0 431.7 201.0 435.3 212.0 436.0 216.0 438.0 222.7 438.7 227.3 439.7 230.3 439.7 232.3 440.0 232.7 440.0 234.3 440.7 236.7 440.7 239.3 441.3 241.7 442.0 248.0 440.0 249.7 438.7 250.0 435.0 252.3 433.3 252.7 429.0 255.3 422.0 258.7 415.3 262.7 414.3 263.7 410.3 265.7 407.0 268.3 406.0 268.7 405.0 269.7 404.3 269.7 402.0 271.7 400.3 272.3 394.0 277.7 392.7 278.3 380.7 288.7 372.0 297.3 370.7 299.3 366.7 303.3 363.3 308.0 362.3 308.7 361.7 308.7 360.3 306.3 359.3 302.7 357.7 299.3 357.3 297.3 356.0 295.0 355.3 292.3 354.0 290.0 353.3 287.3 352.0 285.3 352.0 284.7 351.3 284.0 351.0 282.7 350.3 282.0 350.3 281.3 349.0 279.0 348.7 277.7 348.0 277.0 347.0 273.7 346.3 273.0 345.0 269.7 344.3 269.3 341.0 262.7 340.0 261.7 337.0 255.7 334.0 251.0 333.7 249.3 346.3 236.0 355.3 228.0 358.7 225.7 360.7 223.7 367.0 219.3 368.3 218.0 377.7 211.7 378.7 211.3 383.7 208.0 386.0 207.0 387.7 205.7 390.0 204.7 392.3 203.0 393.0 203.0 393.7 202.3 400.0 199.3 402.7 197.7 403.3 197.7 408.3 195.0 412.3 193.7 414.3 192.3 418.3 191.0 420.0 190.0 421.7 189.7 426.3 187.7ZM214.7 187.0L216.7 188.0 217.7 188.0 221.7 190.0 222.3 190.0 225.3 191.7 226.0 191.7 228.3 193.0 229.0 193.0 237.0 196.7 237.7 197.3 242.0 199.3 242.7 200.0 243.3 200.0 247.3 202.0 267.3 214.0 268.7 215.3 276.7 220.7 289.3 231.0 289.7 231.7 292.7 234.0 301.7 242.7 306.7 248.7 306.7 249.3 305.7 251.3 302.0 256.3 301.7 257.7 299.0 261.7 297.7 264.7 294.0 270.7 293.7 272.0 292.0 274.3 292.0 275.0 290.0 278.7 290.0 279.3 284.7 290.7 283.7 294.3 280.3 302.0 279.7 305.3 278.0 308.0 277.0 308.0 275.3 305.7 272.0 302.3 271.3 301.0 259.0 288.3 255.0 284.7 250.7 281.3 250.0 280.3 248.7 279.7 242.0 274.0 240.7 273.3 239.3 272.0 238.3 271.7 236.0 269.7 235.0 269.3 231.7 266.7 226.0 263.3 225.0 262.3 219.3 259.3 217.0 257.7 216.3 257.7 215.3 256.7 214.7 256.7 211.7 254.7 208.7 253.3 208.0 252.7 206.0 251.7 205.3 251.7 202.0 249.7 200.7 249.3 198.7 247.7 200.7 232.7 201.3 231.0 201.3 229.0 202.0 227.3 202.0 225.7 203.7 220.0 204.0 216.7 204.7 215.7 206.3 208.3 207.0 207.3 207.0 206.3 207.7 205.3 208.3 202.0 209.7 199.0 210.0 197.0 210.7 196.0 211.7 192.3 213.7 188.0ZM502.3 166.3L503.3 167.3 503.3 227.7 502.7 228.3 501.0 228.7 500.0 229.3 497.0 229.7 490.0 231.7 488.7 231.7 487.7 232.3 486.3 232.3 484.3 233.3 483.3 233.3 481.0 234.3 478.7 234.7 477.7 235.3 476.7 235.3 475.3 236.0 474.3 236.0 470.3 237.3 468.7 238.3 467.3 237.3 466.7 232.3 466.3 232.0 466.3 230.3 466.0 230.0 466.0 228.0 465.3 226.0 465.3 223.7 463.3 216.7 462.7 212.7 462.0 211.3 462.0 209.7 461.3 208.3 461.0 205.7 460.0 203.7 459.3 199.7 455.0 187.3 455.0 186.3 453.7 183.7 453.0 180.7 452.3 180.0 452.3 179.0 453.3 178.3 457.3 177.0 458.3 177.0 462.0 175.7 463.3 175.7 465.7 174.7 470.3 173.7 471.7 173.0 473.0 173.0 476.0 172.0 479.0 171.7 481.7 170.7 483.0 170.7 484.3 170.0 487.7 169.7 489.3 169.0 492.0 168.7 493.3 168.0 495.3 168.0 495.7 167.7 497.0 167.7 497.3 167.3 498.7 167.3 499.0 167.0 500.3 167.0ZM137.0 165.7L142.7 166.0 145.7 167.0 147.3 167.0 148.7 167.7 152.3 168.0 156.3 169.3 161.0 170.0 164.7 171.3 167.3 171.7 170.0 172.7 171.3 172.7 172.3 173.3 177.7 174.3 182.3 176.0 183.7 176.0 185.7 177.0 186.7 177.0 188.0 178.0 188.0 179.0 187.0 182.0 185.3 185.3 183.7 190.3 183.7 191.3 182.0 195.3 182.0 196.3 180.0 201.7 179.7 204.3 178.3 207.7 177.7 212.0 176.0 218.0 175.7 221.7 174.7 224.3 174.7 226.3 174.0 228.3 174.0 231.0 173.3 233.0 173.0 236.7 172.3 237.3 169.0 236.0 165.7 235.3 163.7 234.3 161.3 234.0 158.3 232.7 156.3 232.3 155.3 231.7 153.0 231.3 150.7 230.3 149.3 230.3 147.7 229.7 144.7 229.3 142.3 228.3 140.3 228.3 139.3 227.7 137.7 227.7 136.3 226.7 136.3 192.0 136.0 191.7 136.0 169.0 136.3 168.0 136.0 167.7 136.0 166.7ZM320.3 48.0L322.0 49.0 330.0 56.0 330.7 57.0 334.3 60.0 345.0 70.0 345.7 71.0 353.7 78.7 371.0 97.7 372.3 99.7 379.3 107.7 380.0 109.0 381.7 110.7 382.3 112.0 389.3 120.7 398.7 134.3 399.7 135.3 400.0 136.3 403.7 141.7 409.7 151.7 415.7 163.0 415.7 163.7 413.3 165.3 410.3 166.3 406.7 168.3 405.7 168.3 403.3 169.7 400.7 170.3 398.7 171.7 396.3 172.3 395.0 173.3 393.0 174.3 392.3 174.3 391.0 175.3 390.3 175.3 389.0 176.3 388.3 176.3 385.3 178.0 384.7 178.0 384.0 178.7 375.7 182.7 371.3 185.7 369.3 186.7 368.7 186.7 366.3 188.3 365.7 188.3 364.7 189.3 362.7 190.3 357.0 194.3 356.0 194.7 352.3 197.7 351.3 198.0 344.3 203.0 343.7 204.0 342.3 204.7 339.0 207.7 337.7 208.3 335.0 210.7 334.3 211.7 328.7 216.3 328.0 217.3 324.7 220.0 321.0 224.0 319.7 224.0 318.7 223.3 313.7 218.7 311.3 216.0 310.3 215.7 304.7 210.3 299.7 206.3 298.3 205.7 295.0 202.7 294.0 202.3 289.7 198.7 287.7 197.7 284.0 194.7 282.0 193.7 278.0 190.7 276.3 190.0 275.3 189.0 273.7 188.3 271.0 186.3 270.3 186.3 259.3 179.7 258.7 179.7 257.3 178.7 254.0 177.3 253.3 176.7 251.7 176.3 251.0 175.7 250.3 175.7 245.3 172.7 242.3 171.7 241.0 170.7 237.7 169.7 235.3 168.3 232.3 167.3 231.0 166.3 228.7 165.7 226.3 164.3 225.3 163.3 225.3 162.7 228.3 156.7 229.7 155.0 233.0 148.7 240.0 138.0 242.0 134.3 243.0 133.3 246.0 128.3 248.0 126.0 248.3 125.0 249.7 123.7 250.0 122.7 257.0 113.3 259.7 110.3 260.3 109.0 263.3 105.7 264.0 104.3 265.7 103.0 268.0 99.7 277.7 88.7 289.0 76.7 297.7 68.0 301.3 65.0 303.7 62.3Z"/></svg>';
function pdfHead(title,chip){return `<div class="hd"><div class="br">${LOTUS_SVG}<div class="nm" dir="ltr">${wmSvg(46)}<svg class="tg" viewBox="0 0 ${TAG_VW} ${TAG_VH}" aria-hidden="true"><path fill="#C9A050" d="${TAG_D}"/></svg></div></div><div class="tl"><h1>${title}</h1>${chip?`<span class="chip">${chip}</span>`:''}</div></div><div class="rule"></div><div class="rule2"></div>`}
function pdfDoc(title,body){
  const d=new Date(),ds=String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${title}</title>
<script>document.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest("img,svg,.hd"))e.preventDefault()},true);var _d=0;function _go(){if(_d)return;_d=1;window.print()}addEventListener("load",function(){setTimeout(_go,500)});setTimeout(_go,4000)<\/script>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>${PDF_CSS}</style></head><body>${body}<div class="ft"><span>تم إنشاء المستند بتاريخ ${ds}</span><span dir="ltr">Malaz Cleaning • for housekeeping services</span></div>
</body></html>`;
}
function pdfOpen(html){
  const w=window.open('','_blank');
  if(!w){alert('اسمح بفتح النوافذ المنبثقة ثم اضغط PDF مرة أخرى');return}
  w.document.write(html);w.document.close();
}
function pdfSum(total,paid){
  return `<div class="sum"><div class="r"><span>إجمالي الحساب:</span><span>${fmt(total)} ج</span></div><div class="r"><span>المبلغ المدفوع:</span><span class="g">${fmt(paid)} ج</span></div></div>
<div class="due"><b>باقي المبلغ المستحق:</b><span>${fmt(total-paid)} ج</span></div>`;
}
function pdf(){const x=brBody();if(x)pdfOpen(pdfDoc(esc(x.name)+' - Malaz Cleaning',x.body))}
function brBody(){
  const c=client();if(!c)return null;
  const rows=c.bookings.filter(b=>!b.paid).sort(bkSort);
  const due=rows.reduce((t,b)=>t+(+b.price||0),0);
  const kv=(k,v)=>`<tr><td>${k}</td><td>${v}</td></tr>`;
  const body=pdfHead('كشف حجوزات الهاوس كيب','البروكر: '+esc(c.name))+
  `<div class="sec">بيانات البروكر:</div>
  <table class="kv"><thead><tr><th>البيانات</th><th>التفاصيل</th></tr></thead><tbody>
  ${kv('اسم البروكر',esc(c.name))}${kv('عدد الحجوزات غير المدفوعة',rows.length)}
  </tbody></table>
  <div class="sec">تفاصيل الحجوزات غير المدفوعة:</div>
  <table class="bt"><thead><tr><th>#</th><th>تفاصيل الوحدة</th><th>المكان</th><th>الوحدة</th><th>يوم التنظيف</th><th>القائم بالتنظيف</th><th>الحساب</th><th>الحالة</th></tr></thead><tbody>
  ${rows.map((b,i)=>`<tr><td>${i+1}</td><td>${esc(b.type)}</td><td>${esc(b.place)}</td><td>${esc(b.unit)}</td><td>${fd2(b.date)}${b.time?'<br>'+rsTime(b.time):''}</td><td>${esc(b.cleaner)||'—'}</td><td>${fmt(b.price)}</td><td class="${b.paid?'g':'rd'}">${b.paid?'مدفوع':'غير مدفوع'}</td></tr>`).join('')||'<tr><td colspan="8">لا توجد حجوزات غير مدفوعة</td></tr>'}
  </tbody></table>
  <div class="sum"><div class="r"><span>عدد الحجوزات غير المدفوعة:</span><span>${rows.length}</span></div><div class="r"><span>إجمالي الحجوزات غير المدفوعة:</span><span>${fmt(due)} ج</span></div></div>
  <div class="due"><b>باقي المبلغ المستحق:</b><span>${fmt(due)} ج</span></div>`;
  return {name:c.name,phone:c.phone||'',label:'حجوزات',body,model:brModel(c,rows,due)};
}

function backup(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
  a.download='malaz-housekeeping-backup.json';a.click();
}
function restore(e){
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.clients))throw 0;if(confirm('استبدال البيانات الحالية بالنسخة؟')){db=d;save();renderHome()}}catch(x){alert('ملف غير صالح')}};
  r.readAsText(f);e.target.value='';
}
/* ===== الملاحظات ===== */
const NT_KEY='malaz_notes_v1';
let notes=ntLoad(),ntEditId=null;
function ntLoad(){try{return JSON.parse(localStorage.getItem(NT_KEY))||[]}catch(e){return[]}}
function ntPersist(){try{localStorage.setItem(NT_KEY,JSON.stringify(notes))}catch(e){alert('تعذر الحفظ')}}
const pad=n=>String(n).padStart(2,'0');
const NT_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h10l4 4v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14 4v5h5M8 13h8M8 17h5"/></svg>';
const ntOpen=new Set();
const NT_CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function ntToggle(id){ntOpen.has(id)?ntOpen.delete(id):ntOpen.add(id);renderNotes()}
function renderNotes(){
  const q=($('ntq').value||'').trim().toLowerCase();
  const L=notes.filter(n=>!q||[n.title,n.text,n.date].join(' ').toLowerCase().includes(q));
  $('ntlist').innerHTML=L.length?L.map(n=>{const o=ntOpen.has(n.id);return `<div class="card nt-card ntc${o?' open':''}" onclick="ntToggle('${n.id}')">
    <div class="chead"><span class="fi">${NT_ICON}</span><div style="flex:1;min-width:0"><h3>${esc(n.title)||'بدون عنوان'}</h3><div class="sub">${esc(n.date)}</div></div><span class="chev">${NT_CHEV}</span></div>
    ${n.text?`<div class="details${o?'':' clamp'}">${esc(n.text)}</div>`:''}
    ${o?`<div class="acts" onclick="event.stopPropagation()"><button class="btn gray sm" onclick="ntEdit('${n.id}')"><i class="fas fa-pen"></i> تعديل</button>
    <button class="btn red sm" onclick="ntDel('${n.id}')"><i class="fas fa-trash"></i> حذف</button></div>`:''}</div>`}).join('')
    :'<div class="empty">'+(notes.length?'مفيش نتائج للبحث ده':'لا توجد ملاحظات بعد. اضغط على زر الإضافة للبدء.')+'</div>';
}
function ntFill(n){
  $('ntftitle').textContent=n?'تعديل ملاحظة':'إضافة ملاحظة';
  $('nt_title').value=n?n.title:'';$('nt_text').value=n?n.text:'';
}
function ntOpenForm(){ntEditId=null;ntFill(null);location.hash='ntf';route()}
function ntEdit(id){const n=notes.find(x=>x.id===id);if(!n)return;ntEditId=id;ntFill(n);location.hash='ntf';route()}
function ntClose(){if(location.hash==='#ntf'){history.back()}else{location.hash='nt';route()}}
function ntSave(){
  const title=$('nt_title').value.trim(),text=$('nt_text').value.trim();
  if(!title&&!text){$('nt_text').focus();return}
  if(ntEditId){const i=notes.findIndex(x=>x.id===ntEditId);notes[i]={...notes[i],title,text}}
  else{const d=new Date();notes.unshift({id:uid(),date:pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear(),title,text})}
  ntPersist();ntEditId=null;ntClose();
}
function ntDel(id){if(!confirm('تأكيد حذف الملاحظة؟\nهيتنقل للمحذوف مؤخراً وتقدر ترجعها خلال 30 يوم.'))return;const x=notes.find(n=>n.id===id);if(x)trashAdd({kind:'note',label:x.title||'ملاحظة',data:x});notes=notes.filter(n=>n.id!==id);ntPersist();renderNotes()}
/* ===== المحذوف مؤخراً (30 يوم) ===== */
const TR_KEY='malaz_trash_v1',TR_DAYS=30,DAY_MS=864e5;
const TR_KIND={broker:'بروكر',booking:'حجز',note:'ملاحظة',client:'عميل',res:'حجز عميل',worker:'عامل',advance:'سلفة'};
const TR_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
let trash=trLoad();
function trLoad(){try{return JSON.parse(localStorage.getItem(TR_KEY))||[]}catch(e){return[]}}
function trPersist(){try{localStorage.setItem(TR_KEY,JSON.stringify(trash))}catch(e){}}
function trashAdd(rec){trash.unshift({tid:uid(),deletedAt:Date.now(),...rec});trPersist()}
function trPurge(){const now=Date.now(),keep=trash.filter(t=>now-t.deletedAt<TR_DAYS*DAY_MS);if(keep.length!==trash.length){trash=keep;trPersist();if(location.hash==='#tr')renderTrash()}}
function lsJ(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function trRestore(tid){
  const t=trash.find(x=>x.tid===tid);if(!t)return;
  if(t.kind==='broker'){if(!db.clients.some(x=>x.id===t.data.id)){db.clients.unshift(t.data);save()}}
  else if(t.kind==='booking'){
    const c=db.clients.find(x=>x.id===t.brokerId);
    if(!c){alert('البروكر بتاع الحجز ده محذوف. استرجع البروكر الأول من هنا وبعدين استرجع الحجز.');return}
    if(!c.bookings.some(b=>b.id===t.data.id)){c.bookings.push(t.data);save()}
  }
  else if(t.kind==='note'){if(!notes.some(x=>x.id===t.data.id)){notes.unshift(t.data);ntPersist()}}
  else if(t.kind==='res'){if(!rsList.some(x=>x.id===t.data.id)){rsList.unshift(t.data);rsPersist()}}
  else if(t.kind==='client'){
    const L=lsJ('malaz_clients_v1',[]);
    if(!L.some(x=>x.id===t.data.id)){L.unshift(t.data);try{localStorage.setItem('malaz_clients_v1',JSON.stringify(L))}catch(e){}}
    const f=$('clFrame');if(f.dataset.ok){try{f.contentWindow.postMessage({type:'fb-reload'},'*')}catch(e){f.removeAttribute('data-ok');f.src='about:blank'}}
  }
  else if(t.kind==='worker'||t.kind==='advance'){
    const W=lsJ('malaz_workers_v1',{workers:[],att:{},adv:[]});W.workers=W.workers||[];W.att=W.att||{};W.adv=W.adv||[];
    if(t.kind==='worker'){
      const D=t.data,wid=D.worker.id;
      {const ex=W.workers.find(x=>x.id===wid);if(ex){delete ex.deleted;delete ex.deletedAt}else W.workers.push(D.worker)}
      (D.adv||[]).forEach(a=>{if(!W.adv.some(x=>x.id===a.id))W.adv.push(a)});
      for(const d in (D.att||{})){W.att[d]=W.att[d]||{};if(W.att[d][wid]==null)W.att[d][wid]=D.att[d]}
    }else{
      if(!W.workers.some(x=>x.id===t.data.adv.wid)){alert('العامل بتاع السلفة دي محذوف. استرجع العامل الأول من هنا وبعدين استرجع السلفة.');return}
      if(!W.adv.some(x=>x.id===t.data.adv.id))W.adv.push(t.data.adv);
    }
    try{localStorage.setItem('malaz_workers_v1',JSON.stringify(W))}catch(e){}
    const f=$('wkFrame');if(f.dataset.ok){try{f.contentWindow.postMessage({type:'fb-reload'},'*')}catch(e){f.removeAttribute('data-ok');f.src='about:blank'}}
  }
  trash=trash.filter(x=>x.tid!==tid);trPersist();renderTrash();gToast('تم الاسترجاع');
}
function trDelete(tid){if(!confirm('حذف نهائي؟ مش هتقدر ترجعه تاني.'))return;trash=trash.filter(x=>x.tid!==tid);trPersist();renderTrash()}
function renderTrash(){
  const q=($('trq').value||'').trim().toLowerCase(),now=Date.now();
  const L=trash.filter(t=>!q||((t.label||'')+' '+(t.brokerName||'')).toLowerCase().includes(q));
  $('trlist').innerHTML=L.length?L.map(t=>{
    const left=Math.max(0,Math.ceil((t.deletedAt+TR_DAYS*DAY_MS-now)/DAY_MS)),d=new Date(t.deletedAt);
    const sub=TR_KIND[t.kind]+(t.kind==='booking'&&t.brokerName?' — '+esc(t.brokerName):'')+' · حُذف '+pad(d.getDate())+'/'+pad(d.getMonth()+1);
    return `<div class="card nt-card"><div class="chead"><span class="fi">${TR_ICON}</span><div><h3>${esc(t.label)}</h3><div class="sub">${sub}</div></div></div>
      <span class="tag"><i class="fas fa-hourglass-half"></i> يتحذف نهائياً بعد ${left} يوم</span>
      <div class="acts"><button class="btn sm" onclick="trRestore('${t.tid}')"><i class="fas fa-rotate-left"></i> استرجاع</button><button class="btn red sm" onclick="trDelete('${t.tid}')"><i class="fas fa-ban"></i> حذف نهائي</button></div></div>`}).join('')
    :'<div class="empty">قائمة المحذوف مؤخراً فاضية.<br>أي حاجة تحذفها هتفضل هنا 30 يوم وبعدها تتحذف نهائياً.</div>';
}
trPurge();setInterval(trPurge,3600e3);

/* ===== الحجوزات (حجوزات العملاء) ===== */
const RS_KEY='malaz_reservations_v1';
const rsTodayStr=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
let rsList=rsLoad(),rsEditId=null,rsDay=rsTodayStr();
function rsSetDay(v){if(!v)return;rsDay=v;renderRes()}
function rsShift(n){const d=new Date(rsDay+'T00:00');d.setDate(d.getDate()+n);rsDay=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());renderRes()}
function rsToday(){rsDay=rsTodayStr();renderRes()}
function rsLoad(){try{return JSON.parse(localStorage.getItem(RS_KEY))||[]}catch(e){return[]}}
function rsPersist(){try{localStorage.setItem(RS_KEY,JSON.stringify(rsList))}catch(e){alert('تعذر الحفظ')}}
function rsWa(p){let d=String(p||'').replace(/[^\d+]/g,'');if(d.startsWith('+'))return d.slice(1);d=d.replace(/^00/,'');if(d.startsWith('0'))return '20'+d.slice(1);if(/^1\d{9}$/.test(d))return '20'+d;return d}
function rsSetPeriod(v){const e=$('rs_tp');e.value=v;e.textContent=v==='pm'?'م':'ص'}
function rsTogglePeriod(){rsSetPeriod($('rs_tp').value==='pm'?'am':'pm')}
function rsClampT(el,mn,mx){if(el.value==='')return;let v=parseInt(el.value,10);v=Math.min(mx,Math.max(mn,v));el.value=mx===59?pad(v):String(v)}
function rsSetTime(t){
  if(!t){$('rs_th').value='';$('rs_tm').value='';rsSetPeriod('am');return}
  const [h,m]=t.split(':').map(Number);rsSetPeriod(h<12?'am':'pm');$('rs_th').value=(h%12)||12;$('rs_tm').value=pad(m||0);
}
function rsGetTime(){
  let h=parseInt($('rs_th').value,10);if(isNaN(h))return '';
  h=Math.min(12,Math.max(1,h));let m=parseInt($('rs_tm').value,10);if(isNaN(m))m=0;m=Math.min(59,Math.max(0,m));
  const pm=$('rs_tp').value==='pm';h=pm?(h===12?12:h+12):(h===12?0:h);return pad(h)+':'+pad(m);
}
function rsTime(t){if(!t)return '—';const [h,m]=t.split(':').map(Number);return ((h%12)||12)+':'+pad(m)+' '+(h<12?'ص':'م')}
function rsAll(){
  const out=rsList.map(r=>({...r,src:'r'}));
  db.clients.forEach(c=>c.bookings.forEach(b=>out.push({src:'b',id:b.id,brokerId:c.id,name:c.name,phone:'',date:b.date||'',time:b.time||'',area:b.place||'',chalet:b.unit||'',price:b.price,paid:b.paid,type:b.type||'',cleaner:b.cleaner||''})));
  return out;
}
function rsPhoneRow(ph){
  return `<div class="rsph">${ph?`<span class="phone">${esc(ph)}</span>
      <a class="btn call sm" href="tel:${esc(ph)}"><i class="fas fa-phone"></i> اتصال</a>
      <a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/${rsWa(ph)}"><i class="fab fa-whatsapp"></i> واتساب</a>`:'<span class="sub">بدون رقم</span>'}</div>`;
}
function renderRes(){
  const q=($('rsq').value||'').trim().toLowerCase();
  $('rs_day').value=rsDay.split('-').reverse().join('/');
  $('rstodaybtn').classList.toggle('hide',rsDay!==rsTodayStr());
  const dd=new Date(rsDay+'T00:00');
  $('rsdow').textContent=wd[dd.getDay()]+' · '+pad(dd.getDate())+'/'+pad(dd.getMonth()+1)+'/'+dd.getFullYear();
  $('rshead').textContent=q?'نتائج البحث (كل الأيام)':(rsDay===rsTodayStr()?'حجوزات اليوم':'حجوزات يوم '+pad(dd.getDate())+'/'+pad(dd.getMonth()+1)+'/'+dd.getFullYear());
  const L=rsAll().filter(r=>q?[r.name,r.phone,r.area,r.chalet,r.date,r.type,r.cleaner].join(' ').toLowerCase().includes(q):r.date===rsDay)
    .sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'99:99').localeCompare(b.time||'99:99'));
  let t=0,pd=0;L.forEach(r=>{t+=+r.price||0;if(r.paid)pd+=+r.price||0});
  $('rsstats').innerHTML=`<div class="stat"><div>عدد الحجوزات</div><b>${L.length}</b></div>
    <div class="stat"><div>الإجمالي</div><b>${fmt(t)}</b></div>
    <div class="stat"><div>المدفوع</div><b style="color:var(--green)">${fmt(pd)}</b></div>
    <div class="stat"><div>المتبقي</div><b style="color:var(--red)">${fmt(t-pd)}</b></div>`;
  const cardR=r=>`<div class="bk">
    <div class="hd"><b style="font-size:1.05rem">${esc(r.name)}</b><button class="chip ${r.paid?'g':'r'}" onclick="rsToggle('${r.id}')">${r.paid?'مدفوع':'غير مدفوع'}</button></div>
    ${rsPhoneRow(r.phone)}
    <div class="gr">
      ${q?`<div><small>التاريخ</small><b>${fd2(r.date)}</b></div>`:''}
      <div><small>الساعة</small><b>${rsTime(r.time)}</b></div>
      <div><small>القرية / المنطقة</small><b>${esc(r.area)||'—'}</b></div>
      <div><small>رقم الوحدة</small><b>${esc(r.chalet)||'—'}</b></div>
      <div><small>تفاصيل الوحدة</small><b>${esc(r.details)||'—'}</b></div>
      <div><small>الحساب</small><b class="pr">${fmt(r.price)} ج</b></div>
      ${r.notes?`<div style="grid-column:1/-1"><small>ملاحظات</small><b style="font-weight:500;white-space:pre-wrap">${esc(r.notes)}</b></div>`:''}
    </div>
    <div class="ft"><button class="btn sm" onclick="rsSend('${r.id}',this)"><i class="fas fa-paper-plane"></i> إرسال الحجز</button><button class="btn gray sm" onclick="rsEdit('${r.id}')"><i class="fas fa-pen"></i> تعديل</button><button class="btn red sm" onclick="rsDel('${r.id}')"><i class="fas fa-trash"></i> حذف</button></div></div>`;
  const cardB=r=>`<div class="bk">
    <div class="hd"><span style="display:flex;align-items:center;gap:8px"><b style="font-size:1.05rem">${esc(r.name)}</b><span class="tag">بروكر</span></span><button class="chip ${r.paid?'g':'r'}" onclick="rsBToggle('${r.brokerId}','${r.id}')">${r.paid?'مدفوع':'غير مدفوع'}</button></div>
    <div class="gr">
      ${q?`<div><small>يوم التنظيف</small><b>${fd2(r.date)}</b></div>`:''}
      <div><small>الساعة</small><b>${rsTime(r.time)}</b></div>
      <div><small>المكان</small><b>${esc(r.area)||'—'}</b></div>
      <div><small>رقم الوحدة</small><b>${esc(r.chalet)||'—'}</b></div>
      <div><small>تفاصيل الوحدة</small><b>${esc(r.type)||'—'}</b></div>
      <div><small>القائم بالتنظيف</small><b>${esc(r.cleaner)||'—'}</b></div>
      <div><small>الحساب</small><b class="pr">${fmt(r.price)} ج</b></div>
    </div>
    <div class="ft"><button class="btn sm" onclick="rsBSend('${r.brokerId}','${r.id}',this)"><i class="fas fa-paper-plane"></i> إرسال الحجز</button><button class="btn gray sm" onclick="rsBEdit('${r.brokerId}','${r.id}')"><i class="fas fa-pen"></i> تعديل</button><button class="btn red sm" onclick="rsBDel('${r.brokerId}','${r.id}')"><i class="fas fa-trash"></i> حذف</button></div></div>`;
  $('rslist').innerHTML=L.length?L.map(r=>r.src==='b'?cardB(r):cardR(r)).join('')
    :'<div class="empty">'+(q?'مفيش نتائج للبحث ده':'لا توجد حجوزات في هذا اليوم. اضغط على زر الإضافة للبدء.')+'</div>';
}
/* حجوزات البروكرات داخل صفحة الحجوزات: نفس البيانات (مصدر واحد) فأي تعديل أو حذف بينعكس في المكانين */

/* تقويم اختيار اليوم: دائرة خضراء = مفيش حجز، حمراء = محجوز */
const AR_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const AR_WD=['سبت','أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة'];
let rsCalY=0,rsCalM=0;
function rsCalOpen(){const d=new Date(rsDay+'T00:00');rsCalY=d.getFullYear();rsCalM=d.getMonth();rsCalDraw();$('calov').classList.add('on');$('calbox').classList.add('on')}
function rsCalClose(){$('calov').classList.remove('on');$('calbox').classList.remove('on')}
function rsCalNav(n){rsCalM+=n;if(rsCalM<0){rsCalM=11;rsCalY--}if(rsCalM>11){rsCalM=0;rsCalY++}rsCalDraw()}
function rsCalPick(iso){rsSetDay(iso);rsCalClose()}
function rsCalToday(){rsSetDay(rsTodayStr());rsCalClose()}
function rsCalDraw(){
  const booked=new Set(rsAll().map(r=>r.date).filter(Boolean)),td=rsTodayStr();
  $('caltitle').textContent=AR_MONTHS[rsCalM]+' '+rsCalY;
  $('calw').innerHTML=AR_WD.map(w=>`<span>${w}</span>`).join('');
  const off=(new Date(rsCalY,rsCalM,1).getDay()+1)%7,n=new Date(rsCalY,rsCalM+1,0).getDate();
  let h='';for(let i=0;i<off;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const iso=rsCalY+'-'+pad(rsCalM+1)+'-'+pad(d);
    h+=`<button class="cday ${booked.has(iso)?'r':'g'}${iso===rsDay?' sel':''}${iso===td?' tod':''}" onclick="rsCalPick('${iso}')"><span>${d}</span></button>`}
  $('calg').innerHTML=h;
}
/* كشف حساب بكل الحجوزات */
function rsStatement(){
  const all=rsAll().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'99:99').localeCompare(b.time||'99:99'));
  let T=0,P=0;all.forEach(r=>{T+=+r.price||0;if(r.paid)P+=+r.price||0});
  const gm={};all.forEach(r=>{const k=r.date?r.date.slice(0,7):'0000';(gm[k]=gm[k]||[]).push(r)});
  const keys=Object.keys(gm).filter(k=>k!=='0000').sort().reverse();if(gm['0000'])keys.push('0000');
  const sections=keys.map(k=>{
    const L=gm[k];let t=0,pd=0;L.forEach(r=>{t+=+r.price||0;if(r.paid)pd+=+r.price||0});
    const title=k==='0000'?'بدون تاريخ':AR_MONTHS[+k.slice(5,7)-1]+' '+k.slice(0,4);
    return `<div class="mh"><span>${title} <small>· ${L.length} ${L.length===1?'حجز':'حجوزات'} · مدفوع ${fmt(pd)} · متبقي ${fmt(t-pd)}</small></span><b>${fmt(t)} ج</b></div>
  <table class="bt"><thead><tr><th>#</th><th>العميل / البروكر</th><th>التاريخ</th><th>المنطقة</th><th>رقم الوحدة</th><th>تفاصيل الوحدة</th><th>الحساب</th><th>الحالة</th></tr></thead><tbody>
  ${L.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}${r.src==='b'?'<br><small>(بروكر)</small>':''}</td><td>${fd2(r.date)}${r.time?'<br>'+rsTime(r.time):''}</td><td>${esc(r.area)||'—'}</td><td>${esc(r.chalet)||'—'}</td><td>${esc(r.src==='b'?r.type:r.details)||'—'}</td><td>${fmt(r.price)}</td><td class="${r.paid?'g':'rd'}">${r.paid?'مدفوع':'غير مدفوع'}</td></tr>`).join('')}
  </tbody></table>`}).join('');
  const body=pdfHead('كشف حساب الحجوزات','عدد الحجوزات: '+all.length)+
  `<div class="sec">جميع الحجوزات حسب الشهر:</div>`+(sections||'<table class="bt"><tbody><tr><td>لا توجد حجوزات</td></tr></tbody></table>')+pdfSum(T,P);
  pdfOpen(pdfDoc('كشف حساب الحجوزات - Malaz Cleaning',body));
}
function rsBFind(bid,id){const c=db.clients.find(x=>x.id===bid);return c?{c,b:c.bookings.find(x=>x.id===id)}:{}}
function rsBToggle(bid,id){const f=rsBFind(bid,id);if(!f.b)return;f.b.paid=!f.b.paid;save();renderRes()}
function rsBEdit(bid,id){if(!rsBFind(bid,id).b)return;cur=bid;editB(id)}
function rsBDel(bid,id){if(!rsBFind(bid,id).b)return;cur=bid;delB(id);cur=null;renderRes()}
function rsBPdf(bid,id){const x=rsBBody(bid,id);if(x)pdfOpen(pdfDoc(esc(x.name)+' - حجز',x.body))}
function rsBBody(bid,id){
  const f=rsBFind(bid,id);if(!f.b)return null;const c=f.c,b=f.b;
  const kv=(k,v)=>`<tr><td>${k}</td><td>${v}</td></tr>`,price=+b.price||0,paid=b.paid?price:0;
  const body=pdfHead('تفاصيل الحجز',b.unit?'الوحدة: <span dir="ltr">'+esc(b.unit)+'</span>':'')+
  `<div class="sec">بيانات البروكر وتفاصيل الحجز:</div>
  <table class="kv"><thead><tr><th>البيانات</th><th>التفاصيل</th></tr></thead><tbody>
  ${kv('اسم البروكر',esc(c.name))}
  ${kv('يوم التنظيف',fd2(b.date))}
  ${kv('الساعة',rsTime(b.time))}
  ${kv('تفاصيل الوحدة',esc(b.type)||'—')}
  ${kv('المكان',esc(b.place)||'—')}
  ${kv('رقم الوحدة',esc(b.unit)||'—')}
  ${kv('القائم بالتنظيف',esc(b.cleaner)||'—')}
  </tbody></table>
  <div class="sec">التفاصيل المالية والحسابات:</div>
  <table class="kv"><thead><tr><th>بند الحساب</th><th>القيمة</th></tr></thead><tbody>
  ${kv('حساب الحجز',fmt(price)+' ج')}
  ${kv('حالة الدفع','<span class="'+(b.paid?'g':'rd')+'">'+(b.paid?'مدفوع':'غير مدفوع')+'</span>')}
  </tbody></table>`+pdfSum(price,paid);
  return {name:c.name,phone:'',body,model:rsBModel(c,b)};
}

function rsPdf(id){const x=rsBody(id);if(x)pdfOpen(pdfDoc(esc(x.name)+' - حجز',x.body))}
function rsBody(id){
  const r=rsList.find(x=>x.id===id);if(!r)return null;
  const kv=(k,v)=>`<tr><td>${k}</td><td>${v}</td></tr>`,price=+r.price||0,paid=r.paid?price:0;
  const body=pdfHead('تفاصيل الحجز',r.chalet?'الوحدة: <span dir="ltr">'+esc(r.chalet)+'</span>':'')+
  `<div class="sec">بيانات العميل وتفاصيل الحجز:</div>
  <table class="kv"><thead><tr><th>البيانات</th><th>التفاصيل</th></tr></thead><tbody>
  ${kv('اسم العميل',esc(r.name))}
  ${kv('رقم التليفون',r.phone?'<span dir="ltr">'+esc(r.phone)+'</span>':'—')}
  ${kv('تاريخ الحجز',fd2(r.date))}
  ${kv('الساعة',rsTime(r.time))}
  ${kv('القرية / المنطقة',esc(r.area)||'—')}
  ${kv('رقم الوحدة',esc(r.chalet)||'—')}
  ${kv('تفاصيل الوحدة',esc(r.details)||'—')}
  ${kv('ملاحظات',esc(r.notes)||'—')}
  </tbody></table>
  <div class="sec">التفاصيل المالية والحسابات:</div>
  <table class="kv"><thead><tr><th>بند الحساب</th><th>القيمة</th></tr></thead><tbody>
  ${kv('حساب الحجز',fmt(price)+' ج')}
  ${kv('حالة الدفع','<span class="'+(r.paid?'g':'rd')+'">'+(r.paid?'مدفوع':'غير مدفوع')+'</span>')}
  </tbody></table>`+pdfSum(price,paid);
  return {name:r.name,phone:r.phone||'',body,model:rsModel(r)};
}
/* ===== إرسال الحجز كملف PDF للعميل ===== */
function rsLoadScript(src){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(new Error('load '+src));document.head.appendChild(e)})}
async function rsPdfLibs(){
  if(!window.html2canvas)await rsLoadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if(!(window.jspdf&&window.jspdf.jsPDF))await rsLoadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
}
setTimeout(()=>{rsPdfLibs().catch(()=>{})},3000);
async function rsMakePdf(name,body){
  await rsPdfLibs();
  const html=pdfDoc(esc(name)+' - حجز',body).replace(/<script>[\s\S]*?<\/script>/,'').replace('</head>','<style>body{padding:34px 36px;background:#fff}</style></head>');
  const fr=document.createElement('iframe');
  fr.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;background:#fff';
  document.body.appendChild(fr);
  try{
    await new Promise(ok=>{fr.onload=ok;fr.srcdoc=html});
    const d=fr.contentDocument;
    try{await Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,3000))])}catch(e){}
    await Promise.all([...d.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
    const h=Math.max(d.documentElement.scrollHeight,1123);
    fr.style.height=h+'px';
    const cv=await html2canvas(d.body,{scale:3,backgroundColor:'#fff',useCORS:true,windowWidth:794,windowHeight:h});
    const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:'pt',format:'a4',orientation:'portrait'});
    const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
    const pagePx=Math.floor(cv.width*ph/pw);
    for(let y=0,i=0;y<cv.height;y+=pagePx,i++){
      const sl=document.createElement('canvas');sl.width=cv.width;sl.height=Math.min(pagePx,cv.height-y);
      const cx=sl.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,sl.width,sl.height);cx.drawImage(cv,0,y,cv.width,sl.height,0,0,cv.width,sl.height);
      if(i)pdf.addPage();
      pdf.addImage(sl.toDataURL('image/jpeg',.95),'JPEG',0,0,pw,sl.height*pw/cv.width);
    }
    return pdf.output('blob');
  }finally{fr.remove()}
}
function rsDownload(blob,fname){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
/* true = PDF بالجودة الأصلية (كلام حقيقي) عن طريق حفظ PDF من المتصفح؛ false = ملف يتبعت مباشرة بس بيطلع صورة */
const RS_NATIVE=false;
async function rsSendDoc(x,btn){
  if(!x)return;
  if(RS_NATIVE){pdfOpen(pdfDoc(esc(x.label?x.label+' - '+x.name:'تأكيد حجز اوردر housekeeping'),x.body));return}
  if(btn.dataset.busy)return;
  const old=btn.innerHTML,text=x.text||'تفاصيل الحجز - Malaz Cleaning';
  const fname=x.label?x.label+' - '+String(x.name||'').replace(/[\\\/:*?"<>|]+/g,' ').trim()+'.pdf':'تأكيد حجز اوردر housekeeping.pdf';
  const orig=btn.onclick;
  const reset=()=>{btn.innerHTML=old;btn.disabled=false;delete btn.dataset.busy;btn.onclick=orig};
  const fallback=blob=>{
    rsDownload(blob,fname);
    if(x.phone){gToast('اتحمل الملف — ابعته للعميل في الواتساب');window.open('https://wa.me/'+rsWa(x.phone)+'?text='+encodeURIComponent(text),'_blank')}
    else gToast('اتحمل ملف الـ PDF — ابعته '+(x.who||'للعميل'));
  };
  btn.dataset.busy='1';btn.disabled=true;btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> جاري التجهيز…';
  let blob;
  try{blob=await rsTextPdf(x.model)}
  catch(e){console.warn('text pdf failed',e);
    try{blob=await rsMakePdf(x.name,x.body)}
    catch(e2){reset();gToast('تعذّر تجهيز الملف — هنفتحه للطباعة/حفظ PDF');pdfOpen(pdfDoc(esc(x.name)+' - حجز',x.body));return}}
  const file=new File([blob],fname,{type:'application/pdf'});
  if(!(navigator.canShare&&navigator.canShare({files:[file]}))){reset();fallback(blob);return}
  try{await navigator.share({files:[file],title:fname,text});reset();return}
  catch(e){
    if(e&&e.name==='AbortError'){reset();return}
    /* المتصفح محتاج ضغطة جديدة عشان يفتح قايمة المشاركة */
    btn.disabled=false;delete btn.dataset.busy;btn.innerHTML='<i class="fas fa-share-nodes"></i> اضغط للإرسال';
    btn.onclick=async ev=>{ev.stopPropagation();
      try{await navigator.share({files:[file],title:fname,text})}
      catch(e2){if(!e2||e2.name!=='AbortError')fallback(blob)}
      reset();
    };
  }
}
function rsSend(id,btn){rsSendDoc(rsBody(id),btn)}
function rsBSend(bid,id,btn){rsSendDoc(rsBBody(bid,id),btn)}
function brSend(btn){rsSendDoc(brBody(),btn)}

/* ===== نماذج بيانات الـ PDF (نص حقيقي) ===== */
function rsModel(r){
  const price=+r.price||0,paid=r.paid?price:0;
  return {title:'تفاصيل الحجز',chip:r.chalet?'الوحدة: '+r.chalet:'',blocks:[
    {t:'sec',x:'بيانات العميل وتفاصيل الحجز:'},
    {t:'kv',head:['البيانات','التفاصيل'],rows:[['اسم العميل',r.name],['رقم التليفون',r.phone||'—'],['تاريخ الحجز',fd2(r.date)],['الساعة',rsTime(r.time)],['القرية / المنطقة',r.area||'—'],['رقم الوحدة',r.chalet||'—'],['تفاصيل الوحدة',r.details||'—'],['ملاحظات',r.notes||'—']]},
    {t:'sec',x:'التفاصيل المالية والحسابات:'},
    {t:'kv',head:['بند الحساب','القيمة'],rows:[['حساب الحجز',fmt(price)+' ج'],['حالة الدفع',[r.paid?'مدفوع':'غير مدفوع',r.paid?'g':'rd']]]},
    {t:'sum',rows:[['إجمالي الحساب:',fmt(price)+' ج'],['المبلغ المدفوع:',fmt(paid)+' ج','g']]},
    {t:'due',label:'باقي المبلغ المستحق:',val:fmt(price-paid)+' ج'}]};
}
function rsBModel(c,b){
  const price=+b.price||0,paid=b.paid?price:0;
  return {title:'تفاصيل الحجز',chip:b.unit?'الوحدة: '+b.unit:'',blocks:[
    {t:'sec',x:'بيانات البروكر وتفاصيل الحجز:'},
    {t:'kv',head:['البيانات','التفاصيل'],rows:[['اسم البروكر',c.name],['يوم التنظيف',fd2(b.date)],['الساعة',rsTime(b.time)],['تفاصيل الوحدة',b.type||'—'],['المكان',b.place||'—'],['رقم الوحدة',b.unit||'—'],['القائم بالتنظيف',b.cleaner||'—']]},
    {t:'sec',x:'التفاصيل المالية والحسابات:'},
    {t:'kv',head:['بند الحساب','القيمة'],rows:[['حساب الحجز',fmt(price)+' ج'],['حالة الدفع',[b.paid?'مدفوع':'غير مدفوع',b.paid?'g':'rd']]]},
    {t:'sum',rows:[['إجمالي الحساب:',fmt(price)+' ج'],['المبلغ المدفوع:',fmt(paid)+' ج','g']]},
    {t:'due',label:'باقي المبلغ المستحق:',val:fmt(price-paid)+' ج'}]};
}
function brModel(c,rows,due){
  return {title:'كشف حجوزات الهاوس كيب',chip:'البروكر: '+c.name,blocks:[
    {t:'sec',x:'بيانات البروكر:'},
    {t:'kv',head:['البيانات','التفاصيل'],rows:[['اسم البروكر',c.name],['عدد الحجوزات غير المدفوعة',String(rows.length)]]},
    {t:'sec',x:'تفاصيل الحجوزات غير المدفوعة:'},
    {t:'bt',head:['#','تفاصيل الوحدة','المكان','الوحدة','يوم التنظيف','القائم بالتنظيف','الحساب','الحالة'],w:[.05,.17,.14,.1,.2,.14,.1,.1],
      rows:rows.length?rows.map((b,i)=>[String(i+1),b.type||'',b.place||'',b.unit||'',fd2(b.date)+(b.time?'\n'+rsTime(b.time):''),b.cleaner||'—',fmt(b.price),[b.paid?'مدفوع':'غير مدفوع',b.paid?'g':'rd']]):[['','','','لا توجد حجوزات غير مدفوعة','','','','']]},
    {t:'sum',rows:[['عدد الحجوزات غير المدفوعة:',String(rows.length)],['إجمالي الحجوزات غير المدفوعة:',fmt(due)+' ج']]},
    {t:'due',label:'باقي المبلغ المستحق:',val:fmt(due)+' ج'}]};
}

/* ===== محرك PDF: توصيل الحروف العربي من جدول GSUB للخط + كتابة PDF بخط مدمج (كلام حقيقي) ===== */
const PW=(function(){
const bytes=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u};
const hx4=n=>('0000'+n.toString(16)).slice(-4).toUpperCase();
const f2=n=>{n=Math.round(n*100)/100;return String(n===0?0:n)};
const isMark=c=>(c>=0x064B&&c<=0x065F)||c===0x0670||(c>=0x06D6&&c<=0x06ED)||c===0x200C||c===0x200D||c===0x200E||c===0x200F||(c>=0x202A&&c<=0x202E)||c===0xFEFF;
const isArLetter=c=>(c>=0x0621&&c<=0x064A)||c===0x0640||(c>=0x066E&&c<=0x06D3)||(c>=0x06FA&&c<=0x06FF)||(c>=0x0750&&c<=0x077F);
const RJOIN=new Set([0x0622,0x0623,0x0624,0x0625,0x0627,0x0629,0x062F,0x0630,0x0631,0x0632,0x0648,0x0671,0x0672,0x0673,0x0675,0x0676,0x0677,0x0688,0x0689,0x068A,0x068B,0x068C,0x068D,0x068E,0x068F,0x0690,0x0691,0x0692,0x0693,0x0694,0x0695,0x0696,0x0697,0x0698,0x0699,0x06C0,0x06C3,0x06C4,0x06C5,0x06C6,0x06C7,0x06C8,0x06C9,0x06CA,0x06CB,0x06CD,0x06D2,0x06D3]);
const jt=c=>c===0x0621||c===0x0674?'U':RJOIN.has(c)?'R':isArLetter(c)?'D':'U';
const clsOf=c=>isArLetter(c)||c===0x060C||c===0x061B||c===0x061F?'R':(c>=0x30&&c<=0x39)||(c>=0x660&&c<=0x669)||(c>=0x6F0&&c<=0x6F9)||(c>=0x41&&c<=0x5A)||(c>=0x61&&c<=0x7A)||(c>=0xC0&&c<=0x24F)?'L':'N';
const MIR={0x28:0x29,0x29:0x28,0x5B:0x5D,0x5D:0x5B,0x7B:0x7D,0x7D:0x7B,0x3C:0x3E,0x3E:0x3C,0xAB:0xBB,0xBB:0xAB};
const ALT={0x2014:0x2D,0x2013:0x2D,0x2022:0xB7,0x200F:0x20};

class Font{
  constructor(buf){
    this.buf=buf;const d=this.d=new DataView(buf);this.t={};
    const n=d.getUint16(4);
    for(let i=0;i<n;i++){const o=12+i*16;this.t[String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3))]={o:d.getUint32(o+8),l:d.getUint32(o+12)}}
    if(!this.t.glyf)throw new Error('not a TrueType font');
    const hd=this.t.head.o,hh=this.t.hhea.o;
    this.upm=d.getUint16(hd+18);this.bbox=[d.getInt16(hd+36),d.getInt16(hd+38),d.getInt16(hd+40),d.getInt16(hd+42)];
    this.asc=d.getInt16(hh+4);this.desc=d.getInt16(hh+6);this.nh=d.getUint16(hh+34);this.hm=this.t.hmtx.o;
    this.cc=new Map();this._cmap();this._gsub();this.cov=new Map();
  }
  _cmap(){
    const d=this.d,off=this.t.cmap.o,cn=d.getUint16(off+2);let sub=0,fm=0;
    for(let i=0;i<cn;i++){const o=off+4+i*8,pid=d.getUint16(o),eid=d.getUint16(o+2),so=off+d.getUint32(o+4),f=d.getUint16(so);
      if((pid===3&&eid===10&&f===12)||(pid===0&&f===12)){sub=so;fm=12}
      else if(fm!==12&&((pid===3&&eid===1&&f===4)||(pid===0&&f===4))){sub=so;fm=4}}
    if(!sub)throw new Error('no usable cmap');
    this.sub=sub;this.fm=fm;
  }
  gid(cp){
    if(this.cc.has(cp))return this.cc.get(cp);
    const d=this.d,sub=this.sub;let g=0;
    if(this.fm===12){const ng=d.getUint32(sub+12);for(let i=0;i<ng;i++){const o=sub+16+i*12,s=d.getUint32(o),e=d.getUint32(o+4);if(cp>=s&&cp<=e){g=d.getUint32(o+8)+cp-s;break}}}
    else{const sc=d.getUint16(sub+6)/2,eo=sub+14,so=eo+sc*2+2,dO=so+sc*2,rO=dO+sc*2;
      for(let i=0;i<sc;i++){if(cp<=d.getUint16(eo+i*2)){const st=d.getUint16(so+i*2);if(cp<st)break;const ro=d.getUint16(rO+i*2);
        if(!ro)g=(cp+d.getInt16(dO+i*2))&0xFFFF;else{g=d.getUint16(rO+i*2+ro+(cp-st)*2);if(g)g=(g+d.getInt16(dO+i*2))&0xFFFF}break}}}
    this.cc.set(cp,g);return g;
  }
  adv(g){const d=this.d;return d.getUint16(this.hm+4*(g<this.nh?g:this.nh-1))}
  _gsub(){
    this.feat={};const G=this.t.GSUB;if(!G)return;
    const d=this.d,b=G.o,sl=b+d.getUint16(b+4),fl=b+d.getUint16(b+6);this.ll=b+d.getUint16(b+8);
    const sc=d.getUint16(sl);let pick=0,dflt=0;
    for(let i=0;i<sc;i++){const tag=String.fromCharCode(d.getUint8(sl+2+i*6),d.getUint8(sl+3+i*6),d.getUint8(sl+4+i*6),d.getUint8(sl+5+i*6)),off=sl+d.getUint16(sl+6+i*6);
      if(tag==='arab')pick=off;else if(tag==='DFLT'||tag==='latn')dflt=dflt||off}
    const st=pick||dflt;if(!st)return;
    let ls=d.getUint16(st);let lso=0;
    if(ls)lso=st+ls;else if(d.getUint16(st+2))lso=st+d.getUint16(st+6);
    if(!lso)return;
    const fc=d.getUint16(lso+4),idx=[];for(let i=0;i<fc;i++)idx.push(d.getUint16(lso+6+i*2));
    const req=d.getUint16(lso+2);if(req!==0xFFFF)idx.unshift(req);
    idx.forEach(fi=>{const tag=String.fromCharCode(d.getUint8(fl+2+fi*6),d.getUint8(fl+3+fi*6),d.getUint8(fl+4+fi*6),d.getUint8(fl+5+fi*6)),fo=fl+d.getUint16(fl+6+fi*6),lc=d.getUint16(fo+2);
      const a=this.feat[tag]||(this.feat[tag]=[]);for(let k=0;k<lc;k++){const li=d.getUint16(fo+4+k*2);if(!a.includes(li))a.push(li)}});
    Object.keys(this.feat).forEach(k=>this.feat[k].sort((x,y)=>x-y));
  }
  _lk(i){ // -> [{type,off}]
    const d=this.d,lo=this.ll+d.getUint16(this.ll+2+i*2),type=d.getUint16(lo),n=d.getUint16(lo+4),out=[];
    for(let k=0;k<n;k++){let so=lo+d.getUint16(lo+6+k*2),t=type;if(t===7){t=d.getUint16(so+2);so=so+d.getUint32(so+4)}out.push({t,so})}
    return out;
  }
  _cov(off){
    if(this.cov.has(off))return this.cov.get(off);
    const d=this.d,m=new Map(),f=d.getUint16(off),n=d.getUint16(off+2);
    if(f===1)for(let i=0;i<n;i++)m.set(d.getUint16(off+4+i*2),i);
    else for(let i=0;i<n;i++){const o=off+4+i*6,s=d.getUint16(o),e=d.getUint16(o+2),si=d.getUint16(o+4);for(let g=s;g<=e;g++)m.set(g,si+g-s)}
    this.cov.set(off,m);return m;
  }
  _single(li,g){
    const d=this.d;
    for(const {t,so} of this._lk(li)){if(t!==1)continue;
      const ix=this._cov(so+d.getUint16(so+2)).get(g);if(ix===undefined)continue;
      return d.getUint16(so)===1?(g+d.getInt16(so+4))&0xFFFF:d.getUint16(so+6+ix*2);}
    return g;
  }
  _lig(li,out){
    const d=this.d,subs=this._lk(li).filter(s=>s.t===4);if(!subs.length)return;
    for(let i=0;i<out.length;i++){
      done:for(const {so} of subs){
        const ix=this._cov(so+d.getUint16(so+2)).get(out[i].g);if(ix===undefined)continue;
        const set=so+d.getUint16(so+6+ix*2),lc=d.getUint16(set);
        for(let k=0;k<lc;k++){const lo=set+d.getUint16(set+2+k*2),lg=d.getUint16(lo),cc=d.getUint16(lo+2);
          if(i+cc>out.length)continue;let ok=true;
          for(let c=1;c<cc;c++)if(out[i+c].g!==d.getUint16(lo+4+(c-1)*2)){ok=false;break}
          if(ok){const u=out.slice(i,i+cc).map(x=>x.u).join('');out.splice(i,cc,{g:lg,u});break done}}
      }
    }
  }
  _form(tag,g){let r=g;(this.feat[tag]||[]).forEach(li=>{r=this._single(li,r)});return r}
  _shapeAr(cps){
    const n=cps.length,ty=cps.map(jt),out=[];
    for(let i=0;i<n;i++){
      const c=cps[i],t=ty[i];let g=this.gid(c);
      if(!g&&ALT[c])g=this.gid(ALT[c]);
      if(t==='D'||t==='R'){
        const prev=i>0&&ty[i-1]==='D',next=t==='D'&&i<n-1&&(ty[i+1]==='D'||ty[i+1]==='R');
        const form=t==='D'?(prev&&next?'medi':prev?'fina':next?'init':'isol'):(prev?'fina':'isol');
        if(!g)throw new Error('glyph missing U+'+c.toString(16));
        g=this._form(form,g);
      }
      if(g)out.push({g,u:String.fromCodePoint(c)});
    }
    (this.feat.rlig||[]).forEach(li=>this._lig(li,out));
    (this.feat.liga||[]).forEach(li=>this._lig(li,out));
    return out;
  }
  /* سطر نص (ترتيب منطقي) -> جلايفات بالترتيب البصري */
  layout(str){
    const cps=[];for(const ch of String(str)){const c=ch.codePointAt(0);if(!isMark(c))cps.push(c)}
    const cl=cps.map(clsOf),hasR=cl.includes('R'),n=cps.length,dir=cl.map(c=>c==='N'?null:c);
    /* أقواس فيها عربي (زي «(18 يوم)») الاتنين بياخدوا اتجاه عربي عشان يتقفلوا صح */
    {const stk=[];for(let i=0;i<n;i++){const c=cps[i];if(c===0x28||c===0x5B||c===0x7B)stk.push(i);else if(c===0x29||c===0x5D||c===0x7D){const o=stk.pop();if(o!==undefined&&cl.slice(o+1,i).includes('R')){dir[o]='R';dir[i]='R'}}}}
    if(hasR){for(let i=0;i<n;){if(dir[i]){i++;continue}let j=i;while(j<n&&!dir[j])j++;
      const l=i>0?dir[i-1]:null,r=j<n?dir[j]:null,v=l&&r&&l===r?l:'R';for(let k=i;k<j;k++)dir[k]=v;i=j}}
    else dir.fill('L');
    const runs=[];for(let i=0;i<n;){let j=i;while(j<n&&dir[j]===dir[i])j++;runs.push({d:dir[i],c:cps.slice(i,j)});i=j}
    if(hasR)runs.reverse();
    const glyphs=[];
    runs.forEach(r=>{
      if(r.d==='R'){
        const cc=r.c.map(c=>MIR[c]||c);
        this._shapeAr(cc).reverse().forEach(x=>glyphs.push(x));
      }else r.c.forEach(c=>{let g=this.gid(c);if(!g&&ALT[c])g=this.gid(ALT[c]);if(g)glyphs.push({g,u:String.fromCodePoint(c)})});
    });
    let units=0;glyphs.forEach(x=>{x.a=this.adv(x.g);units+=x.a});
    return {glyphs,units};
  }
}

async function deflate(u8){
  if(typeof CompressionStream==='undefined')return null;
  try{const cs=new CompressionStream('deflate'),w=cs.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())}catch(e){return null}
}

class Doc{
  constructor(fonts,W,H){this.F=fonts;this.keys=Object.keys(fonts);this.W=W;this.H=H;this.pages=[];this.imgs=[];this.pats=[];this.used={};this.keys.forEach(k=>this.used[k]=new Map());this.addPage();this._lw=1;this._d=null}
  addPage(){this.pages.push([]);this.p=this.pages[this.pages.length-1]}
  setPage(i){this.p=this.pages[i-1]}
  get n(){return this.pages.length}
  rgb(h){return [1,3,5].map(i=>f2(parseInt(h.slice(i,i+2),16)/255)).join(' ')}
  fill(h){this._f=this.rgb(h)} strk(h){this._s=this.rgb(h)} lw(w){this._lw=w} dash(a){this._d=a}
  _paint(path,m){
    const f=m.includes('F'),s=m.includes('S');
    let o='q ';if(f)o+=this._f+' rg ';if(s)o+=this._s+' RG '+f2(this._lw)+' w ';
    if(this._d&&s)o+='['+this._d.join(' ')+'] 0 d ';
    o+=path+' '+(f&&s?'B':f?'f':'S')+' Q';this.p.push(o);
  }
  rect(x,y,w,h,m){this._paint(`${f2(x)} ${f2(this.H-y-h)} ${f2(w)} ${f2(h)} re`,m||'F')}
  rrect(x,y,w,h,r,m){
    const H=this.H,k=r*0.5523,X=x,Y=H-y-h,w2=x+w,h2=Y+h;
    const p=`${f2(X+r)} ${f2(Y)} m ${f2(w2-r)} ${f2(Y)} l ${f2(w2-r+k)} ${f2(Y)} ${f2(w2)} ${f2(Y+r-k)} ${f2(w2)} ${f2(Y+r)} c ${f2(w2)} ${f2(h2-r)} l ${f2(w2)} ${f2(h2-r+k)} ${f2(w2-r+k)} ${f2(h2)} ${f2(w2-r)} ${f2(h2)} c ${f2(X+r)} ${f2(h2)} l ${f2(X+r-k)} ${f2(h2)} ${f2(X)} ${f2(h2-r+k)} ${f2(X)} ${f2(h2-r)} c ${f2(X)} ${f2(Y+r)} l ${f2(X)} ${f2(Y+r-k)} ${f2(X+r-k)} ${f2(Y)} ${f2(X+r)} ${f2(Y)} c h`;
    this._paint(p,m||'F');
  }
  line(x1,y1,x2,y2){this._paint(`${f2(x1)} ${f2(this.H-y1)} m ${f2(x2)} ${f2(this.H-y2)} l`,'S')}
  width(str,fk,size,cs){const L=this.F[fk].layout(str);return L.units*size/this.F[fk].upm+(cs||0)*L.glyphs.length}
  text(str,x,y,al,fk,size,color,cs){
    str=String(str);if(!str)return;
    const f=this.F[fk],L=f.layout(str),w=L.units*size/f.upm+(cs||0)*L.glyphs.length;
    const x0=al==='right'?x-w:al==='center'?x-w/2:x,u=this.used[fk];
    let hex='';L.glyphs.forEach(g=>{hex+=hx4(g.g);if(!u.has(g.g))u.set(g.g,{u:g.u,a:g.a})});
    this.p.push(`q ${this.rgb(color)} rg BT /F${this.keys.indexOf(fk)+1} ${f2(size)} Tf ${cs?f2(cs)+' Tc ':''}${f2(x0)} ${f2(this.H-y)} Td <${hex}> Tj ET Q`);
  }
  wrap(str,maxw,fk,size){
    const out=[];
    String(str).split('\n').forEach(par=>{
      const words=par.split(' ');let cur='';
      words.forEach(w=>{const t=cur?cur+' '+w:w;if(cur&&this.width(t,fk,size)>maxw){out.push(cur);cur=w}else cur=t});
      out.push(cur);
    });
    return out;
  }
  image(img,x,y,dw,dh){
    let i=this.imgs.indexOf(img);if(i<0){this.imgs.push(img);i=this.imgs.length-1}
    this.p.push(`q ${f2(dw)} 0 0 ${f2(dh)} ${f2(x)} ${f2(this.H-y-dh)} cm /Im${i+1} Do Q`);
  }
  /* صورة بتترسم كـ Pattern (مش Image object) عشان متتحددش في عارض الـ PDF */
  imagePat(img,x,y,dw,dh){
    let i=this.imgs.indexOf(img);if(i<0){this.imgs.push(img);i=this.imgs.length-1}
    const pi=this.pats.length,Y=this.H-y-dh;this.pats.push({i,m:[dw,0,0,dh,x,Y]});
    this.p.push(`q /Pattern cs /Pt${pi+1} scn ${f2(x)} ${f2(Y)} ${f2(dw)} ${f2(dh)} re f Q`);
  }
  /* مسار vector (SVG path بأوامر M/l/z) - مش صورة ومش نص فمش بيتحدد */
  vpath(d,vw,vh,x,y,w,h,color){
    const sx=w/vw,sy=h/vh,T=String(d).match(/[MmLlZz]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];
    let o='',cx=0,cy=0,sx0=0,sy0=0,cmd='',k=0;
    const P=(a,b)=>`${f2(x+a*sx)} ${f2(this.H-(y+b*sy))}`;
    while(k<T.length){
      if(/[MmLlZz]/.test(T[k])){cmd=T[k++];if(cmd==='z'||cmd==='Z'){o+='h ';cx=sx0;cy=sy0}continue}
      const a=parseFloat(T[k++]),b=parseFloat(T[k++]);
      if(cmd==='M'){cx=a;cy=b;sx0=cx;sy0=cy;o+=P(cx,cy)+' m ';cmd='L'}
      else if(cmd==='m'){cx+=a;cy+=b;sx0=cx;sy0=cy;o+=P(cx,cy)+' m ';cmd='l'}
      else if(cmd==='L'){cx=a;cy=b;o+=P(cx,cy)+' l '}
      else if(cmd==='l'){cx+=a;cy+=b;o+=P(cx,cy)+' l '}
    }
    this.p.push(`q ${this.rgb(color)} rg ${o}f* Q`);
  }
  async build(){
    const objs=[],alloc=()=>{objs.push(null);return objs.length},set=(id,parts)=>{objs[id-1]=parts};
    const cat=alloc(),pgs=alloc();
    const strm=(dict,data,filter)=>[`<< ${dict} /Length ${data.length}${filter?' /Filter /'+filter:''} >>\nstream\n`,data,'\nendstream'];
    const fid={};
    for(let ki=0;ki<this.keys.length;ki++){
      const k=this.keys[ki],f=this.F[k],u=this.used[k],sc=1000/f.upm;
      const t0=alloc(),cf=alloc(),fd=alloc(),ff=alloc(),tu=alloc();fid[k]=t0;
      const name='Tj'+k.toUpperCase()+ki;
      let W='';u.forEach((v,g)=>{W+=`${g} [${f2(v.a*sc)}] `});
      set(t0,[`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${cf} 0 R] /ToUnicode ${tu} 0 R >>`]);
      set(cf,[`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fd} 0 R /CIDToGIDMap /Identity /DW 0 /W [${W}] >>`]);
      set(fd,[`<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${f.bbox.map(v=>Math.round(v*sc)).join(' ')}] /ItalicAngle 0 /Ascent ${Math.round(f.asc*sc)} /Descent ${Math.round(f.desc*sc)} /CapHeight 700 /StemV 80 /FontFile2 ${ff} 0 R >>`]);
      const raw=new Uint8Array(f.buf),z=await deflate(raw);
      set(ff,z?strm(`/Length1 ${raw.length}`,z,'FlateDecode'):strm(`/Length1 ${raw.length}`,raw));
      let bf='',cnt=0,blocks='';
      const ents=[...u.entries()];
      for(let i=0;i<ents.length;i+=100){const ch=ents.slice(i,i+100);blocks+=`${ch.length} beginbfchar\n`+ch.map(([g,v])=>{let h='';for(let j=0;j<v.u.length;j++)h+=hx4(v.u.charCodeAt(j));return `<${hx4(g)}> <${h}>`}).join('\n')+'\nendbfchar\n'}
      const cm=`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${blocks}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
      set(tu,strm('',bytes(cm)));
    }
    const iid=[];
    this.imgs.forEach(im=>{const id=alloc();iid.push(id);set(id,strm(`/Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8`,im.jpeg,'DCTDecode'))});
    const patId=this.pats.map(pt=>{const id=alloc();set(id,strm(`/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 1 1] /XStep 1 /YStep 1 /Matrix [${pt.m.map(v=>f2(v)).join(' ')}] /Resources << /XObject << /Im${pt.i+1} ${iid[pt.i]} 0 R >> >>`,bytes(`/Im${pt.i+1} Do`)));return id});
    const res=`<< /Font << ${this.keys.map((k,i)=>`/F${i+1} ${fid[k]} 0 R`).join(' ')} >> /XObject << ${iid.map((id,i)=>`/Im${i+1} ${id} 0 R`).join(' ')} >>${patId.length?` /Pattern << ${patId.map((id,i)=>`/Pt${i+1} ${id} 0 R`).join(' ')} >>`:''} >>`;
    const pids=[];
    this.pages.forEach(ops=>{const pid=alloc(),cid=alloc();pids.push(pid);
      set(cid,strm('',bytes(ops.join('\n'))));
      set(pid,[`<< /Type /Page /Parent ${pgs} 0 R /MediaBox [0 0 ${f2(this.W)} ${f2(this.H)}] /Resources ${res} /Contents ${cid} 0 R >>`])});
    set(cat,[`<< /Type /Catalog /Pages ${pgs} 0 R >>`]);
    set(pgs,[`<< /Type /Pages /Kids [${pids.map(i=>i+' 0 R').join(' ')}] /Count ${pids.length} >>`]);
    const chunks=[],offs=[];let pos=0;
    const push=c=>{const u=typeof c==='string'?bytes(c):c;chunks.push(u);pos+=u.length};
    push('%PDF-1.5\n%\xE2\xE3\xCF\xD3\n');
    objs.forEach((parts,i)=>{offs.push(pos);push(`${i+1} 0 obj\n`);parts.forEach(push);push('\nendobj\n')});
    const xr=pos;let x=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`;
    offs.forEach(o=>{x+=String(o).padStart(10,'0')+' 00000 n \n'});
    push(x+`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`);
    const out=new Uint8Array(pos);let p=0;chunks.forEach(c=>{out.set(c,p);p+=c.length});
    return out;
  }
}
return {Font,Doc};
})();

/* بناء ملف الـ PDF (نص حقيقي) من نموذج البيانات */
async function rsBuildPdf(m,fonts,imgs){
  imgs=imgs||{};
  const W=595.28,H=841.89,M=34,L=M,R=W-M,CW=W-2*M,LIM=H-M-26,lh=14;
  const doc=new PW.Doc(fonts,W,H);
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  let fk='n',fs=11,tc='#0f172a';
  const font=(w,sz)=>{fk=w;fs=sz};
  const col=h=>{tc=h};
  const txt=(t,x,y,al,cs)=>doc.text(t,x,y,al,fk,fs,tc,cs);
  const wrap=(t,w)=>doc.wrap(t,w,fk,fs);
  let y=M;
  const need=h=>{if(y+h>LIM){doc.addPage();y=M}};
  /* الهيدر */
  const logo=imgs.logo,wm=imgs.wm;
  let lw=0;
  if(logo){lw=logo.w*52/logo.h;doc.imagePat(logo,R-lw,y,lw,52)}
  const wmx=R-lw-12;
  {const ww=2838/518*34;doc.vpath(WM_D,2838,518,wmx-ww,y+3,ww,34,'#231815');font('b',8);col('#C9A050');{const tw=ww*.86,th=tw*TAG_VH/TAG_VW;doc.vpath(TAG_D,TAG_VW,TAG_VH,wmx-ww/2-tw/2,y+48-th,tw,th,'#C9A050')}}
  font('xb',16);col('#0f172a');txt(m.title,L,y+16,'left');
  if(m.chip){font('b',9.5);const tw=doc.width(m.chip,fk,fs)+20;doc.fill('#0f172a');doc.strk('#C9A050');doc.lw(.8);doc.rrect(L,y+24,tw,19,4,'FS');col('#e0bc6b');txt(m.chip,L+tw/2,y+37,'center')}
  y+=62;
  const N=40,gold=hex('#C9A050'),ink=hex('#0f172a');
  for(let i=0;i<N;i++){const t=i/N,k=t<.4?0:(t-.4)/.6,c=gold.map((g,j)=>Math.round(g+(ink[j]-g)*k));
    doc.fill('#'+c.map(v=>('0'+v.toString(16)).slice(-2)).join(''));doc.rect(R-(i+1)*CW/N,y,CW/N+.6,4,'F')}
  doc.fill('#0f172a');doc.rect(L,y+6,CW,2.5,'F');y+=18;
  /* بلوكات */
  const sec=t=>{need(44);y+=12;doc.fill('#C9A050');doc.rect(R-4.5,y,4.5,17,'F');font('xb',13);col('#0f172a');txt(t,R-14,y+13,'right');y+=25};
  const ci=c=>Array.isArray(c)?{t:String(c[0]),c:c[1]}:{t:String(c),c:''};
  const tbl=b=>{
    const kv=b.t==='kv',n=b.head.length,fr=b.w||(kv?(()=>{font('b',11);let mw=0;[b.head[0],...b.rows.map(r=>ci(r[0]).t)].forEach(t=>{mw=Math.max(mw,doc.width(String(t),fk,fs))});const f0=Math.min(.5,Math.max(.18,(mw+64)/CW));return [f0,1-f0]})():Array(n).fill(1/n)),xs=[];let xr=R;
    fr.forEach(f=>{const w=CW*f;xs.push([xr-w,xr]);xr-=w});
    const hdr=()=>{need(40);doc.fill('#0f172a');doc.rect(L,y,CW,24,'F');doc.fill('#C9A050');doc.rect(L,y+22,CW,2,'F');font('b',kv?11:9.5);col('#ffffff');
      b.head.forEach((h,i)=>{const [a,z]=xs[i];kv?txt(h,z-9,y+15.5,'right'):txt(h,(a+z)/2,y+15.5,'center')});y+=24};
    hdr();
    b.rows.forEach((row,ri)=>{
      const cells=row.map(ci);
      const ls=cells.map((c,i)=>{font(i===0||c.c?'b':'n',kv?11:9.5);return wrap(c.t,xs[i][1]-xs[i][0]-(kv?18:8))});
      const rh=Math.max(...ls.map(a=>a.length))*lh+(kv?14:12);
      if(y+rh>LIM){doc.addPage();y=M;hdr()}
      cells.forEach((c,i)=>{
        const [a,z]=xs[i];
        doc.fill(i===0?'#edf2f9':ri%2?'#f8fafc':'#ffffff');doc.rect(a,y,z-a,rh,'F');
        font(i===0||c.c?'b':'n',kv?11:9.5);col(c.c==='g'?'#1a8a50':c.c==='rd'?'#c0392b':'#0f172a');
        ls[i].forEach((ln,li)=>{const by=y+(kv?7:6)+li*lh+10;kv?txt(ln,z-9,by,'right'):txt(ln,(a+z)/2,by,'center')});
      });
      doc.strk('#e2e8f0');doc.lw(.7);doc.line(L,y+rh,R,y+rh);y+=rh;
    });
  };
  const sum=b=>{const h=b.rows.length*26+10;need(h+76);y+=14;doc.fill('#faf6ea');doc.strk('#eadfbf');doc.lw(.7);doc.rrect(L,y,CW,h,4,'FS');doc.fill('#C9A050');doc.rect(R-5,y,5,h,'F');
    b.rows.forEach((r,i)=>{const cy=y+5+i*26;
      if(i){doc.dash([3,2]);doc.strk('#d9c98f');doc.lw(.7);doc.line(L+14,cy,R-18,cy);doc.dash(null)}
      font('b',12);col('#0f172a');txt(r[0],R-18,cy+17,'right');col(r[2]==='g'?'#1a8a50':'#0f172a');txt(r[1],L+14,cy+17,'left')});
    y+=h};
  const due=b=>{need(70);y+=12;doc.fill('#0f172a');doc.strk('#C9A050');doc.lw(.9);doc.rrect(L,y,CW,52,6,'FS');font('xb',13);col('#e0bc6b');txt(b.label,R-18,y+31,'right');font('xb',24);col('#ffffff');txt(b.val,L+18,y+34,'left');y+=52};
  const chips=b=>{font('b',10);const h=22,gap=8,pad=11;y+=2;need(h+6);let x=R;
    b.items.forEach(t=>{const w=doc.width(t,fk,fs)+pad*2;if(x-w<L){x=R;y+=h+6;need(h+6);font('b',10)}
      doc.fill('#ffffff');doc.strk('#C9A050');doc.lw(.9);doc.rrect(x-w,y,w,h,6,'FS');col('#0f172a');txt(t,x-w/2,y+15,'center');x-=w+gap});
    y+=h+8};
  m.blocks.forEach(b=>b.t==='sec'?sec(b.x):b.t==='sum'?sum(b):b.t==='due'?due(b):b.t==='chips'?chips(b):tbl(b));
  /* الفوتر */
  const d=new Date(),ds=String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  for(let p=1;p<=doc.n;p++){doc.setPage(p);doc.fill('#C9A050');doc.rect(L,H-M-4,CW,1.5,'F');font('n',8);col('#64748b');txt('تم إنشاء المستند بتاريخ '+ds,R,H-M+8,'right');txt('Malaz Cleaning • for housekeeping services',L,H-M+8,'left')}
  return doc.build();
}


/* ===== تحميل خط Tajawal وإنشاء الـ PDF في المتصفح ===== */
let tjFonts=null;
async function tjLoad(){
  if(tjFonts)return tjFonts;
  const base='https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tajawal/Tajawal-';
  const [n,b,xb]=await Promise.all(['Regular','Bold','ExtraBold'].map(async k=>{const r=await fetch(base+k+'.ttf');if(!r.ok)throw new Error('font '+k);return new PW.Font(await r.arrayBuffer())}));
  const ok=f=>{try{const a=f.gid(0x628),s=f._shapeAr([0x628,0x628]);return a&&s.length===2&&s[0].g!==a&&s[1].g!==a}catch(e){return false}};
  if(!ok(n)||!ok(b)||!ok(xb))throw new Error('font shaping unsupported');
  return tjFonts={n,b,xb};
}
setTimeout(()=>{tjLoad().catch(()=>{})},4000);
function rsImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function rsJpeg(src,sc){
  const i=await rsImg(src),c=document.createElement('canvas');
  c.width=Math.round(i.naturalWidth*sc);c.height=Math.round(i.naturalHeight*sc);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
  const bin=atob(c.toDataURL('image/jpeg',.95).split(',')[1]),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
  return {jpeg:u,w:c.width,h:c.height};
}
async function rsTextPdf(m){
  if(!m)throw new Error('no model');
  const fonts=await tjLoad();
  const [logo,wm]=await Promise.all([
    window.LOGO_SRC?rsJpeg(window.LOGO_SRC,1).catch(()=>null):null,
    rsJpeg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wmSvg(46).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')),4).catch(()=>null)]);
  const out=await rsBuildPdf(m,fonts,{logo,wm});
  return new Blob([out],{type:'application/pdf'});
}
function rsFill(r){
  $('rsftitle').textContent=r?'تعديل حجز':'إضافة حجز';
  $('rs_name').value=r?r.name:'';$('rs_phone').value=r?r.phone:'';$('rs_date').value=r?r.date:rsDay;rsSetTime(r?r.time:'');
  $('rs_area').value=r?r.area:'';$('rs_chalet').value=r?r.chalet:'';$('rs_details').value=r?(r.details||''):'';$('rs_price').value=r?r.price:'';$('rs_paid').value=r&&r.paid?'1':'0';$('rs_notes').value=r?(r.notes||''):'';
}
function rsOpenForm(){rsEditId=null;rsFill(null);location.hash='rsf';route()}
function rsEdit(id){const r=rsList.find(x=>x.id===id);if(!r)return;rsEditId=id;rsFill(r);location.hash='rsf';route()}
function rsClose(){if(location.hash==='#rsf'){history.back()}else{location.hash='rs';route()}}
function rsSave(){
  const r={name:$('rs_name').value.trim(),phone:$('rs_phone').value.trim(),date:$('rs_date').value,time:rsGetTime(),area:$('rs_area').value.trim(),chalet:$('rs_chalet').value.trim(),details:$('rs_details').value.trim(),price:+$('rs_price').value||0,paid:$('rs_paid').value==='1',notes:$('rs_notes').value.trim()};
  if(!r.name){$('rs_name').focus();return}
  if(rsEditId){Object.assign(rsList.find(x=>x.id===rsEditId),r)}else{rsList.unshift({id:uid(),...r})}
  rsPersist();rsEditId=null;rsClose();
}
function rsToggle(id){const r=rsList.find(x=>x.id===id);r.paid=!r.paid;rsPersist();renderRes()}
function rsDel(id){
  if(!confirm('حذف هذا الحجز؟\nهيتنقل للمحذوف مؤخراً وتقدر ترجعه خلال 30 يوم.'))return;
  const r=rsList.find(x=>x.id===id);
  if(r)trashAdd({kind:'res',label:(r.name+(r.chalet?' — '+r.chalet:'')).trim(),data:r});
  rsList=rsList.filter(x=>x.id!==id);rsPersist();renderRes();
}

/* ريفرش: يرجع لنفس الصفحة اللي كنت شغال عليها */
(function(){try{if(location.hash)return;const v=sessionStorage.getItem('malaz_view');if(!v)return;const p=v.split('|'),h=p[0],id=p[1];
  const map={'#f':'#c','#rsf':'#rs','#ntf':'#nt'};let t=map[h]||h;
  if(t==='#c'){if(id&&db.clients.some(c=>c.id===id)){cur=id}else{t='#b'}}
  if(t)location.hash=t.slice(1)}catch(e){}})();
route();

/* ===== إعادة تحميل البيانات عند المزامنة السحابية + نسخ احتياطي شامل ===== */
window.__malazKeys=['malaz_housekeeping_v1','malaz_notes_v1','malaz_reservations_v1','malaz_trash_v1','malaz_clients_v1','malaz_workers_v1','malaz_fixed_message_v1'];
window.__malazReloadAll=function(){
  try{
    db=load();
    notes=ntLoad();
    trash=trLoad();
    rsList=rsLoad();
    const h=location.hash;
    if(h==='#b')renderHome();
    else if(h==='#c'&&client())renderClient();
    else if(h==='#nt')renderNotes();
    else if(h==='#tr')renderTrash();
    else if(h==='#rs'||!h)renderRes();
    ['clFrame','wkFrame'].forEach(id=>{
      const f=$(id);
      if(f&&f.dataset.ok){try{f.contentWindow.postMessage({type:'fb-reload'},'*')}catch(e){}}
    });
  }catch(e){console.warn('reload failed',e)}
};
window.backupAll=function(){
  const payload={_app:'malaz_housekeeping',_version:2,_exportedAt:new Date().toISOString(),data:{}};
  window.__malazKeys.forEach(k=>{try{const v=localStorage.getItem(k);if(v!==null)payload.data[k]=v}catch(e){}});
  const d=new Date(),ds=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  a.href=url;a.download='malaz-full-backup-'+ds+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  gToast('تم تحميل النسخة الاحتياطية الكاملة');
};
window.restoreAll=function(){
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=function(){
    const f=inp.files&&inp.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=function(){
      try{
        const obj=JSON.parse(r.result);
        const data=(obj&&obj.data&&typeof obj.data==='object')?obj.data:null;
        if(data){
          if(!confirm('استبدال جميع البيانات الحالية بالنسخة الاحتياطية؟'))return;
          window.__malazKeys.forEach(k=>{if(typeof data[k]==='string')localStorage.setItem(k,data[k])});
        }else if(obj&&Array.isArray(obj.clients)){
          if(!confirm('استبدال بيانات البروكرات الحالية بهذه النسخة؟'))return;
          localStorage.setItem('malaz_housekeeping_v1',JSON.stringify(obj));
        }else{throw new Error('bad format')}
        window.__malazReloadAll();
        gToast('تم استعادة البيانات بنجاح');
      }catch(err){alert('ملف النسخة الاحتياطية غير صالح')}
    };
    r.readAsText(f);
  };
  inp.click();
};
