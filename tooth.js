/* Scroll cinematic: a cracked, decayed tooth rebuilds itself, decay and germs leave. */
(function(){
const T=window.THREE,cv=document.getElementById('tooth3d'),hero=document.querySelector('.hero.cine');
if(!T||!cv||!hero)return;
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
const img=document.querySelector('.stage .tooth'),cap=document.getElementById('cap');
cv.style.display='block';if(img)img.style.display='none';
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};

/* scene + lights */
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,50);C.position.set(0,.1,11);C.lookAt(0,0,0);
S.add(new T.HemisphereLight(0xffffff,0x8fb0d8,.7));
const key=new T.DirectionalLight(0xffffff,.95);key.position.set(3,4,6);S.add(key);
const rim=new T.DirectionalLight(0x7fc4ff,.7);rim.position.set(-4,2,-4);S.add(rim);
const warm=new T.PointLight(0xfff0dd,.5,20);warm.position.set(-2,1,5);S.add(warm);
const G=new T.Group();G.position.y=.4;S.add(G);

/* tooth shape: molar crown with cusps + two roots */
const CT=(x,y,z)=>{const f=y<0?1+.3*y:1;let Y=y*.85+.35;
 if(y>0)Y+=y*(.16*(.5+.5*Math.cos(4.2*x)*Math.cos(4.2*z))-.1*Math.exp(-z*z*8));
 return[x*1.15*f,Y,z*f]};
const U0=[.25,.8,.55],ul=Math.hypot(U0[0],U0[1],U0[2]),U=U0.map(v=>v/ul);
const CP=CT(U[0],U[1],U[2]),DP=CT(U[0]*.9,U[1]*.9,U[2]*.9);   /* cavity spot */
const cg=new T.SphereGeometry(1,56,40),cp=cg.attributes.position;
for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),p0=CT(x,y,z),
 w=sm(.6,0,Math.hypot(p0[0]-CP[0],p0[1]-CP[1],p0[2]-CP[2])),q=1-.12*w*w,p=CT(x*q,y*q,z*q);cp.setXYZ(i,p[0],p[1],p[2])}
const geos=[cg];
[-1,1].forEach(s=>{const g=new T.CylinderGeometry(.3,.07,1.9,20,12,true),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),t=(.95-y)/1.9;p.setX(i,p.getX(i)+s*(.4+.32*t*t));p.setY(i,y-1.1);p.setZ(i,p.getZ(i)+.14*Math.sin(t*3.1))}
 geos.push(g)});
geos.forEach(g=>g.computeVertexNormals());

/* break into jagged chunks (noisy nearest-seed split of every triangle) */
const seeds=[[-.7,.6,.25,1],[.55,.75,.4,1],[-.15,.55,-.7,1],[.85,.1,-.2,1],[-.75,-.05,-.3,1],[-.8,-1.5,0,1],[.8,-1.5,0,1],[-.25,1.05,.5,2.3],[.95,.35,.55,2.1]];
const B=seeds.map(()=>({p:[],n:[]}));
geos.forEach(g0=>{const g=g0.toNonIndexed(),P=g.attributes.position.array,N=g.attributes.normal.array;
 for(let i=0;i<P.length;i+=9){const cx=(P[i]+P[i+3]+P[i+6])/3,cy=(P[i+1]+P[i+4]+P[i+7])/3,cz=(P[i+2]+P[i+5]+P[i+8])/3;
  let b=0,bd=1e9;seeds.forEach((s,j)=>{const d=Math.hypot(cx-s[0],cy-s[1],cz-s[2])*s[3]+.22*Math.sin(cx*31+cy*47+cz*23)*Math.cos(cx*17-cz*29);if(d<bd){bd=d;b=j}});
  for(let m=0;m<9;m++){B[b].p.push(P[i+m]);B[b].n.push(N[i+m])}}});
const solid=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.7,clearcoatRoughness:.25}),
 inner=new T.MeshStandardMaterial({color:0x3b2417,roughness:.9,side:T.BackSide});
const CH=[];
B.forEach((b,j)=>{if(!b.p.length)return;const n=b.p.length/3;let cx=0,cy=0,cz=0;
 for(let i=0;i<b.p.length;i+=3){cx+=b.p[i];cy+=b.p[i+1];cz+=b.p[i+2]}cx/=n;cy/=n;cz/=n;
 const ps=[],w=new Float32Array(n);let ws=0;
 for(let i=0;i<n;i++){const x=b.p[i*3],y=b.p[i*3+1],z=b.p[i*3+2];ps.push(x-cx,y-cy,z-cz);w[i]=sm(.62,0,Math.hypot(x-CP[0],y-CP[1],z-CP[2]));ws+=w[i]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
 const col=new Float32Array(n*3);g.setAttribute('color',new T.BufferAttribute(col,3));
 const gr=new T.Group();gr.add(new T.Mesh(g,solid),new T.Mesh(g,inner));G.add(gr);
 const s=seeds[j],l=Math.hypot(s[0],s[1],s[2])||1,dy=(j>4&&j<7)?-.4:.2;
 CH.push({gr,g,cx,cy,cz,w,ws,col,ph:rnd()*6,
  o:[s[0]/l*1.5+(rnd()-.5)*.6,s[1]/l*1.5+dy+(rnd()-.5)*.6,s[2]/l*1.7+(rnd()-.5)*.6],
  r:[(rnd()-.5)*2.4,(rnd()-.5)*2.4,(rnd()-.5)*2.4]})});

/* colour: yellow + brown/black decay -> clean ivory */
let lc=-1;
const paint=cl=>{if(Math.abs(cl-lc)<.004)return;lc=cl;const b=[.82+.15*cl,.7+.25*cl,.44+.46*cl];
 CH.forEach(c=>{const a=c.col;for(let i=0;i<c.w.length;i++){const w=c.w[i],q=w*(1-cl),d=sm(.45,.95,w),
  sr=.42-.34*d,sg=.26-.215*d,sb=.12-.09*d;a[i*3]=b[0]+(sr-b[0])*q;a[i*3+1]=b[1]+(sg-b[1])*q;a[i*3+2]=b[2]+(sb-b[2])*q}
  c.g.attributes.color.needsUpdate=true})};

/* decay blob sitting in the cavity */
const hc=CH.reduce((a,c)=>c.ws>a.ws?c:a,CH[0]),bg=new T.IcosahedronGeometry(.17,2),bp=bg.attributes.position;
for(let i=0;i<bp.count;i++){const s=1+.25*Math.sin(bp.getX(i)*40+bp.getY(i)*23)*Math.cos(bp.getZ(i)*31);bp.setXYZ(i,bp.getX(i)*s,bp.getY(i)*s*.8,bp.getZ(i)*s)}
bg.computeVertexNormals();
const blob=new T.Mesh(bg,new T.MeshStandardMaterial({color:0x140b07,roughness:.9}));
blob.position.set(DP[0]-hc.cx,DP[1]-hc.cy,DP[2]-hc.cz);hc.gr.add(blob);

/* germs (spiky cocci, rods with flagella) and dark decay flecks */
const GM=[],Y=new T.Vector3(0,1,0);
const mk=type=>{const gr=new T.Group(),
 mt=type==2?new T.MeshStandardMaterial({color:0x1e120a,roughness:.95,flatShading:true,transparent:true}):
 new T.MeshStandardMaterial({color:type?0xb5c23c:0x86a82a,emissive:type?0x2e3305:0x1f3305,roughness:.45,transparent:true});
 if(type==0){gr.add(new T.Mesh(new T.SphereGeometry(.1,16,12),mt));
  for(let i=0;i<14;i++){const c=new T.Mesh(new T.ConeGeometry(.025,.09,6),mt),v=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize();c.position.copy(v).multiplyScalar(.13);c.quaternion.setFromUnitVectors(Y,v);gr.add(c)}}
 else if(type==1){gr.add(new T.Mesh(new T.CylinderGeometry(.055,.055,.2,12),mt));
  [.1,-.1].forEach(y=>{const s=new T.Mesh(new T.SphereGeometry(.055,12,10),mt);s.position.y=y;gr.add(s)});
  for(let i=0;i<3;i++){const k=i-1,cu=new T.CatmullRomCurve3([new T.Vector3(0,-.15,0),new T.Vector3(.07*k,-.25,.05),new T.Vector3(-.05*k,-.35,-.04),new T.Vector3(.06,-.46,.03)]);gr.add(new T.Mesh(new T.TubeGeometry(cu,12,.007,5),mt))}}
 else gr.add(new T.Mesh(new T.IcosahedronGeometry(.05+rnd()*.04,0),mt));
 gr.visible=false;G.add(gr);
 const a=new T.Vector3((rnd()-.5)*1.8,rnd()*1.1-.2,.2+rnd()*.8).normalize();
 GM.push({gr,mt,a,d:2.2+rnd()*1.8,p0:.5+rnd()*.15,ph:rnd()*6,s:[rnd()*2,rnd()*2,rnd()*2]})};
for(let i=0;i<8;i++)mk(0);for(let i=0;i<6;i++)mk(1);for(let i=0;i<10;i++)mk(2);

/* size + scroll progress */
const rs=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};
rs();addEventListener('resize',rs);
let tgt=0,cur=rm?1:0,tm=0,st=-1;
const calc=()=>{if(rm){tgt=1;return}const h=hero.offsetHeight-innerHeight;tgt=Math.min(1,Math.max(0,scrollY/(h>0?h:1)))};
addEventListener('scroll',calc,{passive:true});calc();if(rm)cur=1;

(function loop(t){requestAnimationFrame(loop);tm=t*.001;cur+=(tgt-cur)*.09;const p=cur;
 if(scrollY>hero.offsetHeight+100)return;
 const e=eio(Math.min(1,p/.55));
 CH.forEach(c=>{c.gr.position.set(c.cx+c.o[0]*(1-e),c.cy+c.o[1]*(1-e)+Math.sin(tm*1.2+c.ph)*.04*(1-e),c.cz+c.o[2]*(1-e));
  c.gr.rotation.set(c.r[0]*(1-e),c.r[1]*(1-e),c.r[2]*(1-e))});
 paint(sm(.5,.95,p));
 const bs=1-sm(.5,.85,p);blob.visible=bs>.01;blob.scale.setScalar(Math.max(bs,.001));
 GM.forEach(g=>{const k=Math.min(1,Math.max(0,(p-g.p0)/.3));g.gr.visible=k>0&&k<1;if(!g.gr.visible)return;
  const o=eo(k);g.gr.position.set(DP[0]+g.a.x*g.d*o+Math.sin(tm*2+g.ph)*.06,DP[1]+g.a.y*g.d*o+Math.cos(tm*2.3+g.ph)*.06,DP[2]+g.a.z*g.d*o);
  g.gr.scale.setScalar(Math.min(1,k*6)*(1+.6*o));g.gr.rotation.set(tm*g.s[0],tm*g.s[1],tm*g.s[2]);g.mt.opacity=1-sm(.7,1,k)});
 G.rotation.y=-.6*(1-p);G.rotation.x=.08;
 R.render(S,C);
 const s=p<.45?0:p<.92?1:2;if(cap&&s!==st){st=s;cap.textContent=['Cracked & decayed','Rebuilding\u2026','Healthy again. Restored by Pride Dental Care'][s]}
})(0);
})();
