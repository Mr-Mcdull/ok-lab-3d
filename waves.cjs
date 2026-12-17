const assert=require('node:assert/strict');
const fs=require('node:fs'),T=require('three'),{createCanvas}=require('@napi-rs/canvas');
global.window={THREE:T,experiments:{}};global.document={createElement:()=>createCanvas(10,10)};
const MRG=require('three/addons/utils/BufferGeometryUtils.js').mergeGeometries;
const RB=require('three/addons/geometries/RoundedBoxGeometry.js').RoundedBoxGeometry;
const K=new Function('T','RoundedBoxGeometry','mergeGeometries',fs.readFileSync('stage.js','utf8').split('const PI=')[1].split('function space(')[0].replace(/^Math.PI,/, 'const PI=Math.PI,')+';return K')(T,RB,MRG);
const LiquidSystem=new Function('T',fs.readFileSync('liquid.js','utf8').replace(/^import[^;]+;/,'').replace('export class','class')+';return LiquidSystem')(T);
const sample=(v)=>Math.max(...v.edgeHeights)-Math.min(...v.edgeHeights);
function valid(v){
 const b=v.body;
 if(!b.visible)return;
 for(const geometry of [b.geometry,v.top.geometry]){
  const p=geometry.attributes.position,normal=geometry.attributes.normal;
  assert(normal&&p&&p.count>0);
  for(let i=0;i<p.count;i++){
   assert(Number.isFinite(p.getX(i))&&Number.isFinite(p.getY(i))&&Number.isFinite(p.getZ(i)));
   const y=p.getY(i)*b.scale.y+b.position.y;
   assert(y>=v.base-.0001&&y<=v.options.ceiling+.0001, v.options.kind+' out of bounds: '+y);
   assert(Number.isFinite(normal.getY(i)));
  }
 }
}
for(const s of ['bio','chem','phys']){
 require('./'+s+'3.js');
 for(const free of [true,false]){
  const root=new T.Group(),liquids=new LiquidSystem(),h={...K,root,free,toast(){},note(){},select(){},restore(){},liquid:(o,p)=>liquids.add(o,p)};
  const model=window.experiments[s](h);
  const cam=new T.PerspectiveCamera(31,1.7,.02,125);
  liquids.step(0,0);let time=0;
  function step(n=1,dt=1/60){
   for(let i=0;i<n;i++){time+=dt;model.tick(dt,time);liquids.step(dt,dt);if(i%9===0)liquids.all.forEach(valid)}
  }
  assert.equal(liquids.all.length,({bio:15,chem:3,phys:0})[s]);
  if(!free){
   for(let i=0;i<model.steps.length;i++){model.next();step(75,.05)}
   assert(model.view().done,s+' guided failed');console.log(s,'guided simulation passed');
   continue;
  }
  if(s==='phys')continue;
  const obj=id=>model.parts.find(p=>p.id===id).obj;
  const target=obj(s==='bio'?'bath':'lime'),v=liquids.of(target);
  assert(v);step(2);assert(sample(v)<.00001);
  const initial=JSON.stringify(model.view(s==='bio'?'bath':'lime'));
  const cam0=cam.clone();cam.position.x=7;cam.lookAt(0,1,0);step(10);assert(sample(v)<.00001);
  liquids.shake(target,cam0);step(11);const raised=sample(v);
  assert(raised>.06);const snapshot=Array.from(v.edgeHeights);liquids.step(0,.02);
  assert.deepEqual(Array.from(v.edgeHeights),snapshot);
  step(280);assert(sample(v)<.002);
  assert.equal(initial,JSON.stringify(model.view(s==='bio'?'bath':'lime')));
  const pos=target.position.clone();
  target.position.x+=.17;step(2);
  assert(v.x.q<0);const low=v.x.q;
  for(let i=0;i<10;i++){target.position.x+=.1;step()}
  const measured=[];for(let i=0;i<30;i++){step();measured.push(v.x.q)}console.log(s, measured.map(x=>x.toFixed(2)).join(' '));const high=Math.max(...measured);assert(high>.05);
  step(310);assert(sample(v)<.002);
  target.position.copy(pos);step(1);model.reset();liquids.reset();liquids.step(0,0);assert(sample(v)<.00001);
  console.log(s,'shake peak sample',raised.toFixed(3),'drag and stop',low.toFixed(3),high.toFixed(3),'at rest',sample(v).toFixed(5));
  if(s==='bio'){
   for(const x of [.05,.22,.65,1,0,.75]){model.slider(x,'bath');step(23);if(x===0)assert(!liquids.of(obj('bath')))}
   for(const f of ['stock0','stock2','stock3']){model.action('to-tube0',f);step(95)}
   assert(liquids.of(obj('tube0')));assert.equal(model.view('tube0').stats[0][1],'3 mL');
   model.action('to-tube1','tube0');let tilted=false;
   for(let i=0;i<100;i++){step(1);if(liquids.of(obj('tube0')).normal.y<.025)tilted=true}
   assert(tilted);assert.equal(model.view('tube1').stats[0][1],'1 mL');
   model.action('heat','tube0');model.action('light','lamp');step(450,.04);
   assert(model.view('tube0').stats[1][1].includes('砖红'));
   model.action('wash','tube1');step();assert(!liquids.of(obj('tube1')));
  }else{
   for(const op of ['ready','lamp','valve'])model.action(op,null);
   step(110,.04);model.action('torch',null);step(330,.04);
   assert(model.view().stats.some(row=>row[1].includes('浑浊')));
   assert(liquids.of(obj('wash')).ag>0);
  }
  liquids.dispose();
 }
}
console.log('Liquid regression tests passed');
