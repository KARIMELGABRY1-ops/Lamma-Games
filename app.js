const $=s=>document.querySelector(s),C=window.LG,dlg=$('#dlg');
const num=n=>Number(n).toLocaleString('en-US'),egp=n=>num(n)+' ج.م';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let P=[],cart={};try{cart=JSON.parse(localStorage.lg_cart||'{}')}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.append(toastEl);let tt;const toast=m=>{toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),1800)};
const bump=()=>{const b=$('#cartBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')};
const save=()=>{localStorage.lg_cart=JSON.stringify(cart);const n=Object.values(cart).reduce((a,b)=>a+b,0);$('#cn').textContent=n;$('#tcn').textContent=n||'';renderCart()};
const pre=p=>p.status=='preorder';
const openDlg=()=>{dlg.showModal();const h=dlg.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
const XB='<button class="x" aria-label="إغلاق">✕</button>';
const closeX=()=>{const x=dlg.querySelector('.x');if(x)x.onclick=()=>dlg.close()};

/* ---- 3D tile ---- */
function tile(p,big){const s=document.createElement('div');s.className='stage';
 s.innerHTML=`<div class="tile ${p.theme}${big?' big':''}"><div class="l sheen"></div><div class="l dec2"></div><div class="l dec"><i></i><i></i><i></i></div><div class="tl"><small>${pre(p)?'حجز مسبق':'متاح دلوقتي'}</small><h3>${esc(p.name)}</h3></div></div>`;
 const t=s.firstChild;if(!still){s.onpointermove=e=>{const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.setProperty('--ry',(x*-16)+'deg');t.style.setProperty('--rx',(y*-12)+'deg')};s.onpointerleave=()=>{t.style.removeProperty('--ry');t.style.removeProperty('--rx')}}
 return s}
const badge=p=>`<span class="bdg${pre(p)?' pre':''}">${pre(p)?'حجز مسبق':num(p.cards)+' كارت'}</span>`;

/* ---- cards ---- */
const cover=p=>p.img?`<a class="stage cover" href="#${p.id}" aria-label="${esc(p.name)}"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"><span class="mini" data-faces="${p.faces||''}"></span></a>`:'';
function card(p){const c=document.createElement('article');c.className='card glass';
 if(p.img)c.insertAdjacentHTML('afterbegin',cover(p));else{const s=tile(p);s.onclick=()=>location.hash=p.id;c.append(s)}
 c.insertAdjacentHTML('beforeend',`<div class="meta"><div><div class="name">${esc(p.name)}</div><div class="sub">${esc(p.line||'')}</div></div>${badge(p)}</div><div class="meta"><span class="price">${egp(p.price)}</span><button class="btn dark">${pre(p)?'احجز نسختك':'أضف للسلة'}</button></div>`);
 c.querySelector('button').onclick=()=>{cart[p.id]=(cart[p.id]||0)+1;save();bump();toast('اتضافت للسلة: '+p.name)};return c}
function grid(f=''){const g=$('#grid');g.innerHTML='';
 P.filter(p=>!f||p.name.includes(f)||p.desc.includes(f)).forEach(p=>g.append(card(p)));
 if(!g.children.length)g.innerHTML='<p class="empty">مفيش لعبة بالاسم ده.</p>'}
$('#q').oninput=e=>{grid(e.target.value.trim());mountMinis()};
function feat(){const p=P.find(x=>x.featured)||P[0];if(!p)return;const f=$('#feat');f.innerHTML='';const c=card(p),w=document.createElement('div');w.className='fi';c.querySelectorAll('.meta').forEach(x=>w.append(x));c.append(w);f.append(c)}

function homeFill(){const T=P.find(x=>x.id=='tarbeeza')||P[0];
 if(T&&T.img)$('#hcov').innerHTML=cover(T);
 if(T&&T.deck){$('#tzc').innerHTML=T.deck.feature.filter(n=>n!=51&&n!=53).slice(0,4).map((n,i)=>`<img loading="lazy" alt="" style="--i:${i}" src="${T.deck.dir}c-${String(n).padStart(2,'0')}.jpg">`).join('')}else $('#tz').hidden=true;
 const pr=P.filter(pre),pw=$('#pre');if(pr.length){pr.forEach(p=>pw.append(card(p)))}else{pw.previousElementSibling.hidden=true;pw.hidden=true}
 const g=Object.values(C.gov),lo=Math.min(...g),hi=Math.max(...g),pk=C.delivery.find(d=>d.extra<0),pv=C.pay[0];
 const shipTxt=`الشحن لحد البيت من ${egp(lo)} لـ ${egp(hi)} حسب المحافظة.${pk?` الاستلام من مكتب شحن أرخص بـ ${egp(-pk.extra)}.`:''} السعر بيظهر بالظبط في السلة.`,payTxt=`${pv.n} على رقم ${pv.v}. حوّل المبلغ واكتب الرقم اللي حوّلت منه.`;
 $('#info').innerHTML=`<div class="glass rvs"><h3>الشحن</h3><p>${shipTxt}</p></div><div class="glass rvs"><h3>الدفع</h3><p>${payTxt}</p></div>`;
 $('#fq-ship').textContent=shipTxt;$('#fq-pay').textContent=payTxt;
 $('#rc').onclick=()=>{const d=T&&T.deck?T.deck.dir:'assets/cards/';dlg.innerHTML=`<div class="in">${XB}<h2>كارت الملخص</h2><img class="rimg" alt="كارت ملخص طربيزة" src="${d}c-55.jpg"></div>`;closeX();openDlg()};
 document.querySelectorAll('.rvs').forEach(e=>io?io.observe(e):e.classList.add('in'))}

/* ---- deck: open box, fan of cards, gallery ---- */
function deckUI(p){const o=$('#opn'),w=$('#fanw'),D=p.deck;let on=0;
 const load=()=>w.querySelectorAll('img[data-s]').forEach(i=>{i.src=i.dataset.s;i.removeAttribute('data-s')});
 const show=v=>{on=v;if(v){load();setTimeout(()=>w.classList.add('on'),boxCtl&&boxCtl.open?650:0)}else{w.classList.remove('on');w.querySelectorAll('.fc.sel').forEach(c=>c.classList.remove('sel'))}
  o.textContent=v?'اقفل العلبة':(boxCtl?'افتح العلبة':'شوف الكروت');if(boxCtl){v?boxCtl.open():boxCtl.close()}};
 o.onclick=()=>show(on?0:1);
 w.querySelector('.fcs').onclick=e=>{const c=e.target.closest('.fc');if(!c)return;const was=c.classList.contains('sel');w.querySelectorAll('.fc.sel').forEach(x=>x.classList.remove('sel'));if(!was)c.classList.add('sel')};
 $('#allc').onclick=()=>{dlg.innerHTML=`<div class="in">${XB}<h2>كروت ${esc(p.name)}</h2><div class="cg">${Array.from({length:D.n},(_,i)=>`<img loading="lazy" alt="كارت ${i+1}" src="${D.dir}c-${String(i+1).padStart(2,'0')}.jpg">`).join('')}</div></div>`;closeX();dlg.querySelector('.cg').onclick=e=>{if(e.target.tagName=='IMG')e.target.classList.toggle('zoom')};openDlg()}}

/* ---- product page + 3D box ---- */
let boxCtl=null,minis=[];
const killMinis=()=>{minis.forEach(m=>m.dispose());minis=[];document.querySelectorAll('.cover.live').forEach(c=>c.classList.remove('live'))};
const weakDev=()=>(navigator.deviceMemory&&navigator.deviceMemory<=1)||/[?&]flat\b/.test(location.search)||still;
function mountMinis(){killMinis();if(weakDev())return;const els=[...document.querySelectorAll('.mini[data-faces]')].filter(e=>e.dataset.faces&&e.closest('.cover').offsetParent);if(!els.length)return;
 loadScript('assets/three.min.js').then(()=>loadScript('assets/box.js')).then(()=>{els.slice(0,3).forEach(e=>{if(!e.isConnected||!e.closest('.cover').offsetParent)return;const m=window.mountBox(e,e.dataset.faces,{sway:1});if(m){minis.push(m);e.closest('.cover').classList.add('live')}})}).catch(()=>{})}
function loadScript(src){return new Promise((ok,no)=>{if(window.THREE&&window.mountBox)return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
function renderPP(p){if(boxCtl){boxCtl.dispose();boxCtl=null}let q=1;const el=$('#pg-pp');
 el.innerHTML=`<a class="back" href="#games">‹ كل الألعاب</a><div class="ppg"><div class="ppviz glass" id="viz"><div class="vbox">${p.img?`<img class="flat" id="flat" src="${p.img}" alt="${esc(p.name)}"><div id="box3d" class="box3d"></div><p class="hint" id="hint">اسحب بصباعك علشان تلف العلبة</p>`:''}</div>${p.deck?`<div class="vbar"><button class="btn dark" id="opn">افتح العلبة</button></div><div class="fanwrap" id="fanw"><div class="fcs">${p.deck.feature.map((n,i)=>{const k=p.deck.feature.length-1,a=(i-k/2)*8;return `<button class="fc" style="--i:${i};--a:${a}deg" data-n="${n}" aria-label="كارت ${n}"><span class="fci"><img class="fb" alt="" data-s="${p.deck.dir}back.jpg"><img class="ff" alt="" data-s="${p.deck.dir}c-${String(n).padStart(2,'0')}.jpg"></span></button>`}).join('')}</div><p class="fhint">اضغط على أي كارت علشان تقلبه</p><button class="btn ghost" id="allc">شوف كل الكروت (${p.deck.n})</button></div>`:''}</div>
 <div class="ppi glass"><div class="meta" style="margin-top:0"><h1 class="ppt">${esc(p.name)}</h1>${badge(p)}</div>${p.tag?`<div class="tag">${esc(p.tag)}</div>`:''}
 ${pre(p)?'<p class="note"><b>طلب مسبق:</b> اللعبة لسه مش جاهزة للشحن، وهنأكد معاك موعد التسليم لما يتحدد.</p>':''}
 <p class="desc">${esc(p.desc)}</p>${p.players?`<div class="specs"><span>${esc(p.players)}</span><span>${esc(p.time)}</span><span>${esc(p.age)}</span><span>${num(p.cards)} كارت</span></div>`:''}
 <div class="meta"><span class="price">${egp(p.price)}</span><div class="q"><button class="p" id="qp" aria-label="زيادة">+</button><span id="qv">1</span><button id="qm" aria-label="نقص">−</button></div></div>
 <button class="btn wide" id="add">${pre(p)?'احجز نسختك':'أضف للسلة'}</button><a class="btn ghost wide" href="#cart">افتح السلة</a></div></div>`;
 if(!p.img){$('#viz').append(tile(p,1))}
 if(p.deck)deckUI(p);
 $('#qp').onclick=()=>$('#qv').textContent=q=Math.min(20,q+1);$('#qm').onclick=()=>$('#qv').textContent=q=Math.max(1,q-1);
 $('#add').onclick=e=>{cart[p.id]=(cart[p.id]||0)+q;save();bump();toast('اتضافت للسلة: '+p.name);const b=e.currentTarget;b.textContent='اتضافت ✓';setTimeout(()=>b.textContent=pre(p)?'احجز نسختك':'أضف للسلة',1400)};
 if(p.faces&&!still||p.faces){const weak=(navigator.deviceMemory&&navigator.deviceMemory<=1)||/[?&]flat\b/.test(location.search);if(!weak)loadScript('assets/three.min.js').then(()=>loadScript('assets/box.js')).then(()=>{if(location.hash.slice(1)!=p.id)return;boxCtl=window.mountBox($('#box3d'),p.faces,{still,lid:!!p.deck});if(boxCtl){$('#viz').classList.add('live');const ob=$('#opn');if(ob&&ob.textContent=='شوف الكروت')ob.textContent='افتح العلبة';if(ob&&ob.textContent=='اقفل العلبة')boxCtl.open()}}).catch(()=>{})}}

/* ---- cart ---- */
const lines=()=>Object.entries(cart).map(([i,q])=>({p:P.find(x=>x.id==i),q})).filter(l=>l.p);
function renderCart(){if(!P.length)return;const L=lines();
 $('#items').innerHTML=L.length?L.map(({p,q})=>`<div class="it"><span>${esc(p.name)}${pre(p)?' <span class="bdg pre">طلب مسبق</span>':''}</span><span class="q"><button class="p" data-i="${p.id}" data-d="1" aria-label="زيادة">+</button>${q}<button data-i="${p.id}" data-d="-1" aria-label="نقص">−</button></span><b>${egp(p.price*q)}</b></div>`).join(''):'<p class="empty">السلة فاضية.</p><a class="btn" href="#games">شوف الألعاب</a>';
 const sub=L.reduce((a,l)=>a+l.p.price*l.q,0),np=L.filter(l=>pre(l.p)).length,na=L.length-np;
 $('#sum').innerHTML=L.length?`<div class="sumr"><span>المنتجات</span><b>${egp(sub)}</b></div><p class="note">الشحن بيتحسب في خطوة الدفع حسب المحافظة.</p>${np?`<p class="note"><b>ملحوظة:</b> ${na?'الألعاب المتاحة هتتشحن، والطلب المسبق هيتشحن لما يجهز.':'كل الطلب ده طلب مسبق، هنأكد معاك موعد الشحن لما يتحدد.'}</p>`:''}`:'';
 $('#go').style.display=L.length?'':'none'}
$('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i;cart[i]=(cart[i]||0)+ +b.dataset.d;if(cart[i]<=0)delete cart[i];save()};
$('#go').onclick=()=>checkout();

/* ---- checkout: عنوان محفوظ (زي أمازون) + عربون 50% أو كامل ---- */
function checkout(){const L=lines();if(!L.length)return;
 const hasPre=L.some(l=>pre(l.p));
 dlg.innerHTML=`<div class="in">${XB}<h2>إتمام الطلب</h2><p class="acctline" id="acctline"></p>
 <div id="addrbox"></div>
 <form id="f"><div id="addrfields">
 <label>الاسم<input name="name" required maxlength="80"></label>
 <label>رقم الموبايل<input name="phone" type="tel" pattern="01[0-9]{9}" inputmode="numeric" placeholder="01xxxxxxxxx" required></label>
 <label>المحافظة<select name="gov" required><option value="">اختار</option>${Object.keys(C.gov).map(g=>`<option>${g}</option>`).join('')}</select></label>
 <label>المدينة / المنطقة<input name="city" required maxlength="80"></label>
 <label>العنوان بالتفصيل<textarea name="address" rows="2" required maxlength="250"></textarea></label>
 <label id="savelbl" hidden><input type="checkbox" name="saveaddr" style="width:auto;margin-left:8px" checked>احفظ العنوان ده في دفاتري</label>
 </div>
 <fieldset style="border:0;padding:0">${C.delivery.map((d,i)=>`<label><input type="radio" name="delivery" value="${d.id}" ${i?'':'checked'} style="width:auto;margin-left:8px">${d.label}</label>`).join('')}</fieldset>
 <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">
 ${hasPre?`<div class="pay"><b>هتدفع كام دلوقتي؟</b><p class="note">الطلب فيه لعبة حجز مسبق، تقدر تحجز بعربون وتدفع الباقي عند الاستلام.</p>
 <label><input type="radio" name="payOpt" value="half" style="width:auto;margin-left:8px" checked>عربون نص المبلغ (<span id="halfv">—</span>) والباقي عند الاستلام</label>
 <label><input type="radio" name="payOpt" value="full" style="width:auto;margin-left:8px">المبلغ كامل (<span id="fullv">—</span>)</label></div>`:''}
 <div class="pay"><b id="due"></b><div id="tot" class="note"></div><p>حوّل الإجمالي على ${C.pay.map(p=>`${esc(p.n)}:`).join('')}</p>${C.pay.map(p=>`<b>${esc(p.v)}</b>`).join('')}
 <ol class="note" style="padding-inline-start:18px;line-height:1.9"><li>حوّل المبلغ بالظبط</li><li>اكتب الرقم اللي حوّلت منه أو ارفع صورة التحويل</li><li>ابعت الطلب</li></ol>
 <label>الرقم اللي حوّلت منه<input name="payFrom" type="tel" inputmode="numeric"></label><label>أو صورة التحويل<input name="shot" type="file" accept="image/*"></label></div>
 <p id="err" class="err" role="alert"></p><button class="btn wide">ابعت الطلب</button></form></div>`;closeX();
 const f=$('#f'),err=m=>$('#err').textContent=m;
 const signed=!!(window.LGAuth&&LGAuth.signed());
 const al=$('#acctline');if(al){if(signed)al.innerHTML='الطلب هيتسجل في حسابك: <b>'+esc(LGAuth.email())+'</b>';else{al.innerHTML='بتطلب كضيف. <a href="#login" id="acctgo">سجّل دخول</a> علشان تلاقي طلباتك بعدين.';const ag=$('#acctgo');if(ag)ag.onclick=()=>dlg.close()}}
 const calc=()=>{const sub=L.reduce((a,l)=>a+l.p.price*l.q,0),g=f.gov.value,ex=(C.delivery.find(d=>d.id==f.delivery.value)||{}).extra||0,fee=g?Math.max(0,(C.gov[g]||0)+ex):0;
  const total=g?sub+fee:sub;
  $('#due').textContent=g?egp(total):egp(sub);$('#tot').textContent=g?`المنتجات ${egp(sub)} + الشحن ${egp(fee)}`:'الشحن بيتحسب بعد اختيار المحافظة';
  const hv=$('#halfv'),fv=$('#fullv');if(hv)hv.textContent=egp(Math.ceil(total/2));if(fv)fv.textContent=egp(total);
  return fee};
 calc();f.onchange=calc;
 let saved=[],pickVal='';
 const flds=$('#addrfields'),savelbl=$('#savelbl');
 function fill(a){f.elements.name.value=a.name||'';f.phone.value=a.phone||'';f.gov.value=a.gov||'';f.city.value=a.city||'';f.address.value=a.addr||'';calc()}
 function pick(v){pickVal=v;
  if(v=='new'){flds.hidden=false;savelbl.hidden=false;fill({});return}
  const a=saved[+v];if(!a)return;fill(a);flds.hidden=true;savelbl.hidden=true}
 function renderAddrs(){
  const box=$('#addrbox');
  box.innerHTML='<div class="addrlist"><b style="font-size:14px">عنوان التوصيل</b>'+
   saved.map((a,i)=>`<label class="addrcard"><input type="radio" name="addrpick" value="${i}"><span><b>${esc(a.label||'عنوان')}</b> · ${esc(a.name)} · <span dir="ltr">${esc(a.phone)}</span><br><span class="note">${esc(a.gov)} - ${esc(a.city)} - ${esc(a.addr)}</span></span></label>`).join('')+
   `<label class="addrcard"><input type="radio" name="addrpick" value="new"><span><b>عنوان جديد</b><br><span class="note">اكتب عنوان تاني للطلب ده</span></span></label>`+
   '<button type="button" class="lnk" id="addredit" style="margin-top:6px">تعديل العنوان المختار</button></div>';
  box.querySelectorAll('input[name=addrpick]').forEach(r=>r.onchange=()=>pick(r.value));
  const ed=$('#addredit');if(ed)ed.onclick=()=>{flds.hidden=false;savelbl.hidden=false};
  const first=box.querySelector('input[name=addrpick]');if(first){first.checked=true;pick('0')}
 }
 if(signed&&C.api){
  fetch(C.api+'?action=addr_list&token='+encodeURIComponent(LGAuth.token())).then(r=>r.json()).then(r=>{
   if(r.ok&&r.list&&r.list.length){saved=r.list;renderAddrs()}
   else{flds.hidden=false;savelbl.hidden=false}
  }).catch(()=>{flds.hidden=false;savelbl.hidden=false});
 }else{flds.hidden=false;savelbl.hidden=true}
 const saveAddr=async()=>{
  if(!signed||!C.api||!savelbl||savelbl.hidden||!f.elements.saveaddr||!f.elements.saveaddr.checked)return;
  try{await fetch(C.api+'?action=addr_save&token='+encodeURIComponent(LGAuth.token())+'&name='+encodeURIComponent(f.elements.name.value)+'&phone='+encodeURIComponent(f.phone.value)+'&gov='+encodeURIComponent(f.gov.value)+'&city='+encodeURIComponent(f.city.value)+'&address='+encodeURIComponent(f.address.value)+'&label='+encodeURIComponent(f.city.value||'عنوان'))}catch(e){}
 };
 f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),file=fd.get('shot'),has=file&&file.size;
  if(!fd.get('payFrom')&&!has)return err('اكتب الرقم اللي حوّلت منه أو ارفع صورة التحويل.');
  const btn=f.querySelector('button:last-child');btn.disabled=true;btn.classList.add('load');btn.textContent='بيتبعت...';err('');
  try{const raw=Object.fromEntries([...fd].filter(([k])=>k!='shot'&&k!='addrpick'&&k!='saveaddr'));
   const body={...raw,items:L.map(l=>({id:l.p.id,qty:l.q})),shot:has?await shrink(file):'',stoken:(window.LGAuth&&LGAuth.token())||''};
   const r=C.api?await(await fetch(C.api,{method:'POST',body:JSON.stringify(body)})).json():{ok:1,id:'DEMO'+Date.now().toString(36).slice(-4).toUpperCase()};
   if(!r.ok)throw r.error;
   await saveAddr();
   done(r.id,L.some(l=>pre(l.p)),r.paid,r.due)}catch(x){err('حصلت مشكلة وطلبك ماتبعتش. جرّب تاني.');btn.disabled=false;btn.classList.remove('load');btn.textContent='ابعت الطلب'}};
 openDlg()}

const shrink=async f=>{const b=await createImageBitmap(f),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)};
function done(id,hasPre,paid,due){cart={};save();try{localStorage.lg_orders=JSON.stringify([...JSON.parse(localStorage.lg_orders||'[]'),id])}catch(e){}
 const msg=encodeURIComponent('أنا عملت طلب رقم '+id+' وعايز أتأكد إنه اتسجل');
 dlg.innerHTML=`<div class="in">${XB}<div class="ok">✓</div><h2 style="text-align:center">وصل طلبك</h2><p>رقم الطلب: <b>${esc(id)}</b></p><p>الطلب قيد التأكيد. هنراجع التحويل وبعدها نأكد معاك. احتفظ برقم الطلب علشان تتابعه.</p>${due?`<p class="note">دفعت دلوقتي <b>${Number(paid).toLocaleString('en-US')} ج.م</b> عربون، والباقي <b>${Number(due).toLocaleString('en-US')} ج.م</b> عند الاستلام.</p>`:''}${hasPre?'<p class="note"><b>فيه طلب مسبق في طلبك:</b> هنأكد معاك موعد الشحن لما يتحدد.</p>':''}<a class="btn wide" target="_blank" rel="noopener" href="https://wa.me/${C.wa}?text=${msg}">تأكيد على واتساب</a></div>`;closeX()}

/* ---- tracking ---- */
/* ---- tracking: رقم الطلب + الموبايل، ومراحل بتاريخها ووقتها ---- */
$('#tf').onsubmit=async e=>{e.preventDefault();const id=$('#tid').value.trim().toUpperCase(),ph=$('#tph').value.replace(/\D/g,''),o=$('#tres');if(!id||ph.length<10)return;
 if(!C.api){o.textContent='وضع تجريبي: الربط لسه ماتعملش.';return}
 o.innerHTML='<div class="sk"></div><div class="sk" style="width:60%"></div>';try{const r=await(await fetch(C.api+'?action=track&id='+encodeURIComponent(id)+'&phone='+encodeURIComponent(ph))).json();
  if(!r.ok){o.textContent='رقم الطلب أو رقم الموبايل غير مطابق. راجع البيانات وجرّب تاني.';return}
  if(r.status=='مرفوض'){o.textContent='الطلب ده اتعمله رفض. كلمنا على واتساب نراجعه معاك.';return}
  const stg=r.stages&&r.stages.length?r.stages:[{stage:'تم الاستلام',ts:r.date,by:''}];
  const fmt=t=>{try{return new Date(t).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(x){return ''}};
  o.innerHTML=`<div class="tlm">${stg.map((g,k)=>`<div class="tlrow"><span class="tldot${k==stg.length-1?' cur':''}"></span><div><b>${esc(g.stage)}</b><span class="note">${fmt(g.ts)}</span></div></div>`).join('')}</div>${r.due?`<p class="note">المدفوع: ${Number(r.paid).toLocaleString('en-US')} ج.م · المتبقي عند الاستلام: <b>${Number(r.due).toLocaleString('en-US')} ج.م</b></p>`:''}${r.kind=='طلب مسبق'||r.kind=='مختلط'?'<p class="note">فيه طلب مسبق في الطلب ده.</p>':''}<a class="btn ghost wide" style="margin-top:10px" href="#invoice?id=${encodeURIComponent(id)}${r.ivt?'&ivt='+encodeURIComponent(r.ivt):'&phone='+encodeURIComponent(ph)}">عرض الفاتورة</a>`}catch(x){o.textContent='حصلت مشكلة. جرّب تاني.'}};
try{const l=JSON.parse(localStorage.lg_orders||'[]').pop();if(l)$('#tid').value=l}catch(e){}
$('#waf').href='https://wa.me/'+C.wa;if(C.wa){$('#fwa').href='https://wa.me/'+C.wa}else{$('#fwa').hidden=true;$('#waf').hidden=true}

/* ---- chat ---- */
const msgs=$('#msgs');let cid=localStorage.lg_cid||(localStorage.lg_cid='C'+Math.random().toString(36).slice(2,10)),pend=0,poll;
const say=(t,u)=>{const d=document.createElement('div');d.className='m'+(u?' u':'');d.textContent=t;msgs.append(d);msgs.scrollTop=1e9};
const norm=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
function auto(t){const n=norm(t);
 const gv=Object.keys(C.gov).find(g=>n.includes(norm(g).replace(/^ال/,'')));if(gv&&/(شحن|توصيل|بكام|كام)/.test(n)){const pk2=C.delivery.find(d=>d.extra<0);return `الشحن لـ${gv}: ${egp(C.gov[gv])} (توصيل لحد البيت).${pk2?` الاستلام من مكتب شحن أرخص بـ ${egp(-pk2.extra)}.`:``}`}
 const pg=P.find(p=>n.includes(norm(p.name).replace(/^ال/,'')));
 if(pg&&/(سعر|بكام|كام|ثمن)/.test(n))return `${pg.name}: ${egp(pg.price)}${pre(pg)?' (حجز مسبق)':''}.`;
 if(pg&&/(كارت|كروت|عدد|فيها ايه|ايه)/.test(n))return `${pg.name}: ${pg.desc}`;
 if(/(ادفع|دفع|فودافون|تحويل)/.test(n))return `الدفع فودافون كاش على ${C.pay[0].v}. بعد التحويل اكتب الرقم اللي حوّلت منه أو ارفع صورة التحويل في صفحة الطلب.`;
 if(/(تتبع|طلبي|اوردر|طلب)/.test(n)&&/(فين|تتبع|حاله|حالة)/.test(n))return 'تقدر تتبع طلبك من قسم "تتبع طلبي" برقم الطلب اللي ظهرلك بعد الإرسال.';
 if(/(الالعاب|عندكم|متاح|ايه اللي)/.test(n))return 'عندنا: '+P.map(p=>`${p.name} (${egp(p.price)})`).join('، ')+'.';
 return null}
let askOpen=0;const greet=()=>{if(!msgs.children.length)say('أهلاً! اسألني عن الأسعار والشحن والدفع. لو سؤالك مش عندي هبعته لفريق لمّة ونرد عليك هنا.');if(pend)startPoll()};
$('#cf').onsubmit=async e=>{e.preventDefault();const t=$('#ct').value.trim();if(!t)return;$('#ct').value='';say(t,1);const a=auto(t);if(a)return say(a);
 if(!C.api)return say('الشات مع الفريق لسه مش متفعل.');
 try{const r=await(await fetch(C.api,{method:'POST',body:JSON.stringify({action:'chat',cid,text:t,who:''})})).json();
  if(!r.ok)return say(r.error=='limit'?'بعتّ كذا سؤال، استنى الرد وبعدين كمّل.':'حصلت مشكلة. جرّب تاني.');
  say('وصل سؤالك للفريق. هنرد عليك هنا خلال دقايق، وممكن ياخد وقت لو إحنا مش متاحين.');pend++;startPoll()}catch(x){say('حصلت مشكلة. جرّب تاني.')}};
const seen=new Set(JSON.parse(localStorage.lg_seen||'[]'));
function startPoll(){clearInterval(poll);if(!C.api)return;const go=async()=>{if(!askOpen)return;try{const r=await(await fetch(C.api+'?action=chat_poll&cid='+cid)).json();(r.replies||[]).forEach(x=>{const k=x.q+'|'+x.a;if(!seen.has(k)){seen.add(k);localStorage.lg_seen=JSON.stringify([...seen]);say(x.a);pend=Math.max(0,pend-1)}});if(!pend)clearInterval(poll)}catch(e){}};go();poll=setInterval(go,20000)}

const apan=$('#apan'),afab=$('#afab');
function askShow(v){askOpen=v;apan.hidden=!v;afab.classList.toggle('on',!!v);afab.setAttribute('aria-expanded',v?'true':'false');if(v){greet();setTimeout(()=>$('#ct').focus({preventScroll:true}),60)}else clearInterval(poll)}
afab.onclick=()=>askShow(!askOpen);$('#apx').onclick=()=>askShow(0);document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))askShow(1)});addEventListener('keydown',e=>{if(e.key=='Escape'&&askOpen)askShow(0)});
/* ---- router ---- */
const PAGES=['home','games','about','track','cart','login','orders','privacy','returns','staff','invoice'],ALIAS={shop:'games',tracking:'track',account:'login',my:'orders',team:'staff'},TT={home:'لمّة جيمز - Lamma Games',games:'الألعاب · لمّة جيمز',about:'عنّا · لمّة جيمز',track:'تتبع طلبي · لمّة جيمز',cart:'السلة · لمّة جيمز',login:'حسابي · لمّة جيمز',orders:'طلباتي · لمّة جيمز',privacy:'سياسة الخصوصية · لمّة جيمز',returns:'الشحن والاسترجاع · لمّة جيمز',staff:'منطقة الفريق · لمّة جيمز',invoice:'فاتورة · لمّة جيمز',ask:'اسأل لمّة · لمّة جيمز'};
let curPg='';
function route(){let k=decodeURIComponent(location.hash.slice(1)).split('?')[0]||'home';if(k=='ask'){askShow(1);history.replaceState(null,'','#'+(curPg||'home'));return}k=ALIAS[k]||k;const p=P.find(x=>x.id==k);const pg=p?'pp':(PAGES.includes(k)?k:'home');
 if(pg!='pp'&&boxCtl){boxCtl.dispose();boxCtl=null}
 if(pg=='pp'){renderPP(p);if(window.LGX)LGX.afterPP(p)}
 document.querySelectorAll('.page').forEach(s=>{const on=s.id=='pg-'+pg;s.hidden=!on;if(on&&curPg!=k){s.classList.remove('enter');void s.offsetWidth;s.classList.add('enter')}});
 const nk=p?'games':pg;document.querySelectorAll('[data-k]').forEach(a=>a.classList.toggle('on',a.dataset.k==nk));
 document.title=p?p.name+' · لمّة جيمز':TT[pg];if(pg=='home'||pg=='games')setTimeout(mountMinis,60);else killMinis();if(curPg!=k)scrollTo(0,0);curPg=k;revealScan()}
addEventListener('hashchange',route);
fetch('products.json').then(r=>r.json()).then(d=>{P=d;for(const i in cart)if(!P.find(p=>p.id==i))delete cart[i];grid();feat();homeFill();save();route()});

/* ---- reveals + motion ---- */
const revealScan=()=>{};
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
const ro=new MutationObserver(()=>document.querySelectorAll('#grid .card:not(.rv),#feat .card:not(.rv)').forEach((c,i)=>{c.classList.add('rv');c.style.transitionDelay=(i*80)+'ms';io?io.observe(c):c.classList.add('in')}));ro.observe($('#grid'),{childList:true});ro.observe($('#feat'),{childList:true});
window.addEventListener('load',()=>{if(still||!window.gsap)return;
 if(window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);gsap.to('.b1',{y:180,scrollTrigger:{scrub:.6,trigger:document.body,start:'top top',end:'bottom bottom'}});gsap.to('.b2',{y:-160,scrollTrigger:{scrub:.6,trigger:document.body,start:'top top',end:'bottom bottom'}})}});
