/* 3D box viewer (three.js r149). Drag to rotate; slow auto-spin until touched. */
window.mountBox=function(el,base,o){
 o=o||{};const T=THREE;let R;
 try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});if(!R.getContext())return null}catch(e){return null}
 const W=()=>el.clientWidth||300,H=()=>el.clientHeight||400;const fit=()=>{const a=W()/H(),k=Math.tan(10*Math.PI/180),dz=Math.max(5.7/k,4.7/(k*a));cam.position.z=o.sway?Math.max(dz*1.45,51*(a>1?1:1)):dz*1.06};
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W(),H());R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.NoToneMapping;
 el.append(R.domElement);R.domElement.className='cv';
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(20,W()/H(),.1,200);cam.position.set(0,0,35);fit();
 sc.add(new T.AmbientLight(0xffffff,1));
 const ld=new T.TextureLoader(),aniso=R.capabilities.getMaxAnisotropy();
 const mat=n=>{const t=ld.load(base+n+'.jpg',()=>{ready=1;kick()});t.encoding=T.sRGBEncoding;t.anisotropy=aniso;return new T.MeshBasicMaterial({map:t})};
 let ready=0;
 const mats=['right','left','top','bottom','front','back'].map(mat);
 const lidOn=!!o.lid;if(lidOn)mats[2]=new T.MeshBasicMaterial({visible:false});
 const box=new T.Mesh(new T.BoxGeometry(6.6,9.7,2.2),mats);
 const g=new T.Group();g.add(box);sc.add(g);
 var extra0=null;{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(60,40,20,.45)');gr.addColorStop(1,'rgba(60,40,20,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);const sh=new T.Mesh(new T.PlaneGeometry(10,5),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=-5.5;sc.add(sh);extra0=sh}
 let hinge=null,openT=0,openTo=0,extra=[];
 if(lidOn){const card=new T.Color('#e6d9bd');
  const inner=new T.Mesh(new T.BoxGeometry(6.5,9.6,2.1),new T.MeshStandardMaterial({color:card,side:T.BackSide,roughness:.9}));g.add(inner);
  const stack=new T.Mesh(new T.BoxGeometry(5.9,.5,1.7),new T.MeshStandardMaterial({color:0xf4ead5,roughness:.8}));stack.position.y=4.25;g.add(stack);
  hinge=new T.Group();hinge.position.set(0,4.85,-1.1);g.add(hinge);
  const pg=new T.PlaneGeometry(6.6,2.2);
  const topTex=ld.load(base+'top.jpg',()=>kick());topTex.encoding=T.sRGBEncoding;topTex.anisotropy=aniso;
  const outer=new T.Mesh(pg,new T.MeshBasicMaterial({map:topTex}));outer.rotation.x=-Math.PI/2;outer.position.z=1.1;hinge.add(outer);
  const under=new T.Mesh(pg,new T.MeshStandardMaterial({color:card,side:T.BackSide,roughness:.9}));under.rotation.x=-Math.PI/2;under.position.set(0,-.01,1.1);hinge.add(under);
  extra=[inner,stack,outer,under,pg]}
 let ry=-.4,rx=.05,vy=0,vx=0,drag=0,lx=0,ly=0,idle=0,raf=0,dead=0,t0=performance.now();
 const spin=!o.still||o.sway;
 function frame(t){raf=0;if(dead)return;const _t=window.__lt;
  if(o.sway){ry=-.45+Math.sin(t/1500)*.5;rx=.12+Math.sin(t/2300)*.05}
  else if(!drag){ if(Math.abs(vy)>.0002||Math.abs(vx)>.0002){ry+=vy;rx+=vx;vy*=.93;vx*=.93;rx+=(0-rx)*.01}
   else if(spin&&!openTo&&t-idle>2200){ry+=.006;rx+=(.05-rx)*.03} }
  if(hinge){const dt=openT!=openTo;if(dt){const st=Math.min(.1,(t-(window.__lt||t))/1000/.9+.0001);openT+=Math.sign(openTo-openT)*Math.max(st,.004);if(Math.abs(openTo-openT)<Math.max(st,.004))openT=openTo}
   const e=openT*openT*(3-2*openT);window.__ot=[openT,openTo,rx,ry];hinge.rotation.x=-1.95*e;if(!drag){const tx=.05+.55*e;rx+=(tx-rx)*(dt?.08:0);if(openTo&&dt)ry+=((-.3)-ry)*.08}}
  rx=Math.max(-.9,Math.min(.9,rx));g.rotation.set(rx,ry,0);R.render(sc,cam);window.__lt=t;
  if(drag||(spin&&!openTo)||openT!=openTo||Math.abs(vy)>.0002||Math.abs(vx)>.0002)kick()}
 function kick(){if(!raf&&!dead&&visible)raf=requestAnimationFrame(frame)}
 let visible=true;const io=window.IntersectionObserver?new IntersectionObserver(e=>{visible=e[0].isIntersecting;kick()}):null;io&&io.observe(el);
 const c=R.domElement;c.style.touchAction='pan-y';if(o.sway){c.style.pointerEvents='none'}else{
 c.addEventListener('pointerdown',e=>{drag=1;lx=e.clientX;ly=e.clientY;vy=vx=0;c.setPointerCapture(e.pointerId);const h=document.getElementById('hint');if(h)h.classList.add('gone')});
 c.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;vy=dx*.011;vx=dy*.008;ry+=vy;rx+=vx;kick()});
 const up=()=>{drag=0;idle=performance.now();kick()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);}
 const rs=()=>{R.setSize(W(),H());cam.aspect=W()/H();fit();cam.updateProjectionMatrix();kick()};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,200));const ro=window.ResizeObserver?new ResizeObserver(()=>{if(el.clientWidth&&(R.domElement.width!=Math.round(el.clientWidth*R.getPixelRatio())||R.domElement.height!=Math.round(el.clientHeight*R.getPixelRatio())))rs()}):null;ro&&ro.observe(el);
 const vis=()=>{if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
 kick();
 return{open(){openTo=1;kick()},close(){openTo=0;kick()},dispose(){dead=1;ro&&ro.disconnect();cancelAnimationFrame(raf);removeEventListener('resize',rs);document.removeEventListener('visibilitychange',vis);io&&io.disconnect();mats.forEach(m=>{m.map&&m.map.dispose();m.dispose()});extra.forEach(x=>{x.geometry&&x.geometry.dispose();x.material&&(x.material.map&&x.material.map.dispose(),x.material.dispose())});box.geometry.dispose();R.dispose();c.remove()}}};
