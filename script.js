const $=(s,r=document)=>[...r.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* page transition: only for real page changes */
const cu=document.querySelector('.curtain');cu.classList.remove('go');cu.classList.add('out');
addEventListener('pageshow',e=>{if(e.persisted){cu.classList.remove('go');cu.classList.add('out')}});
$('a[href]').forEach(a=>{a.addEventListener('click',e=>{const u=new URL(a.href,location.href);
if(a.target||u.origin!==location.origin||u.protocol==='tel:'||(u.pathname===location.pathname&&u.search===location.search))return;
e.preventDefault();cu.classList.remove('out');cu.classList.add('go');setTimeout(()=>{location.href=u.href},520)})});
/* contact form -> WhatsApp */
const cf=document.getElementById('cform');if(cf)cf.onsubmit=e=>{e.preventDefault();const d=new FormData(cf);
const t=`Hello Pride Dental Care, I am ${d.get('name')} (${d.get('phone')}). Service: ${d.get('service')}. ${d.get('msg')}`;
const u='https://api.whatsapp.com/send?phone=919811030103&text='+encodeURIComponent(t);if(!window.open(u,'_blank'))location.href=u};
/* flying cards */
const dirs=[['-160px','60px','30deg','-35deg'],['0px','160px','55deg','0deg'],['160px','60px','30deg','35deg']];
$('.grid').forEach(g=>$('.fly',g).forEach((c,i)=>{const d=dirs[i%3];c.style.cssText+=`--x:${d[0]};--y:${d[1]};--a:${d[2]};--b:${d[3]};--d:${(i%4)*.09}s`}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$('.fly').forEach(e=>io.observe(e));
/* card tilt + glow */
$('.card:not(#cform)').forEach(c=>{c.onmousemove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--ry',(x-.5)*14+'deg');c.style.setProperty('--rx',(.5-y)*14+'deg');c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')};c.onmouseleave=()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
/* hero tooth follows pointer */
const st=document.querySelector('.stage');if(st&&!rm){const t=st.querySelector('.tooth');document.addEventListener('mousemove',e=>{t.style.setProperty('--ry',(e.clientX/innerWidth-.5)*40+'deg');t.style.setProperty('--rx',(.5-e.clientY/innerHeight)*30+'deg')})}
/* counters */
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const n=+e.target.dataset.n;let s=null;const f=t=>{s=s||t;const p=Math.min((t-s)/1800,1);e.target.textContent=Math.round(n*(1-Math.pow(1-p,4)))+'+';p<1&&requestAnimationFrame(f)};requestAnimationFrame(f)}));
$('[data-n]').forEach(e=>co.observe(e));
/* 3D background */
(function(){const cv=document.getElementById('bg');if(!cv||!window.THREE||rm)return;
const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,.1,100);C.position.z=14;
S.add(new THREE.AmbientLight(0xffffff,.9));const L=new THREE.DirectionalLight(0xffffff,.8);L.position.set(5,8,10);S.add(L);
const cols=[0x2FB4FF,0x0A5BC4,0xBFE3F2,0xffffff,0x8FD3FF,0x6FA8F0],geos=[new THREE.IcosahedronGeometry(1,1),new THREE.SphereGeometry(1,24,24),new THREE.TorusGeometry(.8,.3,16,40),new THREE.OctahedronGeometry(1)];
const M=[];for(let i=0;i<34;i++){const m=new THREE.Mesh(geos[i%4],new THREE.MeshStandardMaterial({color:cols[i%6],roughness:.35,metalness:.1,transparent:true,opacity:.55}));
m.position.set((Math.random()-.5)*34,(Math.random()-.5)*40,(Math.random()-.5)*14-2);const s=.3+Math.random()*.9;m.scale.setScalar(s);m.userData={r:(Math.random()-.5)*.012,f:Math.random()*6,y:m.position.y};S.add(m);M.push(m)}
const rs=()=>{R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,2));C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};rs();addEventListener('resize',rs);
let mx=0,my=0;addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
(function a(t){t*=.001;M.forEach(m=>{m.rotation.x+=m.userData.r;m.rotation.y+=m.userData.r*1.4;m.position.y=m.userData.y+Math.sin(t+m.userData.f)*.6});
C.position.x+=(mx*3-C.position.x)*.04;C.position.y+=((-my*2-scrollY*.012)-C.position.y)*.05;C.lookAt(0,C.position.y,0);R.render(S,C);requestAnimationFrame(a)})(0)})();
