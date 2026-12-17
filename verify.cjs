const assert=require('node:assert/strict');
const fs=require('node:fs'),T=require('three'),{createCanvas}=require('@napi-rs/canvas');
global.window={THREE:T,experiments:{}};global.document={createElement:()=>createCanvas(10,10)};
global.innerHeight=720;global.innerWidth=1280;
const MRG=require('three/addons/utils/BufferGeometryUtils.js').mergeGeometries;
const RB=require('three/addons/geometries/RoundedBoxGeometry.js').RoundedBoxGeometry;
const K=new Function('T','RoundedBoxGeometry','mergeGeometries',fs.readFileSync('stage.js','utf8').split('const PI=')[1].split('function space(')[0].replace(/^Math.PI,/, 'const PI=Math.PI,')+';return K')(T,RB,MRG);
const Workbench=new Function('T',fs.readFileSync('bench.js','utf8').replace(/^import[^;]+;/,'').replace('export class','class')+';return Workbench')(T);
let total=0,actions=0;
for(const sub of ['chem','bio','phys']){
 require('./'+sub+'3.js');const root=new T.Group(),h={...K,root,free:true,toast(){},note(){},select(){},restore(){}};
 const model=window.experiments[sub](h);
 const cam=new T.PerspectiveCamera(33,1280/720,.05,120);
 cam.position.set(2,6,12);cam.lookAt(0,1,0);cam.updateMatrixWorld(true);
 const b=new Workbench({model,root},{K,cam,renderer:{domElement:{getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})}}},()=>{},()=>{});
 const test=()=>{model.tick(.01,.1);b.tick(.01);root.updateMatrixWorld(true);root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),sub));};
 const list=[];
 for(const p of b.items){
  b.reset();test();assert(p.obj.parent===root,p.id);b.select(p.id);assert.equal(b.current,p.id);total++;list.push(p.id);
  const st=p.obj.position.clone(),anch=st.clone().add(new T.Vector3(0,.18,0));
  const screen=anch.clone().project(cam),r={clientX:(screen.x+1)*640,clientY:(1-screen.y)*360};
  b.begin(p,{world:anch},r);b.motion({...r,clientX:r.clientX+115,clientY:r.clientY+56},null);test();
  if(p.obj.position.distanceTo(st)<.01)console.log('limited movement:',p.id);
  b.finish();for(let i=0;i<10;i++){b.tick(.1);model.tick(.1,i*.1)}
  test();b.rotate(.8);test();
  b.restored(p.id);test();
  b.begin(p,{world:anch},{...r,altKey:true});b.motion({...r,clientY:r.clientY-69},null);test();b.finish();test();
  b.reset();for(const [id] of model.view(p.id).actions){b.reset();model.action(id,p.id);test();actions++}
 }
 console.log(sub,total,list.join(','));assert.equal(b.items.length,new Set(list).size);
}
console.log('All free objects checked:',total,'actions',actions);
