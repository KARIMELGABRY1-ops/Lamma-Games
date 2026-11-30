const $=s=>document.querySelector(s),C=window.LG,dlg=$('#dlg'),egp=n=>n.toLocaleString('ar-EG')+' ج.م';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let P=[],boxes=[],cart=JSON.parse(localStorage.lg_cart||'{}');
const save=()=>{localStorage.lg_cart=JSON.stringify(cart);$('#cn').textContent=Object.values(cart).reduce((a,b)=>a+b,0)};
const X=()=>dlg.querySelector('.x').onclick=()=>dlg.close();
const XB='<button class="x" aria-label="إغلاق">✕</button>';

function mkBox(p,H){const k=H/p.size[1],[w,h,d]=p.size.map(x=>x*k),el=document.createElement('div');el.className='box';
 const F={front:[w,h,`translateZ(${d/2}px)`],back:[w,h,`rotateY(180deg) translateZ(${d/2}px)`],right:[d,h,`rotateY(90deg) translateZ(${w/2}px)`],left:[d,h,`rotateY(-90deg) translateZ(${w/2}px)`],top:[w,d,`rotateX(90deg) translateZ(${h/2}px)`],bottom:[w,d,`rotateX(-90deg) translateZ(${h/2}px)`]};
 for(const n in F){const[a,b,t]=F[n],f=document.createElement('div');f.className='f';
  f.style.cssText=`width:${a}px;height:${b}px;margin:${-b/2}px 0 0 ${-a/2}px;transform:${t};background-image:url(${p.dir}${n}.jpg)`;
  if(n=='front'){const i=new Image();i.onerror=()=>f.textContent=p.name;i.src=p.dir+'front.jpg'}el.append(f)}
 return el}
function mkStage(p,H){const s=document.createElement('div'),b={el:mkBox(p,H),ry:-30,rx:-14};s.className='stage';s.append(b.el);boxes.push(b);let x,y;
 s.onpointerdown=e=>{b.drag=1;x=e.clientX;y=e.clientY;s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(!b.drag)return;b.ry+=(e.clientX-x)*.6;b.rx=Math.max(-80,Math.min(80,b.rx-(e.clientY-y)*.4));x=e.clientX;y=e.clientY};
 s.onpointerup=()=>b.drag=0;return s}
(function loop(){boxes=boxes.filter(b=>b.el.isConnected);for(const b of boxes){if(!b.drag&&!still)b.ry+=.45;b.el.style.transform=`rotateX(${b.rx}deg) rotateY(${b.ry}deg)`}requestAnimationFrame(loop)})();

fetch('products.json').then(r=>r.json()).then(d=>{P=d;for(const i in cart)if(!P.find(p=>p.id==i))delete cart[i];save();
 $('#heroBox').append(mkStage(P.find(p=>p.featured)||P[0],250));
 P.forEach(p=>{const c=document.createElement('article');c.className='card';c.append(mkStage(p,170));
  c.insertAdjacentHTML('beforeend',`<div class="info"><div><h3>${p.name}</h3><span>${egp(p.price)}</span></div><button>التفاصيل</button></div>`);
  c.onclick=()=>show(p);$('#grid').append(c)})});

function show(p){dlg.innerHTML=`${XB}<h2>${p.name}</h2><div id="ds"></div><p>${p.desc}</p><ul class="chips"><li>${p.players} لاعبين</li><li>${p.time}</li><li>سن ${p.age}</li><li>${p.cards} كارت</li></ul><div class="info"><strong>${egp(p.price)}</strong><button id="add">أضف للسلة</button></div>`;
 $('#ds').append(mkStage(p,230));X();$('#add').onclick=()=>{cart[p.id]=(cart[p.id]||0)+1;save();checkout()};dlg.open||dlg.showModal()}
$('#cartBtn').onclick=checkout;

function checkout(){
 if(!Object.keys(cart).length){dlg.innerHTML=`${XB}<h2>السلة فاضية</h2><p>اختار لعبة وضيفها للسلة.</p>`;X();return dlg.open||dlg.showModal()}
 dlg.innerHTML=`${XB}<h2>طلبك</h2><div id="items"></div><form id="f">
 <label>الاسم<input name="name" required></label>
 <label>رقم الموبايل<input name="phone" type="tel" pattern="01[0-9]{9}" inputmode="numeric" placeholder="01xxxxxxxxx" required></label>
 <label>المحافظة<select name="gov" required><option value="">اختار</option>${Object.keys(C.gov).map(g=>`<option>${g}</option>`).join('')}</select></label>
 <label>المدينة / المنطقة<input name="city" required></label>
 <label>العنوان بالتفصيل<textarea name="address" rows="2" required></textarea></label>
 <fieldset><legend>طريقة الاستلام</legend>${C.delivery.map((d,i)=>`<label class="opt"><input type="radio" name="delivery" value="${d.id}" ${i?'':'checked'}> ${d.label}</label>`).join('')}</fieldset>
 <div class="pay"><p>حوّل الإجمالي على أي رقم من دول:</p>${C.pay.map(p=>`<p><b>${p.n}:</b> <bdi>${p.v}</bdi></p>`).join('')}
 <label>الرقم اللي حوّلت منه<input name="payFrom" type="tel"></label>
 <label>أو ارفع صورة التحويل<input name="shot" type="file" accept="image/*"></label><small>اكتب الرقم أو ارفع الصورة (أو الاتنين).</small></div>
 <p id="tot" class="tot"></p><p id="err" role="alert"></p><button>ابعت الطلب</button></form>`;
 X();const f=$('#f'),err=m=>$('#err').textContent=m;
 const di=()=>{$('#items').innerHTML=Object.entries(cart).map(([i,q])=>{const p=P.find(x=>x.id==i);return `<div class="it"><span>${p.name}</span><span><button type="button" data-i="${i}" data-d="-1">−</button> ${q} <button type="button" data-i="${i}" data-d="1">+</button></span><b>${egp(p.price*q)}</b></div>`}).join('')};
 const calc=()=>{const sub=Object.entries(cart).reduce((a,[i,q])=>a+P.find(p=>p.id==i).price*q,0),g=f.gov.value,ex=(C.delivery.find(d=>d.id==f.delivery.value)||{}).extra||0,fee=g?Math.max(0,(C.gov[g]||0)+ex):0;
  $('#tot').textContent=g?`المنتجات ${egp(sub)} + الشحن ${egp(fee)} = ${egp(sub+fee)}`:`المنتجات ${egp(sub)} (الشحن بيتحسب بعد اختيار المحافظة)`;return{sub,fee}};
 di();calc();f.onchange=calc;
 $('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i;cart[i]=(cart[i]||0)+ +b.dataset.d;if(cart[i]<=0)delete cart[i];save();Object.keys(cart).length?(di(),calc()):checkout()};
 f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),file=fd.get('shot'),has=file&&file.size;
  if(!fd.get('payFrom')&&!has)return err('اكتب الرقم اللي حوّلت منه أو ارفع صورة التحويل.');
  const btn=f.querySelector('button:last-child');btn.disabled=true;btn.textContent='بيتبعت...';err('');
  try{const body={...Object.fromEntries([...fd].filter(([k])=>k!='shot')),items:Object.entries(cart).map(([id,qty])=>({id,qty})),fee:calc().fee,shot:has?await shrink(file):''};
   const r=C.api?await(await fetch(C.api,{method:'POST',body:JSON.stringify(body)})).json():{ok:1,id:'DEMO'+Date.now().toString(36).slice(-4).toUpperCase()};
   if(!r.ok)throw r.error;done(r.id)}catch(x){err('حصلت مشكلة وطلبك ماتبعتش. جرّب تاني.');btn.disabled=false;btn.textContent='ابعت الطلب'}}}
function done(id){cart={};save();localStorage.lg_orders=JSON.stringify([...JSON.parse(localStorage.lg_orders||'[]'),id]);
 dlg.innerHTML=`${XB}<h2>وصل طلبك</h2><p>رقم الطلب: <b>${id}</b></p><p>الطلب قيد التأكيد. هنراجع التحويل وبعدها نأكد عليك. احتفظ برقم الطلب علشان تتابعه.</p>`;X()}
const shrink=async f=>{const b=await createImageBitmap(f),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)};
$('#track').onclick=()=>{const id=prompt('اكتب رقم طلبك',(JSON.parse(localStorage.lg_orders||'[]').slice(-1)[0])||'');if(!id)return;
 if(!C.api)return alert('وضع تجريبي: الربط لسه ماتعملش.');
 fetch(C.api+'?action=status&id='+encodeURIComponent(id.trim())).then(r=>r.json()).then(r=>alert(r.ok?'حالة الطلب: '+r.status:'مفيش طلب بالرقم ده'))};
save();
