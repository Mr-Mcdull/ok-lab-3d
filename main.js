import {LiquidSystem} from './liquid.js';
import {space,T} from './stage.js';
import './chem3.js';
import './phys3.js';
import './bio3.js';
import chemPhoto from './chem.jpg';
import physPhoto from './phys.jpg';
import bioPhoto from './bio.jpg';

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const number=i=>String(i).padStart(2,'0');
const picture={chem:chemPhoto,phys:physPhoto,bio:bioPhoto};
const category={
 chem:['化学','一氧化碳还原氧化铁','观察氧化铁的颜色变化，用澄清石灰水检验生成的气体。','CHEMISTRY','高温下，一氧化碳与氧化铁反应，生成铁和二氧化碳。','3CO + Fe₂O₃　<b>高温<br>⟶</b>　2Fe + 3CO₂','本实验含剧毒气体和高温环节，仅限虚拟操作。反应和冷却时间已压缩。'],
 phys:['物理','测量小灯泡的电功率','接通电路，移动滑片，比较不同电压下的灯丝亮度。','PHYSICS','将电流表与小灯泡串联，电压表并联在小灯泡两端。测得电压和电流后，相乘得到小灯泡的功率。','P = U × I','模型采用 3 V 理想电源、7 Ω 恒定灯丝电阻及 0～20 Ω 变阻器。实际灯丝的电阻随温度变化。'],
 bio:['生物','检测生物组织中的糖类','用梨汁和苹果汁做显色实验，与蓝色对照管比较。','BIOLOGY','将样品和斐林试剂混合，在水浴中加热。样品若含还原糖，会产生砖红色的氧化亚铜沉淀。','还原糖　＋　斐林试剂　<b>水浴<br>⟶</b>　砖红色沉淀','演示样品为梨汁和苹果汁，蓝色对照管中只有试剂。模拟水浴已加速，读数不代表真实实验用时。']
};
const icons={
 waves:'M2 6q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 18q2-3 5 0t5 0 5 0 5 0',
 fly:'M3 10 22 2l-8 19-3-8-8-3Zm8 3L22 2',lift:'M12 2v20M7 7l5-5 5 5M7 17l5 5 5-5M4 12h16',
 gear:'M10 2h4l1 3 3 1 2.7-.5 1.5 3-2.2 2v3l2.2 2-1.5 3L18 18l-3 1-1 3h-4l-1-3-3-1-2.7.5-1.5-3 2.2-2v-3l-2.2-2 1.5-3L6 6l3-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 chem:'M8 3h8m-6 0v6L3 20q-.2 1 1 1h16q1 0 1-1L14 9V3M7 14h10M10 17h.1m4 1h.1',
 phys:'M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0c0 5-4 5-4 8Zm1 3h4m-3 2h2M12 16v-5L9 8m3 3 3-3',
 bio:'M7 20L18 9M5 18 16 7M8 12l5 5m-2-8 5 5M4 22C4 16 1 3 12 3s8 13 8 18M2 5C5 5 20 10 20 21',
 back:'M20 12H4m7 7-7-7 7-7',prev:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',up:'m6 15 6-6 6 6',
 play:'M6 4l14 8-14 8z',pause:'M8 5v14m8-14v14',close:'M5 5l14 14M5 19 19 5',
 camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',note:'M8 4H4v17h16V4h-4M8 2h8v5H8zM8 11h8m-8 4h6',
 box:'m12 2 9 5v10l-9 5-9-5V7zm0 10 9-5M3 7l9 5v10M7 5l9 5',
 home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
 top:'m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6',
 focus:'M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15Z',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 orbit:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zm3-1v4M2 10q10 6 20 0m0 4v-4h-4',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zm7-2v4',pan:'M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',check:'M4 12l5 5L20 6'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
const ids=Object.keys(category),lobby=$('#lobby'),play=$('#play'),canvas=$('#world'),modal=$('#modal'),out=$('#contents');
let cinema=true,cut=-1;
let engine,active,idx=0,key='chem',cur,auto=false,paused=false,speed=1,elapsed=0,clock=0,quiet=0,lamp=false,level='standard',marks=true,raf=0,nextTime=0,handle,refreshTimer;
let transition=null,dirty=0,hover=null,clickPos=null,tagPoint=null,lastUI='',running=false,lastFrame=0;
const cache={},ray=new T.Raycaster(),mouse=new T.Vector2();
function toast(text){
 const n=$('#notice');n.textContent=text;n.classList.add('on');
 clearTimeout(handle);handle=setTimeout(()=>{n.classList.remove('on');n.textContent=''},2650);
}
const set=(id,t)=>{const node=$(id);if(node.textContent!==String(t))node.textContent=t};
const show=(id,flag)=>$(id).hidden=!flag;
function select(i){
 idx=(i+3)%3;key=ids[idx];cur=category[key];
 const img=$('#poster');img.classList.remove('show');void img.offsetWidth;img.src=picture[key];img.classList.add('show');
 set('#subject',cur[0]+'    /    '+cur[3]);set('#name',cur[1]);set('#summary',cur[2]);set('#index',number(idx+1));
 $$('#choices button').forEach((b,n)=>{b.classList.toggle('active',i===n||idx===n);b.setAttribute('aria-pressed',idx===n)});
 $('#start').innerHTML=(cache[key+'-free']?.bench?.changed?'继续自由实验':'自由实验')+icon('right');
}
function shared(root,notes,preview){
 return {...engine.K,root,toast:preview?()=>{}:toast,note:t=>{if(notes.at(-1)!==t)notes.push(t)}};
}
function create(preview=false,isFree=false){
 const root=new T.Group(),notes=[];root.name=key;
 const fluids=new LiquidSystem();
 const owner={root,notes,preview,time:0,fluids};
 let model=window.experiments[key]({...shared(root,notes,preview),free:isFree,liquid:(body,options)=>fluids.add(body,options),
   select:id=>owner.bench?.select(id),restore:id=>owner.bench?.restored(id)});
 owner.model=model;fluids.step(0,0);
 if(isFree)owner.bench=new Workbench(owner,engine,redraw,toast);
 const targets={};root.traverse(o=>{
  if(!o.userData.pick)return;
  if(!targets[o.userData.pick]||o.userData.label==='硬质玻璃管')targets[o.userData.pick]=o;
 });
 owner.targets=targets;return owner;
}
function release(obj){
 obj.fluids.dispose();
 const keep=new Set(Object.values(engine.K.M));
 obj.root.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();
 if(o.material&&!keep.has(o.material)&&o.material!==engine.K.contact){
   if(o.material.map&&!o.isSprite&&o.material.map!==engine.K.spot)o.material.map.dispose();
   o.material.dispose();
 }});
}
function swap(next){
 if(active){
  engine.scene.remove(active.root);
  if(active.preview)release(active);
 }
 active=next;
 if(active)engine.scene.add(active.root);
 lastUI='';tagPoint=null;dirty=1;hover=null;clickPos=null;$('#notice').classList.remove('on');$('#notice').textContent='';$('#tooltip').classList.remove('on');
}
function loadScene(demo){
 stopMotion();freeCamera(false);
 const name=key+(freeMode?'-free':'-guided');
 const base=demo?null:cache[name]||(cache[name]=create(false,freeMode));
 frozen=false;rate=1;
 auto=demo;paused=false;speed=1;cinematic(true);cut=-1;elapsed=0;nextTime=1.5;
 $('#night').classList.toggle('active',lamp);swap(auto?create(true):base);show('#timeline',auto);
 $('#demo').innerHTML=icon(auto?'pause':'play')+(auto?'暂停':'演示');
 $('#slow').textContent='1×';
 set('#category',cur[0]+'   /   '+cur[3]);
 set('#title',cur[1]);show('#play',true);show('#lobby',false);
 play.classList.remove('clean');
 showFree();home(true);sync();
 document.title='OK LAB 3D · '+cur[1];
}
function enter(demo=false){
 if(!$('#loading').hidden||running)return;
 show('#loading',true);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
    if(!engine){
      engine=space(canvas);
      engine.controls.addEventListener('start',()=>{transition=null;quiet=clock+3.5;if(auto)cinematic(false)});
      engine.controls.addEventListener('change',()=>{dirty=Math.max(dirty,.13)});
      engine.light(lamp);resize();
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('图形上下文已中断，请重新加载页面。')});
    }
    loadScene(demo);running=true;lastFrame=0;
    frame(performance.now());
    requestAnimationFrame(()=>show('#loading',false));
  }catch(e){
    console.error(e);show('#loading',false);running=false;show('#play',false);show('#lobby',true);
    dialog('无法载入三维场景','<p>请使用支持 WebGL 2 的新版 Chrome 或 Edge 打开文件。若显存不足，可先在首页的画面设置中选择「流畅」。</p><p id="problem"></p>');
    set('#problem',e.message);
  }
 }));
}
function leave(){
 if(!running)return;
 stopMotion();freeCamera(false);freeMode=true;running=false;cancelAnimationFrame(raf);transition=null;
 swap(null);auto=false;paused=false;
 show('#play',false);show('#lobby',true);$('#notice').classList.remove('on');select(idx);
 document.title='OK LAB 3D · 虚拟实验室';
}
const poses={
 chem:[[1.55,4.18,11.38],[0,1.27,0]],
 phys:[[2.41,7.49,10.96],[0,.71,.32]],
 bio:[[1.46,5.48,11.65],[0,1.27,.05]]
};
function resize(){
 if(!engine)return;
 const {cam,renderer,tune}=engine;
 cam.aspect=innerWidth/innerHeight;
 cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(30.7/2))*Math.max(1,1.72/cam.aspect)));
 cam.updateProjectionMatrix();tune(level);dirty=1;
}
function move(p,t,now=false,duration=.73){
 const {cam,controls}=engine;
 if(fly)freeCamera(false);
 const pos=new T.Vector3(...p),target=new T.Vector3(...t);
 if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){
  transition=null;
  controls.enableDamping=false;controls.update();controls.enableDamping=true;
  cam.position.copy(pos);controls.target.copy(target);controls.update();
 }else transition={pos,target,duration,from:cam.position.clone(),look:controls.target.clone(),age:0};
 dirty=.45;
}
function home(now=false){move(...poses[key],now)}
function targetPoint(id){
 const ob=active.targets[id];if(!ob)return null;
 const b=new T.Box3().setFromObject(ob);
 if(b.isEmpty())return ob.getWorldPosition(new T.Vector3());
 const center=b.getCenter(new T.Vector3());
 if(key==='chem'&&id==='gas')center.set(-3.54,2.64,-.67);
 if(key==='chem'&&id==='tube')center.set(0,2.24,0);
 if(key==='chem'&&id==='wash')center.set(2.77,1.36,0);
 if(key==='chem'&&id==='torch')center.set(0,1.1,0);
 if(key==='phys'&&id==='L')center.set(-.12,1.81,-.28);
 if(key==='bio'&&id==='fruit')center.set(-3.64,1.68,.77);
 if(key==='bio'&&id==='reagent')center.set(-3.71,2.22,-.82);
 if(key==='bio'&&id==='lamp')center.set(1.5,.46,-.64);
 if(key==='chem'&&id==='sample')center.set(-2.44,.68,.82);
 if(key==='chem'&&id==='lamp')center.set(3.785,1.18,0);
 return center;
}
function focus(id=bench()?.current||active.model.view().focus){
 const b=bench();if(b){
  if(!id||!b.map.has(id)){home();return}
  const p=b.map.get(id);b.select(id);
  const c=b.center,dim=Math.max(p.height*1.45,p.size?.[0]||p.radius*2,.86);
  const vec=new T.Vector3(.23,.47,1).normalize().multiplyScalar(Math.max(1.85,dim*1.95));
  move(c.clone().add(vec).toArray(),c.toArray());return
 }
 if(auto)cinematic(false);if(!id){home();return}
 let c=targetPoint(id);if(!c){home();return}
 let v=[1.06,1.43,5.6];
 if(key==='chem'&&id==='tube')v=[1.13,1.02,5.28];
 if(key==='chem'&&id==='gas')v=[1.5,.96,4.7];
 if(key==='phys')v=id.length===2?[.48,3.25,4.18]:[.41,2.75,5.96];
 if(key==='bio'&&['bath','lamp'].includes(id))v=[2,1.64,6.6];
 move(c.clone().add(new T.Vector3(...v)).toArray(),c.toArray());
}
function mode(){
 lamp=!lamp;engine.light(lamp);$('#night').classList.toggle('active',lamp);dirty=.65;
}
// Shot coordinates use the same apparatus and tabletop as manual mode.
const director={
 chem:{
  1:[[.94,3.89,9.18],[-.33,1.26,.13]],
  3:[[3.16,3.08,7.44],[2.31,1.53,.05]],
  4:[[1.3,3.94,11.46],[0,1.39,0]],
  6:[[1.62,3.04,6.07],[0,1.79,0]],
  7:[[3.93,3.28,6.38],[2.62,1.48,0]],
  8:[[.65,3.86,10.16],[0,1.48,0]],
  10:[[1.55,4.18,11.38],[0,1.27,0]]},
 phys:{
  1:[[-.1,6.86,10.65],[.05,.76,.08]],
  2:[[.06,3.54,7.47],[-.05,1.32,-.48]],
  3:[[1.83,4.95,8.69],[1.16,1,.09]],
  5:[[.31,4.1,8.35],[0,1.36,-.34]],
  7:[[2.41,7.49,10.96],[0,.71,.32]]},
 bio:{
  1:[[-.07,4.03,9.05],[-1.61,1.36,-.06]],
  2:[[1.47,5.9,10.19],[0,1.2,.03]],
  4:[[2.67,4.46,9.37],[1.32,1.46,-.34]],
  5:[[-.18,4.61,11.6],[0,1.45,0]],
  6:[[.92,3.07,6.25],[-.11,1.19,1.01]]}
};
function cinematic(on){
 cinema=on;
 $('#cinema').classList.toggle('active',on);
 $('#cinema').setAttribute('aria-pressed',on);
 if(!on)transition=null;
}
function tickCamera(dt){
 const {controls,cam}=engine;
 if(drive(dt))return;
 if(auto&&cinema&&!modal.open&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const i=active.model.view().i,shot=director[key][i];
  if(i!==cut){cut=i;if(shot)move(shot[0],shot[1],false,1.91)}
 }
 if(transition){
  let s=transition;s.age+=(auto&&cinema?(paused||modal.open?0:speed):1)*dt;let f=Math.min(1,s.age/s.duration);f=f*f*(3-2*f);
  cam.position.lerpVectors(s.from,s.pos,f);controls.target.lerpVectors(s.look,s.target,f);
  if(f===1)transition=null;
 }else if(auto&&cinema&&!paused&&!modal.open&&clock>quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let vec=cam.position.clone().sub(controls.target);vec.applyAxisAngle(new T.Vector3(0,1,0),Math.sin(elapsed*.42)*dt*.067);cam.position.copy(controls.target).add(vec);
 }
 controls.target.clamp(new T.Vector3(-15,-3.9,-15),new T.Vector3(15,13,15));controls.update();
 safePoint(cam.position);cam.updateMatrixWorld(true);
}
function reset(){
 stopMotion();frozen=false;rate=1;selectTool('move');if(bench())bench().reset();else active.model.reset();if(auto){paused=false;cut=-1;$('#demo').innerHTML=icon('pause')+'暂停'}active.notes.length=0;active.fluids.reset();active.finished=false;active.time=0;elapsed=0;nextTime=1.2;lastUI='';dirty=1;
 home();sync();$('#notice').classList.remove('on');
}
function step(){
 const view=active.model.view();
 if(view.failed){reset();return}
 if(view.done){if(auto)reset();else report();return}
 active.model.next();nextTime=elapsed+3.6;dirty=2.94;sync();
}
function toggleAuto(){
 if(!auto){loadScene(true);return}
 paused=!paused;$('#demo').innerHTML=icon(paused?'play':'pause')+(paused?'继续':'暂停');lastUI='';sync();
}
function sync(){
 if(bench()){freshUI();return}
 const v=active.model.view(),s=active.model.steps;
 const token=JSON.stringify([v,auto,paused]);if(lastUI===token)return;lastUI=token;
 set('#count',v.failed?'操作中止':v.done?'实验完成':(auto?'演示':'步骤')+'  '+number(v.i+1)+' / '+number(s.length));
 set('#operation',v.done?'观察结果':v.failed?'重新开始':s[v.i]);set('#instruction',v.hint);
 $('#stats').innerHTML=v.stats.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('');
 $('#progress').innerHTML=s.map((_,i)=>'<i class="'+(v.done||i<v.i?'done':i===v.i?'now':'')+'"></i>').join('');
 let action=v.busy?'完成本步':v.failed?'重置实验':v.done?auto?'重新演示':'查看报告':v.i===0&&key==='phys'?'一键接线':v.i===0&&!auto?'开始实验':'下一步';
 $('#advance').innerHTML=action+icon(v.done?'check':'right');
 if(auto&&v.done){$('#demo').innerHTML=icon('reset')+'重播';if(!active.finished){nextTime=Infinity;active.finished=true}}
 show('#control',!!v.slider&&!auto);
 if(v.slider){
  set('#control label',v.slider.name);set('#control output',v.slider.text);
  $('#slider').value=Math.round(v.slider.value*1000);
 }
 tagPoint=v.focus?targetPoint(v.focus):null;
 $('#closeup').disabled=!v.focus;
}
function pin(){
 const {cam}=engine;
 if(!tagPoint||!marks||auto){show('#mark',false);return}
 const p=tagPoint.clone().project(cam);
 const x=(p.x+1)*.5*innerWidth,y=(1-p.y)*.5*innerHeight;
 if(p.z>1||p.z<0||x<16||y<55||x>innerWidth-16||y>innerHeight-70){show('#mark',false);return}
 const mark=$('#mark');mark.style.left=x+'px';mark.style.top=y+'px';mark.hidden=false;
}
function frame(now){
 if(!running)return;
 const dt=lastFrame?Math.min(.25,(now-lastFrame)/1000):.016;
 lastFrame=now;clock+=dt;const {renderer,cam,scene}=engine;
 const delta=modal.open||paused||frozen?0:dt*(auto?speed:bench()?rate:1);
 elapsed+=delta;active.time+=delta;
 if(auto&&!paused&&!modal.open&&elapsed>nextTime&&!active.model.view().done)step();
 if(bench()){
  const b=bench();
  for(let remaining=delta;remaining>1e-7;){
   const d=Math.min(.05,remaining);remaining-=d;
   active.model.tick(d,active.time-remaining);
  }
  b.tick(Math.min(dt,.12));b.mark.visible=b.mark.visible&&marks&&!play.classList.contains('clean');
 }else if(delta>0)active.model.tick(delta,active.time);
 active.fluids.step(delta,dt);
 tickCamera(dt);sync();pin();
 if(hover&&!clickPos){tooltip(hover);hover=null}
 if(dirty>0){renderer.shadowMap.needsUpdate=true;dirty-=dt}
 renderer.render(scene,cam);
 raf=requestAnimationFrame(frame);
}
function hit(e,exclude=null){
 const b=canvas.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
 ray.setFromCamera(mouse,engine.cam);
 for(let h of ray.intersectObject(active.root,true)){
  let obj=h.object,target=null,part=null,ok=true;
  if(obj.isSprite)continue;
  for(;obj;obj=obj.parent){if(!obj.visible||obj.userData.noPick){ok=false;break}if(!target&&obj.userData.pick)target=obj;if(!part&&obj.userData.labPart)part=obj.userData.labPart}
  if(!part&&bench()?.map.has(target?.userData.pick))part=target.userData.pick;
  if(!ok||(exclude&&(part===exclude||target?.userData.pick===exclude)))continue;
  if(target||part)return {id:target?.userData.pick||part,label:target?.userData.label||bench()?.map.get(part)?.name,world:h.point,part};
 }
}
function tooltip(e){
 const n=$('#tooltip'),h=hit(e);
 canvas.style.cursor=h?(bench()?'grab':'pointer'):(fly?'crosshair':'grab');n.classList.toggle('on',!!h);
 if(!h)return;
 n.textContent=h.label;n.style.top=Math.max(4,e.clientY-46)+'px';n.style.left=Math.max(97,Math.min(innerWidth-110,e.clientX))+'px';
}
canvas.addEventListener('pointerdown',e=>{if(e.isPrimary)clickPos=[e.clientX,e.clientY];$('#tooltip').classList.remove('on')});
canvas.addEventListener('pointermove',e=>{if(!e.buttons&&e.pointerType==='mouse')hover=e});
canvas.addEventListener('pointerleave',()=>{hover=null;$('#tooltip').classList.remove('on')});
canvas.addEventListener('pointercancel',()=>clickPos=null);
canvas.addEventListener('pointerup',e=>{
 const from=clickPos;clickPos=null;
 if(!from||e.button!==0||Math.hypot(from[0]-e.clientX,from[1]-e.clientY)>6)return;
 let h=hit(e);
 const marker=$('#mark');
 if(!marker.hidden&&!auto&&!play.classList.contains('clean')){
  const r=marker.getBoundingClientRect();
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<13&&active.model.view().focus)
   h={id:active.model.view().focus,world:tagPoint.clone()};
 }
 if(bench()){if(!h)clearSelection();return}
 if(h){if(auto){cinematic(false);focus(h.id);return}active.model.pick(h.id,h.world);dirty=3;sync()}
});
function dialog(name,html){
 stopMotion();
 set('.heading b',name);out.innerHTML=html;
 if(!modal.open)modal.showModal();out.scrollTop=0;
}
function dismiss(){modal.close()}
modal.addEventListener('close',()=>{if(!modal.open)out.innerHTML=''})
function settings(){
 dialog('画面设置','<label class="row">实时画质<select id="quality"><option value="low">流畅</option><option value="standard">高清</option><option value="ultra">极致</option></select></label>'+
 '<label class="row">夜间灯光<input id="nightCheck" type="checkbox"></label><label class="row">标记当前器材<input type="checkbox" id="marks"></label><p class="kicker">摄影与显示</p>'+
 '<p>极致模式提高渲染分辨率、台面反射和阴影精度。如果转动视角时画面卡顿，可以切换到流畅模式。</p><p>封面为离线光线追踪渲染图。实验台使用 WebGL 实时绘制，材质和光线会随视角与画质设置变化。</p><div class="buttons"><button class="accent" id="finish">完成</button></div>');
 const q=$('#quality');q.value=level;q.onchange=()=>{level=q.value;resize()};
 $('#nightCheck').checked=lamp;$('#nightCheck').onchange=()=>{if(engine)mode();else lamp=!lamp};
 $('#marks').checked=marks;$('#marks').onchange=e=>marks=e.target.checked;
 $('#finish').onclick=dismiss;
}
function steps(){
 const a=active.model,v=a.view();
 dialog('实验步骤',a.steps.map((s,i)=>'<div class="row '+(v.i===i&&!v.done?'active':'')+'"><span>'+number(i+1)+'　'+s+'</span>'+(v.i>i||v.done?icon('check'):v.i===i?'当前':'')+'</div>').join('')+'<div class="buttons"><button class="accent" id="resume">返回实验</button></div>');
 $('#resume').onclick=dismiss;
}
function guide(){
 const schematic='<svg class="diagram" viewBox="0 0 520 202"><path d="M50 148V76h98m40 0h100m40 0h135v40h-50m9-7-9 7 9 7M240 76V24h48m40 0h38v52m-2 72H216m-15 0h-31m-25 0H50m95 0 25-22m31 12v20m15-28v36m148-18h46v-6m-12 0h24V94h-24zM295 63l26 26m-26 0 26-26"/><circle cx="168" cy="76" r="20"/><circle cx="308" cy="76" r="20"/><circle cx="308" cy="24" r="20"/><g fill="#e8f2f1" stroke="none" text-anchor="middle" font-size="17"><text x="168" y="82">A</text><text x="308" y="30">V</text><text x="210" y="190">3 V</text><text x="410" y="170">0–20 Ω</text></g></svg>';
 if(bench()){
  dialog('自由实验指引','<h3>'+cur[1]+'</h3>'+bench().model.help+(key==='phys'?schematic:'')+
   (active.fluids.all.length?'<h3>观察液面</h3><p>选中有液体的容器，按 F 拉近镜头。拖动后突然停下，或点击「轻晃」，观察波峰沿杯壁来回移动。可用左上角的 0.25× 慢放。晃动不改变实验中的液量。</p>':'')+
   '<h3>器材操作</h3><p>直接拖动器材，点击器材查看可用操作。底部工具切换平移、升降、旋转，切换后拖动选中的器材。也可按住 Alt 上下拖动抬放，按住 Shift 拖动转向。拖动时滚轮调节高度。松手后会尝试连接兼容部件，或在重力作用下落回台面。</p><p>方向键微调位置，Z 和 X 转向，G 归位选中器材。点击空白或按 Esc 取消选中。点击「器材」可直接选择细小部件。P 暂停时间，暂停时仍可调整布局。</p>'+
   '<h3>视角</h3><p>拖动空白处环绕，右键平移，滚轮拉近。V 切换自由飞行，拖动空白处转头，WASD 移动，Q / E 下降或上升，Shift 加速。F 移近选中器材，R 返回全景，H 隐藏界面。点击「分步实验」查看原有引导。</p><div class="buttons"><button class="accent" id="resume">返回实验</button></div>');
  $('#resume').onclick=dismiss;return;
 }
 dialog('实验指引','<h3>'+cur[1]+'</h3><p>'+cur[4]+'</p><div class="equation">'+cur[5]+'</div>'+(key==='phys'?schematic:'')+'<h3>操作方法</h3><p>点击标记位置对应的器材，或使用下方操作按钮。拖动空白处旋转视角，滚轮缩放，右键拖动平移。触屏可单指旋转，双指缩放。</p><p>按 F 聚焦当前器材，R 返回全景，H 隐藏或恢复界面。点击「演示」可独立播放，结束后回到手动实验。</p><p class="warning">'+cur[6]+'</p><div class="buttons"><button class="sub" id="listSteps">所有步骤</button><button class="accent" id="resume">返回实验</button></div>');
 $('#listSteps').onclick=steps;$('#resume').onclick=dismiss;
}
function objects(){
 if(bench()){
  const b=bench();
  dialog('选择器材','<p>选择模型后可以移动、转向或单独归位。按 F 靠近观察。</p><div class="sheet">'+b.items.map(p=>'<button data-part="'+p.id+'" class="'+(b.current===p.id?'active':'')+'">'+icon('box')+p.name+'</button>').join('')+'</div>');
  $$('[data-part]').forEach(el=>el.onclick=()=>{dismiss();b.select(el.dataset.part);selectTool('move');sync()});return
 }
 const entries=Object.entries(active.targets).filter(([id])=>!id.startsWith('wire'));
 const v=active.model.view();
 dialog('器材观察','<p>选择器材，镜头会移近该位置。按 R 可返回全景。</p><div class="sheet">'+entries.map(([id,o])=>'<button data-pick="'+id+'" class="'+(id===v.focus?'active':'')+'">'+icon('focus')+o.userData.label+'</button>').join('')+'</div>');
 $$('[data-pick]').forEach(b=>b.onclick=()=>{dismiss();focus(b.dataset.pick)});
}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function report(){
 const notes=active.notes.slice();
 if(bench()){
  const v=active.model.view(bench().current);
  notes.push((bench().selected?.name||'当前实验台')+'　'+v.stats.map(pair=>pair.join(' ')).join('，'));
 }
 dialog(auto?'演示记录':'实验报告','<h3>'+cur[1]+'</h3><ol>'+notes.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(!notes.length?'<p>操作实验器材后，记录会按顺序显示在这里。</p>':'')+'<label>我的观察与结论<textarea id="draft" placeholder="写下观察到的变化或数据规律"></textarea></label><div class="buttons"><button class="sub" id="resume">返回实验</button><button class="accent" id="save">导出报告</button></div>');
 const text=$('#draft'),owner=active;
 if(owner.draft===undefined){try{owner.draft=localStorage.getItem("ok3-note-"+key)||''}catch{}}
 text.value=owner.draft||'';
 text.oninput=()=>{owner.draft=text.value;if(!auto)try{localStorage.setItem('ok3-note-'+key,text.value)}catch{}};
 $('#save').onclick=()=>{
  const content=['OK LAB 3D    '+(auto?'演示记录':'实验报告'),cur[1],new Date().toLocaleString('zh-CN'),'','实验记录',...notes,'','我的观察与结论',text.value,'',cur[6]].join('\r\n');
  download(new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}),cur[1]+'-3D实验记录.txt');
 };
 $('#resume').onclick=dismiss;
}
function restart(){
 if((bench()?!bench().changed:!active.model.view().i)&&!active.notes.length||auto){reset();return}
 dialog('重新实验','<p>本轮操作和读数将被清空，个人笔记会保留。</p><div class="buttons"><button id="cancel" class="sub">取消</button><button class="accent" id="again">重置</button></div>');
 $('#cancel').onclick=dismiss;$('#again').onclick=()=>{dismiss();reset()};
}
function toggleHud(){play.classList.toggle('clean')}
function screenShot(){
 const {renderer,scene,cam}=engine;
 const old=renderer.getPixelRatio();
 const scale=Math.min((level==='low'?1920:3840)/innerWidth,(level==='low'?1080:2160)/innerHeight);
 try{
  renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false);
  renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);
  const url=canvas.toDataURL('image/png');
  if(url==='data:,')throw new Error('invalid image');
  dialog('实验快照','<img id="preview" alt="当前实验台快照"><div class="buttons"><span class="pixel"></span><button class="sub" id="resume">返回实验</button><a id="export" class="accent">保存 PNG</a></div>');
  $('#preview').src=url;$('#export').href=url;$('#export').download=cur[1]+'-3D快照.png';set('.pixel',canvas.width+' × '+canvas.height);
  $('#resume').onclick=dismiss;
 }catch(e){toast('本次快照无法生成，请切换到流畅画质后重试。')}
 finally{renderer.setPixelRatio(old);renderer.setSize(innerWidth,innerHeight,false)}
}
import {Workbench} from './bench.js';
const pressed=new Set();
let freeMode=true,fly=false,pointing=null,look=null,held=null,operationKey='',rate=1,frozen=false,toolMode='move',nudgeTime=0,grabTarget=null;
const redraw=(dt=.45)=>{dirty=Math.max(dirty,dt);lastUI=''};
function bench(){return active?.bench||null}
function freeCamera(b,announce=false){
 if(!engine)return;
 if(auto&&b)cinematic(false);
 fly=b;look=null;pressed.clear();transition=null;
 const {cam,controls}=engine;
 controls.enabled=!b;
 if(b){
  const direction=cam.getWorldDirection(new T.Vector3());controls.target.copy(cam.position).addScaledVector(direction,4);
 }else controls.update();
 $('#float').classList.toggle('active',b);$('#float').setAttribute('aria-pressed',b);
 $('#cameraMode').innerHTML=icon(b?'orbit':'fly')+(b?'回到环绕':'自由飞行');
 show('#flightPad',b);
 if(announce)toast(b?'拖动空白处转头，WASD 移动，Q / E 升降':'拖动空白处环绕，右键平移，滚轮缩放');
}
function stopMotion(){
 show('#wirePreview',false);pressed.clear();look=null;pointing=null;held=null;grabTarget=null;
 if(bench()?.drag)bench().finish(true);
 if(engine)engine.controls.enabled=!fly;
}
function safePoint(c){
 c.x=T.MathUtils.clamp(c.x,-20.8,20.8);c.z=T.MathUtils.clamp(c.z,-20.8,20.8);c.y=T.MathUtils.clamp(c.y,-4.07,21.1);
 if(c.x>-7.65&&c.x<7.65&&c.z>-4.5&&c.z<4.16&&c.y<.1){
  const d=[c.x+7.65,7.65-c.x,c.z+4.5,4.16-c.z,.1-c.y];
  switch(d.indexOf(Math.min(...d))){case 0:c.x=-7.65;break;case 1:c.x=7.65;break;case 2:c.z=-4.5;break;case 3:c.z=4.16;break;case 4:c.y=.1}
 }
}
function drive(dt){
 const {cam,controls}=engine;
 const b=bench();
 if(!modal.open&&b&&b.selected&&!b.drag){
   const turn=(pressed.has('KeyZ')?1:0)-(pressed.has('KeyX')?1:0);
   if(turn)b.rotate(turn*dt*1.54);
   const dx=Number(pressed.has('ArrowRight'))-Number(pressed.has('ArrowLeft')),dz=Number(pressed.has('ArrowDown'))-Number(pressed.has('ArrowUp'));
   if(dx||dz){b.nudge(dx*dt*1.1,dz*dt*1.1);nudgeTime=clock}
   else if(nudgeTime){b.releaseNudge();nudgeTime=0}
 }
 if(fly){
  const amt=(pressed.has('ShiftLeft')||pressed.has('ShiftRight')?7.9:3.3)*dt;
  const move=new T.Vector3(),forward=cam.getWorldDirection(new T.Vector3()),side=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);
  if(!modal.open){
   move.addScaledVector(forward,Number(pressed.has('KeyW'))-Number(pressed.has('KeyS')));
   move.addScaledVector(side,Number(pressed.has('KeyD'))-Number(pressed.has('KeyA')));
   move.y+=Number(pressed.has('KeyE'))-Number(pressed.has('KeyQ'));
   if(move.lengthSq())cam.position.addScaledVector(move.normalize(),amt);
  }
  safePoint(cam.position);
  controls.target.copy(cam.position).addScaledVector(forward,4);
  cam.updateMatrixWorld(true);return true;
 }
 return false;
}
function selectPart(id,update=true){
 const b=bench();if(!b)return;
 b.select(id);
 if(update)sync();
}
function dragHover(e,target){
 const n=$('#tooltip');
 if(!target){n.classList.remove('on');return}
 n.textContent='松开 → '+target.name;
 n.classList.add('on');
 n.style.top=Math.max(8,e.clientY-48)+'px';
 n.style.left=Math.max(96,Math.min(innerWidth-96,e.clientX))+'px';
}
function selectTool(t){
 toolMode=t;
 $$('#moves button[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool===t));
}
function pinId(id){return key==='phys'&&/^(?:[BASVLR][+-]|R[ud])$/.test(id)}
function projection(v){
 const p=v.clone().project(engine.cam);return new T.Vector2(innerWidth*(1+p.x)*.5,innerHeight*(1-p.y)*.5)
}
function nearbyPin(e){
 const h=hit(e);if(pinId(h?.id))return h;
 let best=21,result=null;
 for(const [id,o] of Object.entries(active.targets)){
  if(!pinId(id))continue;
  const world=o.localToWorld(new T.Vector3(0,.246,0)),p=projection(world);
  const d=Math.hypot(p.x-e.clientX,p.y-e.clientY);
  if(d<best){best=d;result={id,world,label:o.userData.label,part:id[0]}}
 }
 return result;
}
function drawCord(e){
 const dest=nearbyPin(e),a=pointing.x,c=pointing.y;
 const at=dest?projection(dest.world):new T.Vector2(e.clientX,e.clientY);
 const x=at.x,y=at.y;
 show('#wirePreview',true);
 $('#previewLead').setAttribute('d','M'+a+' '+c+' Q'+((a+x)/2)+' '+(Math.max(y,c)+Math.min(95,Math.abs(x-a)*.25))+' '+x+' '+y);
 $('#wireTip').setAttribute('cx',x);$('#wireTip').setAttribute('cy',y);
 dragHover(e,dest&&dest.id!==pointing.h.id?{name:dest.label}:null);
}
function sceneDown(e){
 if(!running||modal.open)return;
 if(e.button!==0&&e.button!==2&&e.button!==1)return;
 if(held!==null||look){
  e.stopImmediatePropagation();return;
 }
 transition=null;$('#tooltip').classList.remove('on');hover=null;
 const b=bench(),h=e.button===0?hit(e):null;
 if(b&&h&&e.isPrimary&&!e.ctrlKey){
   const p=b.map.get(h.part);
   held=e.pointerId;pointing={h,x:e.clientX,y:e.clientY,drag:false};
   if(key==='phys'&&toolMode==='move'&&!e.shiftKey&&!e.altKey&&(pinId(h.id)||h.id==='rider')){
     pointing.kind=h.id==='rider'?'rider':'lead';
   }else if(p){
     b.begin(p,h,e);b.drag.rotating||=toolMode==='yaw';b.drag.vertical||=toolMode==='lift';
   }
   e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
   canvas.style.cursor='grabbing';engine.controls.enabled=false;
   return;
 }
 if(fly){
   look={x:e.clientX,y:e.clientY,firstX:e.clientX,firstY:e.clientY,id:e.pointerId,pan:e.button===2};
   e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);return;
 }
}
function sceneMove(e){
 if(look&&look.id===e.pointerId){
  const {cam}=engine;const dx=e.clientX-look.x,dy=e.clientY-look.y;
  look.x=e.clientX;look.y=e.clientY;
  if(look.pan){cam.translateX(-dx*.006);cam.translateY(dy*.006)}
  else{
    const euler=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
    euler.y-=dx*.0033;euler.x=T.MathUtils.clamp(euler.x-dy*.0033,-1.569,1.569);euler.z=0;cam.quaternion.setFromEuler(euler);
  }
  e.stopImmediatePropagation();return;
 }
 if(held!==e.pointerId||!pointing)return;
 e.stopImmediatePropagation();
 const b=bench();if(!b)return;
 if(Math.hypot(e.clientX-pointing.x,e.clientY-pointing.y)>4)pointing.drag=true;
 if(!pointing.drag)return;
 if(pointing.kind==='lead'){drawCord(e);return}
 if(pointing.kind==='rider'){
  const o=b.map.get('R').obj,local=o.worldToLocal(pointing.h.world.clone());
  const a=projection(o.localToWorld(new T.Vector3(-1.1,local.y,local.z))),z=projection(o.localToWorld(new T.Vector3(1.1,local.y,local.z)));
  const line=z.clone().sub(a),v=new T.Vector2(e.clientX,e.clientY).sub(a).dot(line)/Math.max(1,line.lengthSq());
  if(b.current!=='R'){b.select('R');b.model.action('cancel',null)}
  b.model.slider(v,'R');b.changed=true;redraw(.42);return;
 }
 if(!b.drag)return;
 if(b.current!==b.drag.p.id)b.select(b.drag.p.id);
 const d=b.drag;
 const under=hit(e,d.p.id);
 grabTarget=under?.part||null;
 b.motion(e,grabTarget);
 dragHover(e,d.mode==='move'?b.map.get(grabTarget):null);
}
function sceneUp(e){
 if(look?.id===e.pointerId){
   if(e.type==='pointerup'&&Math.hypot(e.clientX-look.firstX,e.clientY-look.firstY)<4&&e.button===0)selectPart(null);
   look=null;canvas.releasePointerCapture(e.pointerId);e.stopImmediatePropagation();return;
 }
 if(held!==e.pointerId)return;
 e.stopImmediatePropagation();
 const b=bench(),last=pointing;
 held=null;pointing=null;grabTarget=null;
 canvas.releasePointerCapture(e.pointerId);engine.controls.enabled=!fly;canvas.style.cursor='grab';
 $('#tooltip').classList.remove('on');
 if(!b)return;
 show('#wirePreview',false);
 if(last?.kind==='lead'&&last.drag&&e.type==='pointerup'){
   const dest=nearbyPin(e);
   if(dest&&dest.id!==last.h.id){
    b.model.action('cancel',null);b.model.pick(last.h.id,last.h.world,last.h.part);b.model.pick(dest.id,dest.world,dest.part);
    b.changed=true;b.select(null);
   }else toast('将导线拖到另一接线柱上，再松开。');
 }
 const dragged=b.finish(e.type==='pointercancel');
 if(!dragged&&!last.drag&&e.type==='pointerup'){
   const h=last.h;if(h.part!==b.current)selectTool('move');b.select(h.part);b.model.pick?.(h.id,h.world,h.part);b.changed=true;
 }
 redraw(.75);sync();
}
canvas.addEventListener('pointerdown',sceneDown,true);
canvas.addEventListener('pointermove',sceneMove,true);
canvas.addEventListener('pointerup',sceneUp,true);
canvas.addEventListener('pointercancel',sceneUp,true);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{
 if(!running)return;
 const d=bench()?.drag;
 if(d&&pointing){
   e.preventDefault();e.stopImmediatePropagation();
   d.extra=T.MathUtils.clamp(d.extra-e.deltaY*.0028,-5,6);
   pointing.drag=true;bench().select(d.p.id);bench().motion(e,d.other);return;
 }
 if(fly){
  e.preventDefault();e.stopImmediatePropagation();engine.cam.translateZ(Math.sign(e.deltaY)*.44);return;
 }
},{capture:true,passive:false});
function showFree(){
 const b=bench(),on=!!b;
 play.classList.toggle('sandbox',on);
 show('#freedom',on);show('#manualBar',on);show('#steps',!on);show('#advance',!on);show('#progress',!on);
 show('#switchMode',!auto);show('#flytools',!auto);show('#float',!auto);
 $('#switchMode').innerHTML=icon(on?'book':'box')+(on?'分步实验':'自由实验');
 selectTool('move');operationKey='';nudgeTime=0;
}
function freshUI(){
 const b=bench(),sel=b.current,p=b.selected,v=b.model.view(sel);
 const canShake=!!active.fluids.of(p?.obj);
 const keyUI=JSON.stringify([v,sel,frozen,rate,marks,canShake]);
 const actions=v.actions||[];
 const buttonsKey=JSON.stringify([actions,sel]);
 if(lastUI===keyUI)return;lastUI=keyUI;
 set('#instruction',v.hint||'拖动物体，或点击器材查看可以执行的操作。');
 $('#stats').innerHTML=v.stats.map(([a,c])=>'<div><small>'+a+'</small><b>'+c+'</b></div>').join('');
 if(operationKey!==buttonsKey){
   $('#actions').innerHTML=actions.map(([op,label],i)=>'<button data-action="'+op+'" class="'+(i===0?'primaryOp':'')+'">'+label+'</button>').join('');
   operationKey=buttonsKey;
 }
 $('#selection').textContent=p?p.name:'自由实验';
 $('#freeCount').textContent=p?'当前器材':b.items.length+' 件器材';
 show('#swirl',canShake);$('#swirl').disabled=frozen;
 show('#moves',!!p);show('#unpick',!!p);show('#control',!!v.slider);
 if(v.slider){
  set('#control label',v.slider.name);set('#control output',v.slider.text);
  $('#slider').value=Math.round(v.slider.value*1000);
 }
 $('#closeup').disabled=!p;
 $('#freeze').innerHTML=icon(frozen?'play':'pause')+(frozen?'继续':'暂停');
 $('#freeze').classList.toggle('active',frozen);
 $('#rate').textContent=rate+'×';
 tagPoint=null;show('#mark',false);
}
function freeAction(op){
 const b=bench();if(!b)return;
 b.model.action?.(op,b.current);b.changed=true;redraw(2);sync();
}
function clearSelection(){
 const b=bench();if(!b)return;
 b.select(null);selectTool('move');b.model.action?.('cancel',null);redraw();sync();
}
function fastKeys(e){
 if(!running||modal.open||e.ctrlKey||e.metaKey||e.altKey||['SELECT','TEXTAREA'].includes(e.target.tagName)||e.target.tagName==='INPUT'&&e.code.startsWith('Arrow'))return;
 if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','KeyZ','KeyX','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
  if(e.code.startsWith('Arrow')&&bench()?.selected)e.preventDefault();pressed.add(e.code);
 }
 if(e.repeat)return;
 if(e.code==='KeyV'&&!auto)freeCamera(!fly,true);
 if(e.code==='KeyG'&&bench()?.selected)bench().restored(bench().current);
 if(e.code==='KeyP'&&bench())$('#freeze').click();
}
window.addEventListener('keydown',fastKeys);
window.addEventListener('keyup',e=>pressed.delete(e.code));
window.addEventListener('blur',stopMotion);
$('#float').onclick=$('#cameraMode').onclick=()=>freeCamera(!fly,true);
$('#switchMode').onclick=()=>{
 const next=!freeMode;freeMode=next;loadScene(false);
 toast(next?'自由实验 · 拖动器材，点击查看操作':'分步实验 · 按提示操作');
};
$('#moves').onclick=e=>{
 const b=bench(),el=e.target.closest('button');if(!b||!el)return;
 if(el.dataset.tool)selectTool(el.dataset.tool);
 if(el.id==='swirl'&&b.selected&&!frozen){active.fluids.shake(b.selected.obj,engine.cam);redraw(.1)}
 if(el.id==='ccw')b.rotate(Math.PI/12);
 if(el.id==='cw')b.rotate(-Math.PI/12);
 if(el.id==='replace')b.restored(b.current);
 if(el.id==='focusItem')focus(b.current);
};
$('#freeze').onclick=()=>{frozen=!frozen;redraw();sync()};
$('#rate').onclick=()=>{rate=rate===1?2:rate===2?.25:rate===.25?.5:1;redraw();sync()};
$('#unpick').onclick=clearSelection;
$('#actions').onclick=e=>{const el=e.target.closest('button');if(el)freeAction(el.dataset.action)};
$$('#flightPad button').forEach(b=>{
 const release=()=>pressed.delete(b.dataset.key);
 b.onpointerdown=e=>{pressed.add(b.dataset.key);b.setPointerCapture(e.pointerId)};
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=release;
 b.onclick=e=>{if(e.detail===0){pressed.add(b.dataset.key);setTimeout(release,180)}};
});

$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
$('#choices').innerHTML=ids.map(k=>'<button>'+icon(k)+'<div><small>'+category[k][0]+'</small><strong>'+category[k][1]+'</strong></div></button>').join('');
$$('#choices button').forEach((b,i)=>b.onclick=()=>select(i));
$$('.full').forEach(b=>b.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('浏览器未开放全屏，可以使用 F11。')}
});
const actions={start:()=>enter(),watch:()=>enter(true),prev:()=>select(idx-1),nxt:()=>select(idx+1),prefs:settings,back:leave,steps,guide,objects,report,gear:settings,
 demo:()=>{if(auto&&active.model.view().done)loadScene(true);else toggleAuto()},
 leaveDemo:()=>loadScene(false),slow:()=>{speed=speed===1?1.5:speed===1.5?2:speed===2?.5:1;set('#slow',speed+'×')},
 reset:restart,shot:screenShot,seeall:()=>{if(auto)cinematic(false);home()},topview:()=>{if(auto)cinematic(false);move([0,11.95,.62],[0,.47,.15])},closeup:()=>focus(),night:mode,
 cinema:()=>{cinematic(!cinema);cut=-1;if(cinema)home();toast(cinema?'自动运镜已开启':'可以自由调整视角')},
 hide:toggleHud,restore:toggleHud,cross:dismiss,advance:()=>{if(auto&&active.model.view().done){loadScene(true);return}step()}};
for(const [id,fn] of Object.entries(actions))$('#'+id).onclick=fn;
$('#slider').oninput=e=>{if(bench())bench().changed=true;active.model.slider(e.target.value/1000,bench()?.current);dirty=.4;sync()};
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}});
document.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.altKey||e.metaKey||!$('#loading').hidden)return;
 if(!running){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(idx+(e.key==='ArrowLeft'?-1:1));
  return;
 }
 if(e.code==='Escape'){if(play.classList.contains('clean'))toggleHud();else if(bench()?.selected)clearSelection();else if(fly)freeCamera(false);else leave()}
 if(e.code==='KeyH')toggleHud();if(e.code==='KeyR')actions.seeall();if(e.code==='KeyF')focus();
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();if(auto)actions.demo();else if(bench())$('#freeze').click();else step()}
});
addEventListener('resize',()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(resize,100)});
select(0);
