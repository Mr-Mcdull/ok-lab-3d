import * as T from 'three';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),Y=new T.Vector3(0,1,0);
const state=o=>({pos:o.position.clone(),rot:o.quaternion.clone()});
function restore(o,s){o.position.copy(s.pos);o.quaternion.copy(s.rot);o.updateMatrixWorld(true)}
const PI=Math.PI;
function basis(p){
 const v=new T.Vector3(1,0,0).applyQuaternion(p.obj.quaternion);
 const a=Math.atan2(-v.z,v.x),c=Math.cos(a),s=Math.sin(a);
 return [[c,-s],[s,c]];
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function span(p,axes,n){
 return p.radius||.5*(Math.abs(dot(axes[0],n))*p.size[0]+Math.abs(dot(axes[1],n))*p.size[1]);
}
function atEdge(p){
 const a=basis(p),m=span(p,a,[1,0]),n=span(p,a,[0,1]),pos=p.obj.position;
 pos.x=clamp(pos.x,-7.08+m,7.08-m);pos.z=clamp(pos.z,-4.04+n,3.72-n);
}
// Separating axes of two oriented footprints, with a closest-point axis for circular bases.
function penetration(a,b){
 const ax=basis(a),bx=basis(b),dx=a.obj.position.x-b.obj.position.x,dz=a.obj.position.z-b.obj.position.z;
 const delta=[dx,dz],axes=[...a.radius?[]:ax,...b.radius?[]:bx];
 if(a.radius||b.radius){
  let x=dx,z=dz;
  const r=a.radius?b:a,f=a.radius?bx:ax;
  if(!r.radius)f.forEach((v,i)=>{const l=r.size[i]*.5,t=clamp(dot(v,delta),-l,l);x-=v[0]*t;z-=v[1]*t});
  const len=Math.hypot(x,z);
  if(len>.00001)axes.push([x/len,z/len]);
  if(!axes.length)axes.push([1,0]);
 }
 let best=Infinity,dir;
 for(const n of axes){
  const dist=dot(n,delta),cross=span(a,ax,n)+span(b,bx,n)-Math.abs(dist)-.013;
  if(cross<=0)return null;
  if(cross<best){best=cross;dir=n.map(t=>t*Math.sign(dist||1))}
 }
 return {amount:best,x:dir[0],z:dir[1]};
}
function horizontalCenter(p){return new T.Vector3(p.obj.position.x,p.obj.position.y-(p.floor||0)+p.height*.5,p.obj.position.z)}
export class Workbench{
 constructor(owner,engine,redraw,toast){
  this.owner=owner;this.engine=engine;this.redraw=redraw;this.toast=toast;
  this.model=owner.model;this.map=new Map();this.items=owner.model.parts;this.falling=new Map();
  this.current=null;this.drag=null;this.changed=false;
  owner.root.updateMatrixWorld(true);
  for(const p of this.items){
   this.map.set(p.id,p);p.obj.userData.labPart=p.id;
   p.init=state(p.obj);p.floor??=0;
   const dim=new T.Box3();p.obj.traverseVisible(obj=>{
    if(!obj.isMesh||obj.material===engine.K.contact||obj.isSprite||obj.material?.isShaderMaterial)return;
    if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
    dim.union(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld));
   });
   const ext=dim.getSize(new T.Vector3());
   p.height??=clamp(ext.y,.12,4.8);
   if(!p.radius&&!p.size)p.radius=clamp(Math.min(ext.x,ext.z)*.46,.08,.9);
   if(p.shadow!==false){
    const [w,d]=p.size||[2*p.radius,2*p.radius];
    p.shade=engine.K.shadow(owner.root,0,0,w*1.62,d*1.61,.005);
    p.shade.material=p.shade.material.clone();p.shade.userData.noPick=true;
   }
  }
  const points=[];
  for(const x of [-1,1])for(const z of [-1,1]){
   points.push(x*.31,0,z*.5,x*.5,0,z*.5,x*.5,0,z*.5,x*.5,0,z*.31);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const line=new T.LineSegments(g,new T.LineBasicMaterial({color:0x81ffe0,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));
  line.userData.noPick=true;line.visible=false;line.renderOrder=21;owner.root.add(line);this.mark=line;
  this.shadows();
 }
 get selected(){return this.map.get(this.current)}
 get center(){return this.selected?horizontalCenter(this.selected):null}
 select(id){
  this.current=this.map.has(id)?id:null;
  this.shadows();this.redraw(.14);
 }
 restored(id){
  const p=this.map.get(id);if(!p)return;
  this.falling.delete(id);restore(p.obj,p.init);this.model.restored?.(id);this.model.moved?.(id,true);
  this.changed=true;this.redraw(.7);this.shadows();
 }
 reset(){
  this.drag=null;this.falling.clear();
  for(const p of this.items)restore(p.obj,p.init);
  this.current=null;this.model.reset();this.changed=false;this.shadows();this.redraw(1);
 }
 shadows(){
  for(const p of this.items){
    const y=p.obj.position.y-p.floor;
    if(p.shade){
      p.shade.position.x=p.obj.position.x;p.shade.position.z=p.obj.position.z;
      p.shade.rotation.order='YXZ';p.shade.rotation.y=Math.atan2(-basis(p)[0][1],basis(p)[0][0]);
      p.shade.material.opacity=.93*Math.exp(-3.8*Math.max(0,y));
      p.shade.visible=p.obj.visible&&y<1.5;
    }
  }
  const p=this.selected;
  this.mark.visible=!!p;
  if(p){
    const [w,d]=p.size||[2*p.radius,2*p.radius];
    this.mark.scale.set(w+.16,1,d+.16);
    this.mark.rotation.y=Math.atan2(-basis(p)[0][1],basis(p)[0][0]);
    this.mark.position.copy(p.obj.position);this.mark.position.y=Math.max(.018,p.obj.position.y-p.floor+.018);
  }
 }
 resolve(p){
  atEdge(p);
  if(p.overlap)return true;
  for(let i=0;i<9;i++){
   let free=true;
   for(const b of this.items){
    if(p===b||b.overlap||b.obj.position.y-b.floor>p.height+.035)continue;
    const hit=penetration(p,b);if(!hit)continue;
    free=false;p.obj.position.x+=hit.x*(hit.amount+.004);p.obj.position.z+=hit.z*(hit.amount+.004);atEdge(p);
   }
   if(free)return true;
  }
  return false;
 }
 rotate(radians){
  const p=this.selected;if(!p)return;
  const old=state(p.obj);
  p.obj.rotateOnWorldAxis(Y,radians);atEdge(p);
  if(!this.drag&&!this.resolve(p)){restore(p.obj,old);this.toast('周围空间不足，请先移开旁边的器材');return}
  p.obj.updateMatrixWorld(true);this.changed=true;
  this.model.moved?.(p.id,!this.drag);
  this.redraw(.28);this.shadows();
 }
 begin(p,hit,e){
  this.falling.delete(p.id);
  this.drag={p,hit,start:state(p.obj),anchor:hit.world.clone(),sx:e.clientX,sy:e.clientY,mode:'',dx:0,dy:0,extra:0,
   rotating:e.shiftKey,vertical:e.altKey,id:e.pointerId,other:null};
 }
 planePoint(e,y){
  const {cam}=this.engine,canvas=this.engine.renderer.domElement;
  const r=canvas.getBoundingClientRect();
  const dir=new T.Vector3((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height,.2).unproject(cam).sub(cam.position).normalize();
  const t=(y-cam.position.y)/dir.y;
  return t>0&&t<50&&Math.abs(dir.y)>.045?cam.position.clone().addScaledVector(dir,t):null;
 }
 motion(e,other){
  const d=this.drag;if(!d)return;
  const {p,anchor,start}=d,dx=e.clientX-d.sx,dy=e.clientY-d.sy;
  if(!d.mode&&Math.hypot(dx,dy)<4&&!d.extra)return;
  if(!d.mode)d.mode=d.rotating?'yaw':d.vertical?'lift':'move';
  this.changed=true;
  const pos=p.obj.position;
  if(d.mode==='yaw'){
   p.obj.quaternion.copy(start.rot);p.obj.rotateOnWorldAxis(Y,dx*.011);atEdge(p);
  }else if(d.mode==='lift'){
   pos.y=clamp(start.pos.y-dy*.014+d.extra,p.floor,6.5);
  }else{
   const a=this.planePoint(e,anchor.y);
   if(a){
    const delta=a.sub(anchor);pos.x=start.pos.x+delta.x;pos.z=start.pos.z+delta.z;
   }else{
    const {cam}=this.engine;
    const right=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize(),depth=right.clone().cross(Y);
    const scale=2*cam.position.distanceTo(anchor)*Math.tan(cam.fov*PI/360)/innerHeight;
    pos.x=start.pos.x+(right.x*dx+depth.x*dy)*scale;
    pos.z=start.pos.z+(right.z*dx+depth.z*dy)*scale;
   }
   pos.y=clamp(start.pos.y+.105+d.extra,p.floor,6.5);atEdge(p);
   d.other=other;
   if(!p.overlap&&pos.y-p.floor<.14&&!d.other){
    // Step up only to clear low lips. Larger obstacles are resolved on release.
    this.resolve(p);
   }
  }
  p.obj.updateMatrixWorld(true);this.model.moved?.(p.id,false);this.redraw(.28);this.shadows();
 }
 finish(cancel=false){
  const d=this.drag;if(!d)return;
  this.drag=null;
  const {p,mode,other,start}=d;
  if(!mode)return;
  if(cancel){
    restore(p.obj,start);this.model.moved?.(p.id,true);
  }else{
    const drop=mode==='yaw'?'placed':this.model.drop?.(p.id,mode==='move'?other:null);
    if(drop===true)restore(p.obj,start);
    else if((drop!=='placed'||mode==='yaw')&&!this.resolve(p)){
      restore(p.obj,start);this.toast('此处放不下，已退回原位');
    }
    if(drop!=='placed'&&drop!==true&&p.obj.position.y>p.floor+.002)this.falling.set(p.id,0);
    this.model.moved?.(p.id,true);
  }
  this.shadows();this.redraw(.72);return true;
 }
 nudge(dx,dz){
  const p=this.selected;if(!p)return;
  const last=state(p.obj);
  p.obj.position.x+=dx;p.obj.position.z+=dz;
  if(!this.resolve(p))restore(p.obj,last);
  this.model.moved?.(p.id,false);
  this.changed=true;this.shadows();this.redraw(.24);
 }
 releaseNudge(){
  const p=this.selected;if(!p)return;
  const res=this.model.drop?.(p.id,null);if(res!=='placed'&&!res&&p.obj.position.y>p.floor+.002)this.falling.set(p.id,0);
  this.model.moved?.(p.id,true);
 }
 tick(dt){
  for(const [id,v] of this.falling){
    const p=this.map.get(id),pos=p.obj.position;
    const vel=v+23.5*dt;
    pos.y=Math.max(p.floor,pos.y-(v+vel)*dt/2);
    const landed=pos.y<=p.floor+.0001;
    if(landed)this.falling.delete(id);else this.falling.set(id,vel);
    this.model.moved?.(id,landed);this.redraw(.2);
  }
  this.shadows();
 }
}
