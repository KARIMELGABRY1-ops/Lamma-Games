/* 3D box viewer (three.js r149). Drag to rotate; slow auto-spin until touched. */
window.mountBox=function(el,base,o){
 o=o||{};const T=THREE;let R;
 try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});if(!R.getContext())return null}catch(e){return null}
 const W=()=>el.clientWidth||300,H=()=>el.clientHeight||400;
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W(),H());R.outputEncoding=T.sRGBEncoding;
 el.append(R.domElement);R.domElement.className='cv';
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,W()/H(),.1,100);cam.position.set(0,0,o.sway?36:27);
 sc.add(new T.HemisphereLight(0xffffff,0xd8c9ae,1.05));
 const d=new T.DirectionalLight(0xffffff,.55);d.position.set(-4,6,10);sc.add(d);
 const ld=new T.TextureLoader(),aniso=R.capabilities.getMaxAnisotropy();
 const mat=n=>{const t=ld.load(base+n+'.jpg',()=>{ready=1;kick()});t.encoding=T.sRGBEncoding;t.anisotropy=aniso;return new T.MeshStandardMaterial({map:t,roughness:.62,metalness:0})};
 let ready=0;
 const mats=['right','left','top','bottom','front','back'].map(mat);
 const box=new T.Mesh(new T.BoxGeometry(6.6,9.7,2.2),mats);
 const g=new T.Group();g.add(box);sc.add(g);
 let ry=-.55,rx=.14,vy=0,vx=0,drag=0,lx=0,ly=0,idle=0,raf=0,dead=0,t0=performance.now();
 const spin=!o.still||o.sway;
 function frame(t){raf=0;if(dead)return;
  if(o.sway){ry=-.45+Math.sin(t/1500)*.5;rx=.12+Math.sin(t/2300)*.05}
  else if(!drag){ if(Math.abs(vy)>.0002||Math.abs(vx)>.0002){ry+=vy;rx+=vx;vy*=.93;vx*=.93;rx+=(0-rx)*.01}
   else if(spin&&t-idle>2200){ry+=.006;rx+=(.14-rx)*.03} }
  rx=Math.max(-.9,Math.min(.9,rx));g.rotation.set(rx,ry,0);R.render(sc,cam);
  if(drag||spin||Math.abs(vy)>.0002||Math.abs(vx)>.0002)kick()}
 function kick(){if(!raf&&!dead&&visible)raf=requestAnimationFrame(frame)}
 let visible=true;const io=window.IntersectionObserver?new IntersectionObserver(e=>{visible=e[0].isIntersecting;kick()}):null;io&&io.observe(el);
 const c=R.domElement;c.style.touchAction='pan-y';if(o.sway){c.style.pointerEvents='none'}else{
 c.addEventListener('pointerdown',e=>{drag=1;lx=e.clientX;ly=e.clientY;vy=vx=0;c.setPointerCapture(e.pointerId);const h=document.getElementById('hint');if(h)h.classList.add('gone')});
 c.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;vy=dx*.011;vx=dy*.008;ry+=vy;rx+=vx;kick()});
 const up=()=>{drag=0;idle=performance.now();kick()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);}
 const rs=()=>{R.setSize(W(),H());cam.aspect=W()/H();cam.updateProjectionMatrix();kick()};addEventListener('resize',rs);
 const vis=()=>{if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
 kick();
 return{dispose(){dead=1;cancelAnimationFrame(raf);removeEventListener('resize',rs);document.removeEventListener('visibilitychange',vis);io&&io.disconnect();mats.forEach(m=>{m.map.dispose();m.dispose()});box.geometry.dispose();R.dispose();c.remove()}}};
