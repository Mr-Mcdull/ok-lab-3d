import * as T from 'three';

// The first circular gravity-wave mode carries horizontal inertia. A second,
// radial mode handles landing impulses, changing fill and local disturbances.
// All distances use the same bench coordinates as the three experiment models.
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const reflection=new T.Color(0xccf6ff);
const vec=()=>new T.Vector3();
const value=x=>typeof x==='function'?x():x;
function spring(s,dt,w,d){
 // Exact underdamped response for a constant frequency between input samples.
 const a=Math.sqrt(Math.max(1e-8,w*w-d*d)),e=Math.exp(-d*dt);
 const c=Math.cos(a*dt),b=Math.sin(a*dt)/a,q=s.q,v=s.v;
 s.q=e*((c+d*b)*q+b*v);
 s.v=e*((c-d*b)*v-w*w*b*q);
 if(Math.abs(s.v)+w*Math.abs(s.q)<.00008)s.q=s.v=0;
}
function geometry(count,indices){
 const g=new T.BufferGeometry();
 const attr=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',attr);g.setIndex(indices);return g;
}
function refresh(g){
 g.attributes.position.needsUpdate=true;g.computeVertexNormals();
 g.computeBoundingBox();g.computeBoundingSphere();
}
function rings(n,d,up){
 const idx=[];
 for(let j=0;j<d;j++)for(let i=0;i<n;i++){
  let a=j*n+i,b=j*n+(i+1)%n;
  if(up)idx.push(a,b,a+n,b,b+n,a+n);
  else idx.push(a,a+n,b,b,a+n,b+n);
 }
 return geometry(n*(d+1),idx);
}
function radiusAt(profile,y){
 for(let i=1;i<profile.length;i++){
  const [lo,a]=profile[i-1],[hi,b]=profile[i];
  if(y<=hi)return a+(b-a)*clamp((y-lo)/(hi-lo));
 }
 return profile.at(-1)[1];
}
function mode(){return {q:0,v:0}}
class Vessel {
 constructor(body,options,num){
  this.body=body;this.options=options;this.R=options.radius;
  this.phase=num*.85;this.angle=0;
  this.thin=options.kind==='pipette';
  this.profile=options.profile;
  const n=this.n=this.thin?16:this.R>.6?76:48;
  this.tiers=this.thin?4:this.R>.6?17:11;
  this.samples=Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n),Math.sin(TAU*i/n)]);
  this.side=rings(n,this.profile.length,false);
  this.cap=rings(n,this.tiers,true);
  this.edgeHeights=new Float32Array(n);
  this.big=null;
  this.front=new T.MeshStandardMaterial({
    metalness:.065,roughness:.13,envMapIntensity:1.32,side:T.DoubleSide,
    transparent:true,depthWrite:false,vertexColors:true,toneMapped:true
  });
  this.front.forceSinglePass=true;
  const color=new T.BufferAttribute(new Float32Array(this.cap.attributes.position.count*3),3);
  for(let i=0;i<color.count;i++){
   const j=Math.floor(i/n);
   if(j===this.tiers)color.setXYZ(i,1.9,2.15,2.4);
   else if(j===this.tiers-1)color.setXYZ(i,1.1,1.34,1.48);
   else color.setXYZ(i,.88,.96,1);
  }
  this.cap.setAttribute('color',color);
  // An environment highlight follows the changing normal. A narrow bright band
  // on the meniscus makes the true contact line legible through curved glass.
  this.front.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float grazing=pow(1.0-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),3.);
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float ceilingStrip=smoothstep(.925,.985,abs(ray.z))*smoothstep(.07,.4,ray.y);
    float pane=smoothstep(.98,.998,1.-abs(ray.x-.26*ray.z-.17))*smoothstep(.025,.2,ray.y);
    float edge=smoothstep(1.26,2.16,vColor.b);
    outgoingLight+=vec3(.49,.82,1.)*(grazing*.22+ceilingStrip*.26+pane*.51+edge*.67);
    diffuseColor.a=clamp(diffuseColor.a+(grazing*.24+edge*.22+pane*.09),0.,1.);
    #include <opaque_fragment>`);
  };
  this.top=new T.Mesh(this.cap,this.front);
  this.top.name='liquid surface';this.top.renderOrder=body.renderOrder+.12;
  this.top.raycast=()=>{};body.add(this.top);
  body.geometry.dispose();body.geometry=this.side;
  this.prev=vec();this.v=vec();this.center=vec();this.dv=vec();this.spin=vec();
  this.normal=vec();this.inv=new T.Quaternion();this.rot=new T.Quaternion();
  this.x=mode();this.z=mode();this.radial=mode();this.twist=mode();this.w=10;
  this.first=true;this.awake=true;this.lastVisible=false;this.ripple=0;
 }
 anchor(){
  const o=this.body.parent;
  o.updateWorldMatrix(true,false);
  this.center.set(0,this.base+.42*this.R,0).applyMatrix4(o.matrixWorld);
  o.getWorldQuaternion(this.rot);
  this.inv.copy(this.rot).invert();
  this.normal.set(0,1,0).applyQuaternion(this.inv);
  this.spin.set(1,0,0).applyQuaternion(this.rot);
  return Math.atan2(-this.spin.z,this.spin.x);
 }
 belongs(p){
  for(let obj=this.body;obj;obj=obj.parent)if(obj===p)return true;
  return false;
 }
 impulse(dx,dz,k){
  this.x.v+=dx*this.w*k;this.z.v+=dz*this.w*k;
  this.radial.v+=this.w*.19*k;this.twist.v+=this.w*.21*k;
  this.ripple=Math.max(this.ripple,.65*Math.abs(k));this.awake=true;
 }
 clear(){
  for(const m of [this.x,this.z,this.radial,this.twist])m.q=m.v=0;
  this.v.set(0,0,0);this.ripple=0;this.first=true;this.awake=true;
 }
 update(dt,wall,enabled){
  const o=this.options,b=this.body,R=this.R;
  this.base=value(o.bottom);
  this.h=clamp(value(o.level),this.base,o.ceiling);
  const depth=this.h-this.base,head=o.ceiling-this.h;
  if(o.rim)o.rim.visible=false;
  const visible=b.visible&&depth>1e-5&&Math.abs(b.scale.y)>1e-6;
  if(!visible){if(this.lastVisible)this.clear();this.lastVisible=false;this.initialized=true;return}
  const yaw=this.anchor();
  const ag=enabled?clamp(o.agitation?.()||0):0;
  const first=this.first;
  const added=this.lastVisible?this.h-this.prevH:depth;
  // kR = 1.841 is the first zero of J'1 for a circular wall.
  const k=1.841/R,w=this.w=clamp(Math.sqrt(27*k*Math.tanh(k*depth)),5.4,23);
  const damp=(o.damping||1)*(o.kind==='juice'?1.89:1.29+.155/Math.max(.17,R));
  if(first){
   this.angle=yaw;this.prev.copy(this.center);
   this.first=false;
  }
  if(!enabled||!dt){
   if(!enabled)this.clear();
   this.prev.copy(this.center);this.angle=yaw;this.v.set(0,0,0);
  }else{
   const h=clamp(wall,1/180,.135);
   const a=Math.atan2(Math.sin(yaw-this.angle),Math.cos(yaw-this.angle));this.angle=yaw;
   this.dv.copy(this.center).sub(this.prev).divideScalar(h);
   this.prev.copy(this.center);
   // Filter mouse sample jitter. A finite impulse limit also covers instant docking.
   this.dv.clampLength(0,7.6).sub(this.v).multiplyScalar(1-Math.exp(-40*h));
   this.v.add(this.dv);
   const speed=Math.hypot(this.dv.x,this.dv.z);
   const gain=(this.thin?.21:1)*Math.min(1,dt/h*2);
   this.x.v-=this.dv.x*gain*w*.212;
   this.z.v-=this.dv.z*gain*w*.212;
   this.radial.v+=this.dv.y*w*.047*gain;
   this.twist.v+=clamp(a,-.4,.4)*1.15*w;
   if(speed>.01||Math.abs(a)>.003||Math.abs(this.dv.y)>.03){
    this.ripple=Math.min(1,this.ripple+.052*speed+.05*Math.abs(this.dv.y)+Math.abs(a)*.7);
   }
   if(Math.abs(added)>1e-6&&(!first||this.initialized)){
    const fillImpulse=clamp(added/R,-.4,.4);
    this.radial.v-=fillImpulse*w*.54;
    this.ripple=clamp(this.ripple+Math.abs(fillImpulse));
   }
   this.phase+=dt;
   this.ripple*=Math.exp(-2.42*dt);
   for(const m of [this.x,this.z]){m.v=clamp(m.v,-w*1.25,w*1.25);spring(m,dt,w,damp)}
   this.radial.v=clamp(this.radial.v,-.54*w,.54*w);
   this.twist.v=clamp(this.twist.v,-.37*w,.37*w);
   spring(this.radial,dt,1.72*w,1.41*damp);spring(this.twist,dt,1.39*w,1.13*damp);
  }
  const tint=b.material.color.getHex();
  const changed=this.prevH!==this.h||this.scale!==b.scale.y||this.posY!==b.position.y||this.tint!==tint||this.alpha!==b.material.opacity;
  this.tint=tint;this.alpha=b.material.opacity;
  this.prevH=this.h;this.scale=b.scale.y;this.posY=b.position.y;
  const fromHidden=!this.lastVisible;this.lastVisible=true;
  const active=ag>0||this.ripple>.001||this.normal.y<.99999||[this.x,this.z,this.radial,this.twist].some(m=>Math.abs(m.q)+Math.abs(m.v)/w>.0006);
  if(!changed&&!this.awake&&!active&&!first&&!fromHidden)return;
  this.awake=active;
  const rim=R*(this.thin?.014:.022);
  const opacity=b.material.opacity;
  this.front.color.copy(b.material.color).lerp(reflection,o.kind==='water'?.21:.085);
  this.front.opacity=clamp(opacity+(o.kind==='water'?.065:.135),.28,.96);
  this.front.roughness=Math.min(.25,Math.max(.07,b.material.roughness*.64));
  this.front.emissive.copy(this.front.color).multiplyScalar(.064);
  const tilt=this.normal.y;
  if(tilt<.87&&!this.thin){
   this.pour();
  }else{
   b.geometry=this.side;this.top.geometry=this.cap;
   const safety=Math.min(.8*depth,.88*head);
   this.margin=Math.min(rim,depth*.05,head*.14);
   const lean=this.dv.set(this.x.q,0,this.z.q).applyQuaternion(this.inv);
   const nx=lean.x-this.normal.x/Math.max(tilt,.6),nz=lean.z-this.normal.z/Math.max(tilt,.6);
   const lim=Math.max(.00001,Math.min(this.thin?.27:.76,safety/R));
   const amp=Math.hypot(nx,nz);
   const scale=amp>.00001?lim*Math.tanh(amp/lim)/amp:1;
   this.sx=nx*scale;this.sz=nz*scale;
   this.ag=ag;this.waveLimit=Math.min(.87*depth,.94*head);
   this.upright();
  }
  this.initialized=true;
 }
 // The surface and the wall share an identical moving contact line. A
 // combination of dipole, radial and azimuthal modes keeps the edge curved.
 wave(x,z,r){
  const r2=r*r,t=this.phase;
  const dipole=(x*this.sx+z*this.sz)*(1.53-.62*r2+.09*r2*r2);
  const radial=this.radial.q*(1-3.25*r2+1.875*r2*r2);
  const tilt=this.twist.q*(2*x*z*Math.cos(4*t)+(x*x-z*z)*Math.sin(4*t));
  const circling=(this.ripple*.056+this.ag*.021)*(Math.sin(7.2*r-14.5*t)*.61+Math.cos(6*x+5*z+10*t)*.39);
  const bubbling=this.ag*.018*Math.sin(16*x-10.3*t)*Math.cos(13*z+12.1*t);
  return this.R*(dipole+radial+tilt+circling+bubbling);
 }
 upright(){
  const {body:b,profile,n,tiers,side,cap}=this;
  const y0=b.position.y,sy=1/b.scale.y,top=cap.attributes.position,wall=side.attributes.position;
  const edge=this.edgeHeights,limit=this.waveLimit,margin=this.margin;
  const maxY=this.options.ceiling,base=this.base,depth=this.h-base;
  const t=top.array;

  // Subtract the area-weighted mean of the displacement before fitting to
  // the interior. A ripple cannot raise or lower the experimental fill.
  let sum=0,weight=0;
  for(let j=0;j<=tiers;j++){
   const r=j===tiers?1:j===tiers-1?.981:(j/(tiers-1))*.963;
   const w=j===0?.22:j===tiers?.095:j===tiers-1?.55:r;
   const edgeRise=margin*(Math.pow(r,23)-.08);
   for(let i=0;i<n;i++){
    const [x,z]=this.samples[i],d=clamp(this.wave(r*x,r*z,r),-limit,limit)+edgeRise;
    const offset=(j*n+i)*3;
    t[offset]=r*x;t[offset+1]=d;t[offset+2]=r*z;
    weight+=w;sum+=w*d;
   }
  }
  const bias=sum/weight;
  for(let i=0;i<n;i++){
   const [x,z]=this.samples[i];
   const ey=edge[i]=clamp(this.h+t[(tiers*n+i)*3+1]-bias,base+.001*depth,maxY);
   const ew=radiusAt(profile,ey);
   for(let j=0;j<=tiers;j++){
    const a=3*(j*n+i),y=clamp(this.h+t[a+1]-bias,base+.001*depth,maxY);
    const inside=radiusAt(profile,y);
    const rho=j===tiers?ew:Math.min(inside,ew+(inside-ew)*clamp(1-j/tiers));
    t[a]*=rho;t[a+1]=(y-y0)*sy;t[a+2]*=rho;
   }
   wall.setXYZ(i,0,(base-y0)*sy,0);
   for(let j=0;j<profile.length;j++){
    const y=Math.min(ey,profile[j][0]),r=y===ey?ew:profile[j][1];
    wall.setXYZ((j+1)*n+i,x*r,(y-y0)*sy,z*r);
   }
  }
  refresh(side);refresh(cap);
 }
 // At the steep angles of an animated pour, a height field in the bottle
 // frame becomes singular. Slice the vessel by a world-horizontal free plane.
 pour(){
  const {body:b,profile,n}=this;
  if(!this.big){
   const m=64;
   const wall=geometry((n+1)*(m+3),[]),idx=[];
   for(let j=0;j<m+2;j++)for(let i=0;i<n;i++){
    let a=j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);
   }
   wall.setIndex(idx);
   const c=[];for(let j=0;j<m;j++)c.push(j*2,j*2+1,j*2+2,j*2+2,j*2+1,j*2+3);
   const top=geometry(2*(m+1),c);
   top.setAttribute('color',new T.BufferAttribute(new Float32Array((m+1)*6).fill(1),3));
   this.big={m,wall,top};
  }
  const {m,wall,top}=this.big;
  const lo=this.base,hi=this.options.ceiling,h=(hi-lo)/m;
  const norm=this.normal,u=Math.hypot(norm.x,norm.z),X=norm.x/u,Z=norm.z/u;
  const sy=1/b.scale.y,yo=b.position.y;
  let l=Math.min(lo*norm.y,hi*norm.y)-this.R,r=Math.max(lo*norm.y,hi*norm.y)+this.R;
  let wanted=0;
  const samples=[];
  for(let j=0;j<m;j++){
   const y=lo+(j+.5)*h,a=radiusAt(profile,y);
   samples.push([y,a]);wanted+=a*a*Math.PI*clamp((this.h-y)/h+.5);
  }
  for(let k=0;k<15;k++){
   let volume=0,u0=(l+r)*.5;
   for(const [y,a] of samples){
    const d=clamp((u0-y*norm.y)/(u*a),-1,1);
    volume+=a*a*(Math.acos(-d)+d*Math.sqrt(Math.max(0,1-d*d)));
   }
   if(volume<wanted)l=u0;else r=u0;
  }
  const cut=(l+r)*.5;
  const p=wall.attributes.position,q=top.attributes.position;
  for(let j=0;j<=m;j++){
   const y=lo+j*h,H=(y-yo)*sy,rad=radiusAt(profile,y),f=clamp((cut-y*norm.y)/(u*rad),-1,1);
   const theta=Math.acos(f),half=rad*Math.sqrt(Math.max(0,1-f*f)),v=rad*f;
   for(let i=0;i<=n;i++){
    const a=theta+(TAU-2*theta)*i/n,x=Math.cos(a)*rad,z=Math.sin(a)*rad;
    p.setXYZ((j+1)*(n+1)+i,x*X-z*Z,H,x*Z+z*X);
    if(j===0||j===m)p.setXYZ((j===0?0:m+2)*(n+1)+i,v*X,H,v*Z);
   }
   q.setXYZ(2*j,v*X-half*Z,H,v*Z+half*X);q.setXYZ(2*j+1,v*X+half*Z,H,v*Z-half*X);
  }
  b.geometry=wall;this.top.geometry=top;
  refresh(wall);refresh(top);
 }
 dispose(){
  this.side.dispose();this.cap.dispose();
  if(this.big){this.big.wall.dispose();this.big.top.dispose()}
 }
}
export class LiquidSystem {
 constructor(){this.all=[];this.alternate=1}
 add(mesh,o){this.all.push(new Vessel(mesh,o,this.all.length));return mesh}
 reset(){for(const v of this.all){v.initialized=false;v.clear();v.lastVisible=false}}
 of(obj){return obj&&this.all.find(v=>v.belongs(obj)&&v.body.visible&&value(v.options.level)>value(v.options.bottom)+.0001)}
 shake(obj,cam){
  const v=this.of(obj);if(!v)return;
  this.alternate*=-1;
  const side=new T.Vector3(.965,0,.26).applyQuaternion(cam.quaternion);side.y=0;side.normalize();
  v.impulse(side.x,side.z,this.alternate*(v.thin?.13:.84));v.ripple=v.thin?.16:.7;
 }
 step(dt,seconds,enabled=true){for(const v of this.all)v.update(dt,seconds,enabled)}
 dispose(){for(const v of this.all)v.dispose()}
}
