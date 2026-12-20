/* Scroll cinematic using the real tooth photo: it starts cracked + decayed in pieces,
   rebuilds on scroll, then decay and germs leave and it turns clean white. */
(function(){
const T=window.THREE,D=window.TOOTH,cv=document.getElementById('tooth3d'),hero=document.querySelector('.hero.cine');
if(!T||!D||!cv||!hero)return;
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
const img=document.querySelector('.stage .tooth'),cap=document.getElementById('cap');
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};

const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,50);C.position.set(0,0,11);C.lookAt(0,0,0);
S.add(new T.HemisphereLight(0xffffff,0x8fb0d8,.8));
const key=new T.DirectionalLight(0xffffff,.9);key.position.set(3,4,6);S.add(key);
const G=new T.Group();S.add(G);
const Hh=3.8,Ww=Hh*D.w/D.h,CPw=[(D.cav[0]-.5)*Ww,(.5-D.cav[1])*Hh,.05];
const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
Promise.all([ld(D.clean),ld(D.sick)]).then(a=>{if(a[0]&&a[1])build(a[0],a[1])});

function build(ic,is){
/* alpha mask of the cutout (so empty cells are skipped) */
const mc=document.createElement('canvas');mc.width=D.w;mc.height=D.h;const mx=mc.getContext('2d');mx.drawImage(ic,0,0,D.w,D.h);
const A=mx.getImageData(0,0,D.w,D.h).data,cl=(x,m)=>Math.min(m,Math.max(0,x));
const al=(u,v)=>A[(cl(Math.round(v*(D.h-1)),D.h-1)*D.w+cl(Math.round(u*(D.w-1)),D.w-1))*4+3];

/* grid of the photo, split into jagged pieces (noisy nearest-seed) */
const nx=44,ny=Math.round(nx*D.h/D.w),W1=nx+1;
const seeds=[[.18,.14,1],[.5,.1,1],[.82,.14,1],[.22,.36,1],[.5,.3,1],[.8,.36,1],[.2,.7,1],[.52,.72,1],[.8,.68,1],[.62,.5,2.2],[.12,.03,2.4]];
const pick=(u,v)=>{let b=0,bd=1e9;const x=u*D.w,y=v*D.h;
 seeds.forEach((s,j)=>{const d=Math.hypot(x-s[0]*D.w,y-s[1]*D.h)/100*s[2]+.2*Math.sin(x*.09+y*.13)*Math.cos(x*.11-y*.07)+.07*Math.sin(x*.31+y*.23);if(d<bd){bd=d;b=j}});return b};
const vu=q=>(q%W1)/nx,vv=q=>Math.floor(q/W1)/ny,mask=new Int32Array(W1*(ny+1)),tr=[];
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u0=i/nx,u1=(i+1)/nx,v0=j/ny,v1=(j+1)/ny;
 if(Math.max(al(u0,v0),al(u1,v0),al(u0,v1),al(u1,v1),al((u0+u1)/2,(v0+v1)/2))<6)continue;
 const a=j*W1+i,b=a+1,c=a+W1,d=c+1;
 [[a,b,c],[b,d,c]].forEach(t=>{const k=pick((vu(t[0])+vu(t[1])+vu(t[2]))/3,(vv(t[0])+vv(t[1])+vv(t[2]))/3);tr.push([k,t]);t.forEach(q=>mask[q]|=1<<k)})}
const isB=q=>(mask[q]&(mask[q]-1))!==0;

const tex=i=>{const t=new T.Texture(i);t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
const U={tS:{value:tex(is)},tC:{value:tex(ic)},uClean:{value:0},uBreak:{value:1}};
const mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'attribute float aEdge;varying vec2 vUv;varying float vE;void main(){vUv=uv;vE=aEdge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tS,tC;uniform float uClean,uBreak;varying vec2 vUv;varying float vE;void main(){vec4 c=mix(texture2D(tS,vUv),texture2D(tC,vUv),uClean);if(c.a<.02)discard;'+
 'if(!gl_FrontFacing){gl_FragColor=vec4(.2,.12,.07,c.a);return;}c.rgb*=1.-.6*vE*uBreak;float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(c.rgb*vec3(1.,.82,.6),vec3(.45,.8,1.)*(.4+.8*l),uClean);gl_FragColor=c;}'});

const CH=[];
for(let k=0;k<seeds.length;k++){const L=tr.filter(t=>t[0]===k);if(!L.length)continue;
 let cx=0,cy=0,n=0;L.forEach(t=>t[1].forEach(q=>{cx+=(vu(q)-.5)*Ww;cy+=(.5-vv(q))*Hh;n++}));cx/=n;cy/=n;
 const p=[],uv=[],ed=[];L.forEach(t=>t[1].forEach(q=>{p.push((vu(q)-.5)*Ww-cx,(.5-vv(q))*Hh-cy,0);uv.push(vu(q),1-vv(q));ed.push(isB(q)?1:0)}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('aEdge',new T.Float32BufferAttribute(ed,1));
 const gr=new T.Group();gr.add(new T.Mesh(g,mat));G.add(gr);const l=Math.hypot(cx,cy)||1;
 CH.push({k,gr,cx,cy,ph:rnd()*6,o:[cx/l*1.7+(rnd()-.5)*.8,cy/l*1.7+.2+(rnd()-.5)*.8,(rnd()-.4)*2.2],r:[(rnd()-.5)*2.6,(rnd()-.5)*2.6,(rnd()-.5)*1.6]})}

/* decay blob in the cavity (3D, sits on the chunk that holds the cavity) */
const hc=CH.find(c=>c.k===pick(D.cav[0],D.cav[1]))||CH[0],bg=new T.IcosahedronGeometry(.17,2),bp=bg.attributes.position;
for(let i=0;i<bp.count;i++){const s=1+.25*Math.sin(bp.getX(i)*40+bp.getY(i)*23)*Math.cos(bp.getZ(i)*31);bp.setXYZ(i,bp.getX(i)*s,bp.getY(i)*s,bp.getZ(i)*s*.5)}
bg.computeVertexNormals();
const blob=new T.Mesh(bg,new T.MeshStandardMaterial({color:0x140b07,roughness:.9}));
blob.position.set(CPw[0]-hc.cx,CPw[1]-hc.cy,.04);hc.gr.add(blob);

/* germs (spiky cocci, rods with flagella) + dark decay flecks */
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
 GM.push({gr,mt,a:new T.Vector3((rnd()-.5)*1.8,rnd()*1.1-.2,.3+rnd()*.8).normalize(),d:2.2+rnd()*1.8,p0:.5+rnd()*.15,ph:rnd()*6,s:[rnd()*2,rnd()*2,rnd()*2]})};
for(let i=0;i<8;i++)mk(0);for(let i=0;i<6;i++)mk(1);for(let i=0;i<10;i++)mk(2);

/* sparkle when the tooth is healthy again */
const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d'),gd=sx.createRadialGradient(32,32,0,32,32,32);
gd.addColorStop(0,'rgba(255,255,255,1)');gd.addColorStop(.25,'rgba(190,230,255,.6)');gd.addColorStop(1,'rgba(47,180,255,0)');sx.fillStyle=gd;sx.fillRect(0,0,64,64);
sx.fillStyle='#fff';sx.fillRect(30,2,4,60);sx.fillRect(2,30,60,4);
const st0=new T.Texture(sc);st0.needsUpdate=true;
const spark=new T.Sprite(new T.SpriteMaterial({map:st0,transparent:true,depthTest:false,blending:T.AdditiveBlending}));
spark.position.set(Ww*.3,Hh*.3,.4);spark.visible=false;G.add(spark);

/* show canvas, size, scroll progress */
cv.style.display='block';if(img)img.style.display='none';
const rs=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};
rs();addEventListener('resize',rs);
let tgt=0,cur=rm?1:0,tm=0,sti=-1;
const calc=()=>{if(rm){tgt=1;return}const h=hero.offsetHeight-innerHeight;tgt=Math.min(1,Math.max(0,scrollY/(h>0?h:1)))};
addEventListener('scroll',calc,{passive:true});calc();if(rm)cur=1;

(function loop(t){requestAnimationFrame(loop);tm=t*.001;cur+=(tgt-cur)*.09;const p=cur;
 if(scrollY>hero.offsetHeight+100)return;
 const e=eio(Math.min(1,p/.55));
 CH.forEach(c=>{c.gr.position.set(c.cx+c.o[0]*(1-e),c.cy+c.o[1]*(1-e)+Math.sin(tm*1.2+c.ph)*.04*(1-e),c.o[2]*(1-e));
  c.gr.rotation.set(c.r[0]*(1-e),c.r[1]*(1-e),c.r[2]*(1-e))});
 U.uClean.value=sm(.5,.95,p);U.uBreak.value=1-e;
 const bs=1-sm(.5,.85,p);blob.visible=bs>.01;blob.scale.setScalar(Math.max(bs,.001));
 GM.forEach(g=>{const k=Math.min(1,Math.max(0,(p-g.p0)/.3));g.gr.visible=k>0&&k<1;if(!g.gr.visible)return;
  const o=eo(k);g.gr.position.set(CPw[0]+g.a.x*g.d*o+Math.sin(tm*2+g.ph)*.06,CPw[1]+g.a.y*g.d*o+Math.cos(tm*2.3+g.ph)*.06,CPw[2]+g.a.z*g.d*o);
  g.gr.scale.setScalar(Math.min(1,k*6)*(1+.6*o));g.gr.rotation.set(tm*g.s[0],tm*g.s[1],tm*g.s[2]);g.mt.opacity=1-sm(.7,1,k)});
 const sp=sm(.93,1,p);spark.visible=sp>.01;spark.scale.setScalar(sp*(.7+.12*Math.sin(tm*4)));spark.material.opacity=sp;
 G.rotation.y=-.4*(1-p);
 R.render(S,C);
 const s=p<.45?0:p<.92?1:2;if(cap&&s!==sti){sti=s;cap.textContent=['Cracked & decayed','Rebuilding\u2026','Healthy again. Restored by Pride Dental Care'][s]}
})(0);
}
})();
