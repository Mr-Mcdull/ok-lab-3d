(() => {
'use strict';
window.experiments.phys = function(K){
 const {T,root,group,mesh,box,cyl,ball,rod,pipe,ring,lathe,mat,M,tag,glow,shadow,toast,note,mergeGeometries}=K;
 const pi=Math.PI, tau=2*pi, clamp=v=>Math.max(0,Math.min(1,v));
 const lacquer=mat(0x14525a,.44,.29), enamel=mat(0x23434a,.5,.32), black=mat(0x12191c,.17,.27);
 const steel=M.steel,chrome=M.chrome,brass=mat(0xc4924c,.85,.25), copper=mat(0xe59863,.86,.32);
 const bone=mat(0xefe6d1,.03,.24),rubber=M.rubber,red=mat(0xb71d19,.12,.25),amber=mat(0xd76c21,.15,.23);
 const papers=[],meters=[],ports={},cords=[];
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const spinZ=(o,a)=>{o.rotation.z=a;return o};
 const spinX=(o,a)=>{o.rotation.x=a;return o};
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 // Combine the static parts of each casing by material. Controls and transparent
 // surfaces remain separate so they can move and be picked independently.
 function fuse(parent){
  const byMaterial=new Map();
  for(const obj of parent.children.slice()){
   if(!obj.isMesh||obj.userData.pick||obj.material.transparent||obj.isSprite)continue;
   if(!byMaterial.has(obj.material))byMaterial.set(obj.material,[]);
   byMaterial.get(obj.material).push(obj);
  }
  byMaterial.forEach((arr,m)=>{
   if(arr.length<2)return;
   const geometries=arr.map(o=>{
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    return geo.applyMatrix4(o.matrix);
   });
   const combined=mergeGeometries(geometries,false);
   if(combined){arr.forEach(o=>parent.remove(o));mesh(parent,combined,m)}
   geometries.forEach(g=>g.dispose());
  });
 }
 function paper(w,h,fn,bright=.14){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');fn(ctx,w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;papers.push(tex);
  return mat(0xffffff,0,.54,{map:tex,emissive:0xffffff,emissiveIntensity:bright,emissiveMap:tex});
 }
 function label(parent,str,w,h,x,y,z,fg='#e8ece1',bg='#203337',flat=false){
  const ratio=w/h;
  const m=paper(768,Math.round(768/ratio),(ctx,W,H)=>{
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
   ctx.fillStyle=fg;ctx.font='bold '+Math.round(H*.675)+'px Arial, Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(str,W/2,H*.55,W*.94);
  });
  const obj=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
  if(flat)obj.rotation.x=-pi/2;
  obj.castShadow=false;return obj;
 }
 function screw(p,x,y,z,front=false,rad=.05){
  const cap=cyl(p,steel,rad*.89,rad,.026,x,y,z,12);
  const slot=box(p,black,rad*1.4,.004,.011,x,y+(front?0:.0135),z+(front?.0135:0));
  if(front){cap.rotation.x=pi/2;slot.rotation.x=pi/2;slot.rotation.y=.6}
  else slot.rotation.y=.39;
 }
 // Diamond-cut binding posts, including recessed sockets and a glow ring for selection.
 const profile=new T.CylinderGeometry(.124,.124,.174,72,1,true);
 const pts=profile.attributes.position;
 for(let j=0;j<pts.count;j++){
  const f=j%2?.925:1;pts.setX(j,pts.getX(j)*f);pts.setZ(j,pts.getZ(j)*f);
 }
 profile.computeVertexNormals();
 function terminal(p,id,name,x,y,z,pos){
  const s=group(p,x,y,z);tag(s,id,name);
  const cap=group(s),col=pos?red:black;
  cyl(cap,black,.155,.16,.04,0,.02,0);
  cyl(cap,brass,.132,.135,.044,0,.059,0);
  cyl(cap,col,.115,.115,.2,0,.177,0);
  mesh(cap,profile,col,0,.175,0);
  cyl(cap,brass,.073,.08,.018,0,.282,0);
  cyl(cap,black,.045,.045,.004,0,.292,0);
  fuse(cap);
  const halo=ring(s,new T.MeshBasicMaterial({color:0xffcf62}),.167,.018,0,.115,0);
  halo.visible=false;
  ports[id]={name,s,halo};
 }
 function platform(x,z,w,d,t=.19){
  const base=group(root,x,0,z),b=group(base);
  if(!K.free)shadow(base,0,0,w*1.43,d*1.43);
  for(const sign of [-1,1])for(const sign2 of [-1,1])cyl(b,rubber,.11,.12,.085,sign*(w/2-.17),.043,sign2*(d/2-.16),16);
  box(b,black,w,.105,d,0,.116,0,.04);
  box(b,enamel,w,t-.02,d,0,.13+(t-.02)/2,0,.055);
  box(b,black,w-.05,.023,d-.05,0,.114+t,0,.008);
  const y=t+.13;
  for(const sign of [-1,1])for(const sign2 of [-1,1])screw(b,sign*(w*.5-.104),y,sign2*(d*.5-.102),false,.041);
  fuse(b);
  return {base,y};
 }
 function paintDial(amp){
  return paper(1024,690,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#c7c1ae');grad.addColorStop(.12,'#f7f3e8');grad.addColorStop(1,'#f6f3ed');
   c.fillStyle=grad;c.fillRect(0,0,w,h);c.textAlign='center';
   for(let i=0;i<8000;i++){const f=Math.sin(i*1963.121);c.fillStyle='rgba(77,74,65,.078)';c.fillRect(w*.5+f*w*.5,h*.5+Math.cos(i*4.47836)*h*.5,1.5,1.5)}
   const ink='#232829',sub='#784137',theta=.896;
   c.save();c.translate(w/2,573);
   for(let i=0;i<=60;i++){
    const major=i%10===0,mid=i%5===0;
    c.save();c.rotate(theta*(i/30-1));
    c.strokeStyle=i>54?'#b23522':ink;c.lineWidth=major?6:mid?4.6:2.35;
    c.beginPath();c.moveTo(0,-450);c.lineTo(0,major?-393:mid?-409:-423);c.stroke();
    if(major){
     c.fillStyle=ink;c.font='bold 44px Arial';c.fillText(String(amp?(i/100).toFixed(1).replace('0.0','0'):i/20),0,-469);
    }
    c.restore();
   }
   c.strokeStyle='#343b3d';c.lineWidth=4;c.beginPath();c.arc(0,0,450,-pi/2-theta,-pi/2+theta);c.stroke();
   c.strokeStyle=sub;c.lineWidth=6;c.beginPath();c.arc(0,0,381,-pi/2+theta*.8,-pi/2+theta);c.stroke();
   c.restore();c.fillStyle=ink;c.font='bold 128px Arial';c.fillText(amp?'A':'V',512,388);
   c.font='bold 29px Arial';c.fillStyle='#57605f';c.fillText('O K   L A B',512,446);
   c.font='bold 30px Arial';c.fillText(amp?'DC   0.6 A':'DC   3 V',155,599);c.fillText('1.5   ⊥',883,599);
   c.lineWidth=4;c.strokeStyle=ink;c.beginPath();c.moveTo(69,466);c.lineTo(208,466);c.stroke();
   for(let i=0;i<4;i++)c.fillRect(70+36*i,481,29,4);
  },.19);
 }
 function gauge(amp,x,z,angle){
  const {base,y}=platform(x,z,2.28,1.72,.24);
  base.rotation.y=angle;
  const id=amp?'A':'V',name=amp?'电流表':'电压表';
  tag(base,id,name+' · 读取示数');
  const body=group(base);
  box(body,lacquer,2.20,.36,1.58,0,y+.15,-.02,.083);
  box(body,enamel,2.05,.7,.72,0,y+.43,-.27,.11);
  const face=group(base,0,1.29,-.105);face.rotation.x=-.405;
  const shell=group(face);
  box(shell,lacquer,2.22,1.73,.69,0,0,-.237,.115);
  box(shell,black,2.15,1.635,.095,0,0,.113,.045);
  box(shell,steel,2.065,1.54,.071,0,0,.159,.034);
  box(shell,black,2.015,1.49,.075,0,0,.185,.034);
  mesh(shell,new T.PlaneGeometry(1.935,1.344),paintDial(amp),0,.013,.225);
  const cover=mat(0xd1ebfc,.16,.13,{transparent:true,opacity:.079,depthWrite:false});
  const shield=box(shell,cover,1.995,1.43,.041,0,0,.313,.019);
  shield.castShadow=false;
  for(const a of [-1,1])for(const b of [-1,1])screw(shell,a*.998,b*.749,.211,true,.036);
  const spindle=group(face,0,-.431,.251);
  box(spindle,red,.019,.913,.013,0,.361,0);
  box(spindle,black,.037,.24,.024,0,.023,0);
  spinX(cyl(shell,black,.09,.096,.045,0,-.431,.253),pi/2);
  screw(shell,0,-.431,.283,true,.052);
  const indicator=group(base,0,y+.343,.557);
  terminal(indicator,id+'-',name+'负极',-.742,0,0,false);
  terminal(indicator,id+'+',name+'正极',.742,0,0,true);
  label(indicator,'−      '+(amp?'0.6 A':'3 V')+'      +',1.04,.155,0,0,.003,'#fbe8cd','#12464d',true);
  fuse(body);fuse(shell);meters.push({spindle,amp});return base;
 }
 const ammeter=gauge(true,-2.75,-1.22,.225);
 const voltmeter=gauge(false,2.58,-1.32,-.119);

 // Hand-shaped A-series glass envelope, vitreous support stem and a wound coil.
 const lamp=platform(-.12,-.28,2.05,1.42,.205);
 tag(lamp.base,'L','小灯泡 · 记录示数');
 const socket=group(lamp.base,0,lamp.y,0);
 const porcelain=lathe(socket,bone,[[0,0],[.49,0],[.50,.045],[.487,.108],[.42,.16],[.345,.188],[.302,.24],[.30,.37],[.339,.4],[.333,.46],[.31,.48],[0,.48]]);
 for(const y of [.29,.36,.45])ring(socket,bone,.321,.018,0,y,0);
 cyl(socket,black,.292,.287,.055,0,.497,0);
 cyl(socket,brass,.295,.29,.344,0,.685,0);
 for(let i=0;i<6;i++)ring(socket,brass,.295,.023,0,.54+i*.053,0);
 ring(socket,steel,.301,.018,0,.865,0);
 terminal(lamp.base,'L-','灯座左接线柱',-.761,lamp.y,.15,false);
 terminal(lamp.base,'L+','灯座右接线柱',.761,lamp.y,.15,true);
 label(lamp.base,K.free?'3 V  /  1.29 W':'3 V   /   7 Ω',.82,.132,0,lamp.y+.003,.575,'#e7dcbe','#1a2221',true);
 const bulbg=group(socket);
 const prof=[[.266,.828],[.29,.98],[.306,1.12],[.39,1.28],[.52,1.47],[.599,1.639],[.632,1.85],[.611,2.01],[.554,2.156],[.456,2.282],[.304,2.38],[.151,2.427],[0,2.445]];
 const smooth=new T.CatmullRomCurve3(prof.map(([r,y])=>V(r,y,0)),false,'centripetal');
 const shellGlass=M.glass.clone();shellGlass.onBeforeCompile=M.glass.onBeforeCompile;shellGlass.opacity=.067;shellGlass.depthWrite=false;shellGlass.transparent=true;
 const globe=lathe(bulbg,shellGlass,smooth.getPoints(54).map(p=>[p.x,p.y]),0,0,0,72);
 globe.castShadow=false;globe.renderOrder=3;
 lathe(bulbg,M.glass,[[.18,.867],[.142,1],[.115,1.23],[.132,1.33],[.071,1.43],[0,1.43]]);
 for(const sign of [-1,1])pipe(bulbg,steel,[[sign*.06,.849,0],[sign*.052,1.31,0],[sign*.15,1.53,0],[sign*.264,1.73,0],[sign*.253,1.87,0]],.013,28,7);
 const filament=mat(0x39261b,.58,.36,{emissive:0xffb44d,emissiveIntensity:0});
 const filamentPath=many(280,i=>{const t=i/279,a=t*tau*23;return [-.253+.506*t,1.87-.072*Math.sin(t*pi)+.023*Math.sin(a),.023*Math.cos(a)]});
 pipe(bulbg,filament,filamentPath,.009,285,7);
 const flare=glow(socket,0xffb446,2.9,0,0,1.82,0);
 const core=glow(socket,0xfff1ad,1.12,0,0,1.82,0);
 flare.raycast=core.raycast=()=>{};
 const light=new T.PointLight(0xffb35b,0,5.4,2);light.position.set(0,1.83,0);socket.add(light);
 fuse(socket);fuse(bulbg);
 // Two opposed cells in a series-connected bakelite holder.
 const power=platform(-2.91,1.32,2.27,1.45);
 tag(power.base,'B','直流电源 · 3 V');
 const tray=group(power.base,0,power.y,0);
 box(tray,rubber,1.72,.118,1.07,0,.06,-.13,.031);
 const jacket=paper(1024,512,(ctx,w,h)=>{
  ctx.fillStyle='#1b2d32';ctx.fillRect(0,0,w,h);ctx.fillStyle='#a8642a';ctx.fillRect(0,0,w,116);
  ctx.fillStyle='#e59f4e';ctx.fillRect(0,104,w,9);ctx.fillStyle='#e6dfce';
  for(let j=0;j<2;j++){
   ctx.save();ctx.translate(256+j*512,314);ctx.rotate(-pi/2);
   ctx.textAlign='center';ctx.font='900 italic 92px Arial';ctx.fillText('1.5 V',0,-12);
   ctx.font='bold 26px Arial';ctx.fillText('A L K A L I N E',0,38);
   ctx.font='bold 76px Arial';ctx.fillText('+',232,21);ctx.fillText('−',-151,21);ctx.restore();
  }
 });
 for(const sign of [-1,1]){
  const z=-.137+sign*.264;
  spinZ(cyl(tray,jacket,.244,.244,1.41,0,.34,z,44),-sign*pi/2);
  spinZ(cyl(tray,copper,.25,.25,.26,sign*.558,.34,z,40),pi/2);
  spinZ(cyl(tray,steel,.231,.231,.044,-sign*.704,.34,z,40),pi/2);
  spinZ(cyl(tray,chrome,.082,.082,.12,sign*.728,.34,z),pi/2);
  box(tray,black,.089,.54,1.073,sign*.825,.284,-.134,.027);
  box(tray,brass,.022,.235,.963,sign*.771,.299,-.134,.01);
  for(let j=0;j<4;j++)spinZ(ring(tray,chrome,.117,.009,-sign*(.724+.015*j),.34,z),pi/2);
 }
 fuse(tray);
 terminal(power.base,'B-','电源负极',-.91,power.y,.425,false);
 terminal(power.base,'B+','电源正极',.91,power.y,.425,true);
 label(power.base,'−    DC   3 V    +',1.21,.21,0,power.y+.003,.529,'#e8e2ce','#142124',true);

 // Lever, brass contact jaws and pivot of the knife switch.
 const sw=platform(K.free?-.015:-.437,K.free?1.69:1.53,1.94,1.09,.148);
 tag(sw.base,'S','开关');
 const ins=group(sw.base,0,sw.y,0);
 box(ins,bone,1.59,.11,.644,0,.055,-.092,.052);
 for(const sign of [-1,1]){
  box(ins,brass,.36,.058,.345,.384*sign,.14,-.079,.018);
  for(const t of [-1,1])box(ins,brass,.19,.285,.057,.385*sign,.283,-.08+t*.103,.021);
  screw(ins,.506*sign,.166,-.085,false,.044);
 }
 spinX(cyl(ins,steel,.063,.063,.375,-.386,.337,-.08),pi/2);
 screw(ins,-.386,.337,.117,true,.062);
 fuse(ins);
 const lever=group(sw.base,-.385,sw.y+.335,-.08);
 box(lever,copper,.972,.101,.137,.431,0,0,.016);
 cyl(lever,brass,.056,.066,.136,.812,.094,0);
 lathe(lever,red,[[0,.134],[.106,.134],[.119,.163],[.10,.234],[.123,.33],[.118,.369],[.08,.392],[0,.393]],.812,0,0);
 ring(lever,black,.116,.007,.812,.336,0);
 fuse(lever);
 terminal(sw.base,'S+','开关左接线柱',-.684,sw.y,.294,true);
 terminal(sw.base,'S-','开关右接线柱',.684,sw.y,.294,false);
 label(sw.base,'SW  ·  01',.644,.14,0,sw.y+.003,.355,'#e0daca','#192b2d',true);
 // A single helical winding over a porcelain tube; the rider slides on a steel bar.
 const resistor=platform(2.663,1.362,3.11,1.34,.15);
 tag(resistor.base,'R','滑动变阻器 · 点击线圈调节');
 const bank=group(resistor.base,0,resistor.y,0);
 const axis=.533,coreZ=-.102;
 spinZ(cyl(bank,bone,.306,.306,2.59,0,axis,coreZ,52),pi/2);
 const loopCount=62;
 const winding=many(loopCount*14+1,j=>{const t=j/(loopCount*14),u=tau*loopCount*t;return [-1.125+2.25*t,axis+.322*Math.cos(u),coreZ+.322*Math.sin(u)]});
 pipe(bank,mat(0xab7860,.85,.327),winding,.0168,loopCount*16,8);
 for(const sign of [-1,1]){
  spinZ(cyl(bank,brass,.343,.343,.088,sign*1.19,axis,coreZ),pi/2);
  spinZ(cyl(bank,black,.362,.362,.083,sign*1.273,axis,coreZ),pi/2);
  box(bank,enamel,.153,1.24,.44,sign*1.364,.628,coreZ,.046);
  box(bank,steel,.229,.065,.66,sign*1.364,.035,coreZ,.019);
  spinZ(cyl(bank,chrome,.106,.106,.277,sign*1.345,axis,coreZ),pi/2);
  screw(bank,sign*1.36,1.11,coreZ+.227,true,.061);
 }
 rod(bank,chrome,[-1.461,1.073,coreZ],[1.461,1.073,coreZ],.062);
 const ruler=paper(1024,88,(ctx,w,h)=>{
  ctx.fillStyle='#1c2a2c';ctx.fillRect(0,0,w,h);ctx.fillStyle='#eee8ca';ctx.textAlign='center';
  for(let i=0;i<=40;i++){
   const x=42+i*(w-84)/40;ctx.fillRect(x,1,i%10?2:4,i%10?i%2?16:25:36);
   if(i%10===0){ctx.font='bold 43px Arial';ctx.fillText(i===40?'20 Ω':String(i/2),x,78)}
  }
 });
 spinX(mesh(bank,new T.PlaneGeometry(2.426,.207),ruler,0,.004,.452),-pi/2);
 fuse(bank);
 const sliderBody=group(resistor.base,1.10,resistor.y+1.073,coreZ);
 box(sliderBody,brass,.258,.23,.235,0,0,0,.028);
 box(sliderBody,steel,.116,.164,.127,0,-.177,0,.012);
 box(sliderBody,red,.231,.084,.246,0,.125,0,.025);
 box(sliderBody,amber,.343,.135,.341,0,.212,0,.039);
 for(let k=-2;k<=2;k++)box(sliderBody,red,.021,.014,.29,k*.051,.281,0,.006);
 screw(sliderBody,0,0,.12,true,.055);fuse(sliderBody);
 terminal(resistor.base,'R-','变阻器 · 左下接线柱',-1.342,resistor.y,.404,false);
 terminal(resistor.base,'R+','变阻器 · 右上接线柱',1.362,resistor.y+1.254,coreZ,true);
 // Hand-routed insulated leads. Each end rises off its terminal before sagging.
 const paths=[
  ['B+','S+',0xde422d,[[-1.84,.74,2.098],[-1.62,.34,2.157],[-1.433,.25,2.186],[-1.238,.615,2.097]]],
  ['S-','R-',0xd99627,[[.442,.684,2.12],[.59,.353,2.242],[.962,.266,2.235],[1.247,.598,2.095]]],
  ['R+','L+',0xd59820,[[4.027,2.04,1.11],[3.803,1.70,.65],[3.554,.521,.51],[1.89,.219,.542],[1.197,.35,.337],[.827,.734,.084]]],
  ['L-','A+',0x26968e,[[-1.134,.809,.08],[-1.47,.537,.091],[-1.754,.924,-.197],[-1.857,1.175,-.525]]],
  ['A-','B-',0x274967,[[-3.671,1.291,-.35],[-4.164,.725,.021],[-4.269,.252,.614],[-4.273,.17,1.494],[-4.036,.592,1.877]]],
  ['V-','L-',0x2b6285,[[1.628,1.29,-.967],[1.31,.543,-1.139],[.59,.226,-1.315],[-.491,.115,-1.34],[-1.175,.384,-.816],[-1.041,.834,-.348]]],
  ['V+','L+',0xd53a28,[[3.27,1.341,-.566],[2.858,.868,-.264],[2.254,.325,-.105],[1.411,.193,-.345],[.911,.79,-.401]]]
 ];
 const positionFor=id=>root.worldToLocal(ports[id].s.localToWorld(V(0,.287,0))).toArray();
 if(K.free)return freeBench();
 paths.forEach(([a,b,color,points],index)=>{
  const lead=group(root),m=mat(color,.066,.388);
  const pt=positionFor(a),end=positionFor(b);
  for(const [x,y,z] of [pt,end]){
   cyl(lead,brass,.045,.042,.072,x,y+.015,z,16);
   cyl(lead,m,.061,.076,.088,x,y+.072,z,18);
  }
  const route=[pt,[pt[0],pt[1]+.104,pt[2]],...points,[end[0],end[1]+.104,end[2]],end];
  pipe(lead,m,route,.034,65,9);fuse(lead);tag(lead,'wire'+index,'导线 · 点击拆除');lead.visible=false;
  for(const child of lead.children){
   const hit=child.raycast;
   child.raycast=function(ray,hits){if(lead.visible&&!closed)hit.call(this,ray,hits)};
  }
  cords.push(lead);
 });
 const steps=['连接电路','闭合开关','记录第一组读数','移动滑片','记录第二组读数','再次调节阻值','记录第三组读数','断开开关'];
 const fmt=(v,n=2)=>v.toFixed(n);
 let selected=null,closed=false,done=false,slide=1,records=[],heat=0,shaft=1;
 function measure(){
  const R=20*slide,I=closed?3/(7+R):0,U=7*I;
  return {R,U,I,P:U*I};
 }
 function currentStep(){
  if(done||records.length===3)return 7;
  if(cords.some(c=>!c.visible))return 0;
  if(!closed)return 1;
  if(records.length===0)return 2;
  return records.some(r=>Math.abs(r.R-20*slide)<.099)?2*records.length+1:2*records.length+2;
 }
 function nextCable(){
  let k=selected?paths.findIndex(([a,b],i)=>!cords[i].visible&&(a===selected||b===selected)):-1;
  if(k<0)k=cords.findIndex(c=>!c.visible);
  if(k<0)return [];
  const [a,b]=paths[k];return selected===b?[b,a]:[a,b];
 }
 function view(){
  const {I,R,U,P}=measure(),i=currentStep(),n=cords.filter(c=>c.visible).length;
  const [a,b]=nextCable();
  const hints=[
   a?(selected?'再点击'+ports[b].name+'，完成这段接线。':'依次点击'+ports[a].name+'和'+ports[b].name+'，也可一键接线。'):'',
   slide===1?'滑片已在最大阻值处。按下红色手柄，观察两只电表。':'接通电源前，先将变阻器调到最大值 20 Ω。',
   '点击灯泡或任一电表，记录电压、电流和功率。',
   '点击线圈上的其他位置，或移动滑块改变阻值。',
   '比较灯丝亮度，点击灯泡或电表记录第二组数据。',
   '移动滑片，选取第三个不同的阻值。',
   '点击灯泡或电表，再次记录电压、电流和功率。',
   done?'实验完成。灯泡的实际功率越大，发光越亮。':'点击开关断开电路，比较三次测量的功率与亮度。'
  ];
  const f=[selected?b:a,slide===1?'S':'R','L','R','L','R','L','S'];
  return {i,hint:hints[i],done,focus:done?null:f[i],
   stats:i===0?[['导线',n+' / 7'],['电源','3 V'],['灯丝','7 Ω']]:
    done?records.map((r,j)=>['第 '+(j+1)+' 组',fmt(r.P,3)+' W']):
     [['电压',fmt(U)+' V'],['电流',fmt(I,3)+' A'],['功率',fmt(P,3)+' W']],
   slider:i>=1&&i<7?{name:'滑动变阻器',value:slide,text:fmt(R,1)+' Ω'}:null};
 }
 function select(id){
  if(selected!=null)ports[selected].halo.visible=false;
  selected=id;
  if(id!=null)ports[id].halo.visible=true;
 }
 function wire(id){
  if(closed)return toast('请先断开开关再改变接线。');
  if(selected===id){select(null);return}
  if(!selected){
   if(paths.some(([a,b],i)=>(a===id||b===id)&&!cords[i].visible))select(id);
   else toast('此接线柱已接好。点击导线可以拆除。');
   return;
  }
  const idx=paths.findIndex(([a,b])=>(a===selected&&b===id)||(b===selected&&a===id));
  if(idx<0){
   const [,dest]=nextCable();toast('这两个接线柱不匹配，请连接'+(dest?ports[dest].name:'提示位置')+'。');return;
  }
  if(cords[idx].visible){toast('这段导线已接好。');select(null);return}
  cords[idx].visible=true;select(null);
  if(cords.every(c=>c.visible))note('电流表与灯泡串联，电压表并联在灯泡两端。');
 }
 function setup(){
  if(done)return;
  select(null);
  if(cords.every(c=>c.visible))return toast('七段导线已全部接好。');
  cords.forEach(o=>o.visible=true);closed=false;slide=1;
  note('已接好电路。电源 3 V，灯丝按恒定电阻 7 Ω 建模。');
 }
 function toggle(){
  if(!closed){
   if(cords.some(o=>!o.visible))return toast('请先接好全部七段导线。');
   if(slide<1){slide=1;toast('已将变阻器调至 20 Ω，请再次闭合开关。');return}
   closed=true;select(null);
  }else{
   closed=false;
   if(records.length===3){
    done=true;
    note('断开开关。在本模型中，变阻器的阻值越小，灯泡两端的电压越高，灯泡越亮。');
   }
  }
 }
 function record(){
  if(!closed)return toast('闭合开关后才能记录读数。');
  if(records.length===3)return toast('数据已齐，请断开开关。');
  const r=measure();
  if(records.some(rec=>Math.abs(rec.R-r.R)<.099))return toast('请移动滑片，选取不同的阻值。');
  records.push(r);
  note('第 '+records.length+' 组　R = '+fmt(r.R,1)+' Ω，U = '+fmt(r.U)+' V，I = '+fmt(r.I,3)+' A，P = '+fmt(r.P,3)+' W。');
 }
 function slider(v){
  if(done||currentStep()===0||records.length===3)return;
  slide=Math.round(clamp(v)*200)/200;
 }
 function next(){
  if(done)return;
  switch(currentStep()){
   case 0:setup();break;
   case 1:case 7:toggle();break;
   case 2:case 4:case 6:record();break;
   case 3:case 5:{
    const choices=records.length===1?[.36,.18,.66]:[.025,.16,.75];
    slider(choices.find(v=>records.every(r=>Math.abs(r.R-v*20)>=.099)));break;
   }
  }
 }
 function pick(id,worldPoint){
  if(done)return;
  if(ports[id])return wire(id);
  if(id?.startsWith('wire')){
   if(closed)return toast('请先断开开关再拆线。');
   cords[Number(id.slice(4))].visible=false;select(null);return;
  }
  if(id==='S')return toggle();
  if(currentStep()===0)return toast(view().hint);
  if(id==='R'){
   const p=worldPoint&&resistor.base.worldToLocal(worldPoint.clone());
   if(p&&Math.abs(p.x)<=1.40)slider((p.x+1.1)/2.2);
   else if([3,5].includes(currentStep()))next();
   return;
  }
  if(id==='A'||id==='V'||id==='L')record();
  else if(id==='B')toast('两节 1.5 V 电池串联，电源电压为 3 V。');
 }
 function tick(dt,t){
  const {I,U,P}=measure();
  const ease=1-Math.exp(-dt*15);
  lever.rotation.z+=((closed?0:.831)-lever.rotation.z)*ease;
  shaft+=(slide-shaft)*ease;
  sliderBody.position.x=shaft*2.2-1.1;
  for(const {spindle,amp} of meters){
   const angle=.896*(1-2*(amp?I/.6:U/3));
   spindle.rotation.z+=(angle-spindle.rotation.z)*ease;
  }
  heat+=(Math.pow(P/(9/7),.48)-heat)*(1-Math.exp(-dt*(closed?8:13)));
  filament.emissiveIntensity=heat*18;
  flare.material.opacity=heat*.68;core.material.opacity=Math.min(.98,heat*1.55);
  light.intensity=heat*4.2;
  if(selected)ports[selected].halo.scale.setScalar(1.085+.078*Math.sin(t*5));
 }
 function reset(){
  select(null);closed=done=false;records=[];slide=shaft=1;heat=0;
  cords.forEach(c=>c.visible=false);tick(3,0);
 }
 reset();
 return {steps,view,next,pick,slider,reset,setup,tick};

 // Free bench. It shares the apparatus meshes, but no guided-mode state.
 function freeBench(){
  const parts=[
   ['A','电流表',ammeter,2.28,1.72,2.16],['V','电压表',voltmeter,2.28,1.72,2.16],
   ['L','小灯泡',lamp.base,2.05,1.42,2.78],['S','开关',sw.base,1.94,1.09,1.59],
   ['R','滑动变阻器',resistor.base,3.11,1.34,1.84],['B','电池组',power.base,2.27,1.45,.92]
  ].map(([id,name,obj,w,d,height])=>({id,name,obj,size:[w,d],height}));
  parts.forEach(p=>tag(p.obj,p.id,p.name));
  tag(lever,'lever','拨动开关');
  tag(sliderBody,'rider','滑片');
  terminal(resistor.base,'Ru','变阻器 · 左上接线柱',-1.362,resistor.y+1.254,coreZ,true);
  terminal(resistor.base,'Rd','变阻器 · 右下接线柱',1.342,resistor.y,.404,false);
  const pilotMat=mat(0x0d2821,.02,.22,{emissive:0x48ffd2,emissiveIntensity:.55});
  tag(cyl(power.base,pilotMat,.054,.062,.03,.711,power.y+.022,.49,24),'supply','接通或断开电源');
  const cableColors=[0xd22b1e,0xe1a422,0x278c82,0x29599e,0x322d2e,0xda7324,0x8d56ae];
  let leads=[],editing=null,from=null,turn=null,seq=0,readCount=0;
  let closed=false,sourceOn=true,slide=1,shaft=1,x=0,heat=0,t=0,reading,alarm='',alarmAt=0;
  const ids=Object.keys(ports),node=Object.fromEntries(ids.map((k,i)=>[k,i]));
  const NB=ids.length,ref=node['B-'],Rbat=.24,Ra=.11,Rv=10000,Rwire=.012;
  const Pnom=9/7,letter=(v,n=2)=>Math.abs(v)<.5*10**(-n)?(0).toFixed(n):v.toFixed(n);
  const rd=letter;
  const clamped=val=>Math.max(-.035,Math.min(1.044,val));
  // Norton equivalent for the cells, finite-resistance leads, explicit meter loads.
  // Ground B− and use a tiny shunt to regularize otherwise floating components.
  const G=many(NB,()=>new Float64Array(NB+1)),E=new Float64Array(NB);
  function network(){
   for(let i=0;i<NB;i++){G[i].fill(0);G[i][i]=1e-10}
   function branch(a,b,r){
    const i=node[a],j=node[b],g=1/r;
    G[i][i]+=g;G[j][j]+=g;G[i][j]-=g;G[j][i]-=g;
   }
   if(sourceOn){branch('B+','B-',Rbat);G[node['B+']][NB]+=3/Rbat}
   for(const c of leads)branch(c.a,c.b,Rwire);
   if(closed)branch('S+','S-',.015);
   const RL=.74+6.26*x;
   branch('A+','A-',Ra);branch('V+','V-',Rv);branch('L+','L-',RL);
   branch('R+','Ru',.008);
   branch('R-','R+',20*slide+.014);branch('Rd','R+',20*(1-slide)+.014);
   G[ref].fill(0);G[ref][ref]=1;
   // Positive conductance matrix after grounding. Eliminate then back-substitute.
   for(let i=0;i<NB;i++){
    for(let j=i+1;j<NB;j++){
     if(G[j][i]===0)continue;
     const ratio=G[j][i]/G[i][i];
     for(let k=i;k<=NB;k++)G[j][k]-=G[i][k]*ratio;
    }
   }
   for(let i=NB-1;i>=0;i--){
    let rhs=G[i][NB];
    for(let j=i+1;j<NB;j++)rhs-=G[i][j]*E[j];
    E[i]=rhs/G[i][i];
   }
   const dv=(a,b)=>E[node[a]]-E[node[b]];
   const I=dv('A+','A-')/Ra,U=dv('V+','V-'),UL=dv('L+','L-'),Ub=dv('B+','B-');
   const Ib=sourceOn?(3-Ub)/Rbat:0,P=UL*UL/RL;
   const r1=dv('R-','R+')/(20*slide+.014),r2=dv('Rd','R+')/(20*(1-slide)+.014);
   return {I,U,UL,RL,IL:UL/RL,P,Ub,Ib,IR:Math.max(Math.abs(r1),Math.abs(r2)),dv};
  }
  function warnings(r){
   if(!sourceOn)return '';
   if(Math.abs(r.I)>.601)return '电流表超过 0.6 A 量程，请断电检查接法。';
   if(r.Ib>3.2&&r.P<.02)return '电源短路，请断开电源并检查接线。';
   if(r.IR>1.001||r.Ib>1.5&&r.P<.03)return '回路电流过大，请断电检查接线和变阻器。';
   if(r.U<-.001||r.I<-.0001)return (r.U<-.001?'电压表':'电流表')+'反偏，正负接线柱的电位与标记相反。';
   return '';
  }
  function refresh(){
   reading=network();
   const s=warnings(reading);
   if(!s)alarm='';
   if(s!==alarm){alarm=s;alarmAt=t}
   pilotMat.emissive.setHex(s?0xff4120:0x46ffbe);pilotMat.emissiveIntensity=sourceOn?(s?1.4:.64):0;
  }

  function glowPort(id){
   if(from)ports[from].halo.visible=false;
   from=id;
   if(id)ports[id].halo.visible=true;
  }
  function highlight(c){
   if(editing){editing.m.emissive.setHex(0x000000);editing.m.emissiveIntensity=0}
   editing=c;turn=null;glowPort(null);
   if(c){c.m.emissive.setHex(0xffc66d);c.m.emissiveIntensity=.39}
  }
  function remove(c){
   if(c===editing)highlight(null);
   c.g.removeFromParent();c.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
   c.m.dispose();leads.splice(leads.indexOf(c),1);
  }
  function clearWires(){
   highlight(null);while(leads.length)remove(leads[leads.length-1]);
  }
  function attach(a,b,hue=cableColors[seq%cableColors.length]){
   const g=group(root),id='wire-'+(++seq),m=mat(hue,.08,.33);
   const c={a,b,id,g,m,hue,slack:.54,plugs:[]};
   tag(g,id,'导线 · 点击编辑');
   for(const post of [a,b]){
    const plug=group(g);
    cyl(plug,brass,.041,.045,.083,0,.013,0,16);
    cyl(plug,m,.063,.079,.101,0,.088,0,20);
    tag(plug,post,ports[post].name);c.plugs.push(plug);
   }
   leads.push(c);shape(c);return c;
  }
  // Leads arch out of the posts, then sag under gravity. Push the interior
  // polyline clear of the tabletop and each instrument's local collision proxy.
  function shape(c){
   const a=V(...positionFor(c.a)),b=V(...positionFor(c.b));
   const ends=[a,b],stems=[];
   for(let j=0;j<2;j++){
    const p=c.plugs[j],post=j?c.b:c.a;
    p.position.copy(ends[j]);p.quaternion.copy(ports[post].s.getWorldQuaternion(new T.Quaternion())).premultiply(root.getWorldQuaternion(new T.Quaternion()).invert());
    const dir=V(0,1,0).applyQuaternion(p.quaternion);
    stems.push(p.position.clone().addScaledVector(dir,.177));
   }
   const l=stems[0].distanceTo(stems[1]),span=Math.min(.96,l*.42);
   const side=stems[1].clone().sub(stems[0]);side.set(-side.z,0,side.x).normalize();
   const midpoints=many(25,i=>{
    const u=i/24,arch=4*u*(1-u),pt=stems[0].clone().lerp(stems[1],u);
    pt.y+=Math.sin(Math.PI*Math.sqrt(arch))*.095-span*arch*c.slack*1.45;
    pt.addScaledVector(side,Math.sin(pi*u)*span*(.10+.50*c.slack)*(Number(c.id.slice(5))%2===0?-1:1));
    pt.y=Math.max(.057,pt.y);return pt;
   });
   const boxes=parts.map(p=>{
    const object=p.obj;object.updateMatrix();
    return {m:object.matrix,inv:object.matrix.clone().invert(),id:p.id,width:p.size[0]/2,depth:p.size[1]/2};
   });
   for(let pass=0;pass<3;pass++){
    for(let j=1;j<24;j++){
     const point=midpoints[j];
     if(pass)point.lerp(midpoints[j-1].clone().lerp(midpoints[j+1],.5),.45);
     for(const part of boxes){
      const local=point.clone().applyMatrix4(part.inv);
      if(local.y<-.052||Math.abs(local.x)>part.width+.12||Math.abs(local.z)>part.depth+.12)continue;
      const {id}=part,xx=Math.abs(local.x),zz=local.z;
      let roof=id==='S'?.44:id==='B'?.70:id==='L'?.388:id==='R'?.35:.79;
      if(id==='A'||id==='V'){if(zz<.50&&local.y>roof&&zz>.28)local.z=.53;else if(zz<.29)roof=2.20}
      if(id==='L'&&Math.hypot(local.x,zz)<.69){
       const h=Math.hypot(local.x,zz)||.01;
       if(h>.2&&local.y<2.82){local.x*=.709/h;local.z*=.709/h}else roof=2.84;
      }
      if(id==='R'&&zz<.36&&zz>-.55)roof=1.74;
      if(id==='S'&&xx<.6&&zz<.19)roof=closed?.98:1.63;
      if(local.y<roof+.055){
       const dx=part.width+.088-Math.abs(local.x),dz=part.depth+.088-Math.abs(local.z);
       if(roof+.055-local.y<Math.min(dx,dz)+.059)local.y=roof+.055;
       else if(dx<dz)local.x=Math.sign(local.x||1)*(part.width+.089);
       else local.z=Math.sign(local.z||1)*(part.depth+.089);
      }
      point.copy(local.applyMatrix4(part.m));point.y=Math.max(.056,point.y);
     }
    }
   }
   // Smooth local bends over supports while keeping both contacts fixed.
   for(let pass=0;pass<3;pass++){
    const prev=midpoints.slice();
    for(let i=1;i<24;i++)midpoints[i]=prev[i].clone().multiplyScalar(.5).addScaledVector(prev[i-1],.25).addScaledVector(prev[i+1],.25);
   }
   const bulb=boxes.find(o=>o.id==='L');
   for(let j=1;j<24;j++){
    const point=midpoints[j],q=point.clone().applyMatrix4(bulb.inv);
    const radial=Math.hypot(q.x,q.z);
    if(radial<.727&&q.y>-.05&&q.y<2.84){
     const theta=Math.atan2(q.z,q.x);
     point.copy(q.set(.729*Math.cos(theta),q.y,.729*Math.sin(theta)).applyMatrix4(bulb.m));
    }
   }
   // Last pass after smoothing. Resolve the remaining line segments against
   // the solid bases and top decks, propagating the bend to their neighbours.
   const loc=V(0,0,0),test=V(0,0,0);
   function heightAt(point){
    let h=.061;
    for(const part of boxes){
     loc.copy(point).applyMatrix4(part.inv);
     const X=Math.abs(loc.x),Z=loc.z;
     if(X>part.width+.094||Math.abs(Z)>part.depth+.094||loc.y<-.058)continue;
     let roof;
     if(part.id==='S'){
      roof=.42;
      if(X<.572&&Z>-.35&&Z<.171)roof=closed?1.06:1.59;
      else if(X<.81&&Z>-.46&&Z<.275)roof=.45;
     }else if(part.id==='B'){
      roof=Z<.424&&X<.944?.922:.35;
     }else if(part.id==='L'){
      const d=Math.hypot(X,Z);
      roof=d<.638?2.808:d<.677?.573:.363;
     }else if(part.id==='R'){
      roof=Z<.299&&Z>-.575?1.732:.31;
     }else roof=Z<.284?2.192:.756;
     // Apparatus can be lifted entirely clear of the cable.
     if(roof+.062>loc.y)h=Math.max(h,part.m.elements[13]+roof+.062);
    }
    return h;
   }
   for(let j=1;j<24;j++)midpoints[j].y=Math.max(midpoints[j].y,heightAt(midpoints[j]));
   for(let j=0;j<24;j++){
    const u=midpoints[j],v=midpoints[j+1],dist=u.distanceTo(v);
    const ns=Math.min(8,Math.max(2,Math.ceil(dist/.075)));
    for(let k=1;k<ns;k++){
     test.lerpVectors(u,v,k/ns);
     const h=heightAt(test);
     if(test.y<h){
      if(j>0)u.y=Math.max(u.y,h);
      if(j<23)v.y=Math.max(v.y,h);
     }
    }
   }
   for(let n=0;n<8;n++){
    for(let j=1;j<24;j++){
     const pt=midpoints[j],low=midpoints[j-1],high=midpoints[j+1];
     const nextY=(low.y+high.y)*.5;
     if(nextY>pt.y)pt.y+=.75*(nextY-pt.y);
    }
   }
   const spline=new T.CatmullRomCurve3([a,...midpoints,b]);
   const tube=new T.TubeGeometry(spline,Math.max(62,Math.ceil(l*13)),.034,8,false);
   if(!c.mesh){
    c.mesh=mesh(c.g,tube,c.m);tag(c.mesh,c.id,'导线 · 点击编辑');
    const hit=c.mesh.raycast;
    c.mesh.raycast=function(ray,hits){
     const out=[];hit.call(this,ray,out);
     for(const h of out){
      const p=root.worldToLocal(h.point.clone());
      if(c.plugs.every(o=>o.position.distanceToSquared(p)>.064))hits.push(h);
     }
    };
   }
   else{c.mesh.geometry.dispose();c.mesh.geometry=tube}
  }
  function moved(){for(const c of leads)shape(c)}
  function beginOrWire(post){
   if(turn&&editing){
    const other=turn==='a'?editing.b:editing.a;
    if(post===other){toast('请选择另一接线柱。');return}
    editing[turn]=post;const idx=turn==='a'?0:1;
    tag(editing.plugs[idx],post,ports[post].name);
    shape(editing);highlight(null);refresh();return;
   }
   if(editing)highlight(null);
   if(from===post){glowPort(null);return}
   if(!from){glowPort(post);return}
   const dup=leads.find(c=>c.a===from&&c.b===post||c.a===post&&c.b===from);
   if(dup){glowPort(null);highlight(dup);toast('已选中连接这两点的导线，可换端或拆下。');return}
   attach(from,post);glowPort(null);refresh();
  }
  function setup(){
   clearWires();closed=false;slide=1;sourceOn=true;
   for(const [a,b,hue] of paths)attach(a,b,hue);
   refresh();toast('已接好参考电路，点击红色手柄闭合开关。');
  }
  function save(){
   const r=reading;
   note('第 '+(++readCount)+' 次观察　'+(sourceOn?'电源接入':'电源断开')+'，开关'+(closed?'闭合':'断开')+'，滑片左侧 '+rd(slide*20,1)+' Ω。电压表 '+rd(r.U,3)+' V，电流表 '+rd(r.I,3)+' A。灯泡两端 '+rd(Math.abs(r.UL),3)+' V，电流 '+rd(Math.abs(r.IL),3)+' A，功率 '+rd(r.P,3)+' W，灯丝 '+rd(r.RL)+' Ω。'+alarm);
   toast('已记录第 '+readCount+' 次观察。');
  }
  function action(key,id){
   if(key==='record'){save();return}
   if(key==='setup'){setup();return}
   if(key==='clear'){clearWires();refresh();return}
   if(key==='cancel'){highlight(null);return}
   if(key==='switch'){closed=!closed;highlight(null);moved();refresh();return}
   if(key==='supply'){sourceOn=!sourceOn;highlight(null);refresh();return}
   if(key==='min'||key==='max'){slide=key==='min'?0:1;refresh();return}
   if(key==='unplug'){
    for(const c of leads.slice())if(c.a[0]===id||c.b[0]===id)remove(c);
    highlight(null);refresh();return;
   }
   if(key==='last'&&leads.length){remove(leads[leads.length-1]);refresh();return}
   if(!editing)return;
   if(key==='cut'){remove(editing);refresh();return}
   if(key==='color'){
    editing.hue=cableColors[(cableColors.indexOf(editing.hue)+1)%cableColors.length];
    editing.m.color.setHex(editing.hue);return;
   }
   if(key==='swap'){
    turn='b';glowPort(editing.b);return;
   }
   if(key==='other'){
    turn=turn==='a'?'b':'a';glowPort(editing[turn]);return;
   }
  }
  function pick(id,point,part){
   if(ports[id])return beginOrWire(id);
   const c=leads.find(o=>o.id===id);
   if(c){highlight(c===editing?null:c);return}
   highlight(null);
   if(id==='lever'||id==='S')return action('switch');
   if(id==='supply')return action('supply');
   if((id==='rider'||id==='R')&&point){
    const p=resistor.base.worldToLocal(point.clone());
    if(Math.abs(p.x)<1.27)slider((p.x+1.1)/2.2,'R');
   }
  }
  function slider(v,id){
   if(editing){editing.slack=clamp(v);shape(editing);return}
   slide=Math.round(clamp(v)*200)/200;refresh();
  }
  function view(id){
   const r=reading,n=leads.length;
   const swBtn=['switch',closed?'断开开关':'闭合开关'],rec=['record','记录读数'],bat=['supply',sourceOn?'断开电源':'接入电源'];
   const unplug=['unplug','拔下导线'];
   const setupBtn=['setup','参考接线'];
   let actions=[n?swBtn:setupBtn,n?bat:swBtn,rec,n?['clear','全部拆线']:bat];
   let slider=null;
   let hint=n?'拖动器材可移动整件装置，点击导线可换端或拆线。':'拖动器材调整位置。拖动接线柱拉线，或点击两端接线。';
   let stats=[['电流表',rd(r.I,3)+' A'],['电压表',rd(r.U,2)+' V'],['灯泡功率',rd(r.P,3)+' W'],['导线',String(n)+' 根']];
   if(id){
    const has=leads.some(c=>c.a[0]===id||c.b[0]===id);
    actions=[swBtn,rec,bat,has?unplug:setupBtn];
    if(id==='B'){
     stats=[['电动势',sourceOn?'3.00 V':'断开'],['端电压',rd(r.Ub)+' V'],['电流',rd(r.Ib,3)+' A'],['内阻','0.24 Ω']];
     hint='两节 1.5 V 电池串联，点击指示灯可接通或断开电源。';
    }
    if(id==='R'){
     slider={name:'滑片位置',value:slide,text:rd(slide*100,1)+'%'};
     actions=[['min','移至左端'],['max','移至右端'],rec,has?unplug:setupBtn];
     stats=[['左段',rd(20*slide,1)+' Ω'],['右段',rd(20*(1-slide),1)+' Ω'],['电流表',rd(r.I,3)+' A'],['灯泡功率',rd(r.P,3)+' W']];
     hint='点击线圈或拖动滑块。上方两柱接滑片，下方两柱分别接电阻丝两端。';
    }
    if(id==='A')hint='电流表内阻 0.11 Ω，量程 0～0.6 A。正电流从红色接线柱流入。';
    if(id==='V')hint='电压表内阻 10 kΩ，量程 0～3 V。读数为红、黑接线柱的电位差。';
    if(id==='L'){
     stats=[['灯泡电压',rd(Math.abs(r.UL),3)+' V'],['灯泡电流',rd(Math.abs(r.IL),3)+' A'],['灯丝电阻',rd(r.RL)+' Ω'],['实际功率',rd(r.P,3)+' W']];
     hint='额定电压 3 V，额定功率约 1.29 W。灯丝升温时电阻也会上升。';
    }
    if(id==='S')hint=closed?'开关已闭合，点击红色手柄可断开。':'开关已断开，点击红色手柄可闭合。';
   }
   if(!sourceOn)hint='电源已断开，可以重新接线。点击电池组的指示灯恢复供电。';
   if(alarm)hint=alarm;
   if(editing){
    const c=editing;
    hint=turn?'点击另一个接线柱，把亮环标记的这一端接到那里。':ports[c.a].name+' → '+ports[c.b].name+'。可改变弧度、颜色或接线位置。';
    actions=turn?[['other','切换端点'],['cancel','取消']]:[['swap','换端'],['color','换色'],['cut','拆线'],['cancel','完成']];
    slider=turn?null:{name:'导线松弛度',value:c.slack,text:rd(c.slack*100,0)+'%'};
    stats=[['导线电流',rd(Math.abs(r.dv(c.a,c.b)/Rwire),3)+' A'],['压降',rd(Math.abs(r.dv(c.a,c.b))*1000,2)+' mV'],['电阻','12 mΩ']];
   }else if(from){
    hint='已选'+ports[from].name+'，点击另一个接线柱完成连接。';
    actions=[['cancel','取消接线'],bat,rec];slider=null;
   }
   return {hint,stats,actions,slider,done:false};
  }
  function tick(dt,now){
   t=Number.isFinite(now)?now:t+dt;
   // Lumped filament thermal model. Temperature-dependent resistance, conductive
   // cooling and fourth-power radiation, normalized at the rated operating point.
   for(let d=Math.min(.12,dt);d>1e-8;d-=.008){
    const h=Math.min(.008,d);
    const temp=.11+.89*x,loss=.12*x+.88*(temp**4-.11**4)/(1-.11**4);
    const delta=(reading.P/Pnom-loss)*h/.158;
    if(Math.abs(delta)<1e-8)break;
    x=clamp(x+delta);refresh();
   }
   const f=1-Math.exp(-dt*15);
   lever.rotation.z+=((closed?0:.831)-lever.rotation.z)*f;
   shaft+=(slide-shaft)*f;sliderBody.position.x=shaft*2.2-1.1;
   for(const {spindle,amp} of meters){
    const angle=.896*(1-2*clamped(amp?reading.I/.6:reading.U/3));
    spindle.rotation.z+=(angle-spindle.rotation.z)*f;
   }
   heat=Math.pow(x,2.8);
   filament.emissive.setRGB(1,.16+.41*x,.014+.13*x*x);
   filament.emissiveIntensity=heat*18;flare.material.opacity=heat*.65;
   core.material.opacity=Math.min(.98,heat*1.46);light.intensity=heat*4.2;
   if(from)ports[from].halo.scale.setScalar(1.07+.081*Math.sin(t*5));
   if(alarm&&t-alarmAt>.31){toast(alarm);alarmAt=Infinity}
  }
  function reset(){
   clearWires();t=readCount=seq=x=heat=0;slide=shaft=1;closed=false;sourceOn=true;
   refresh();tick(2,0);
  }
  reset();
  const help='<h3>接线与操作</h3><p>从一个接线柱拖到另一个接线柱，或依次点击两端即可接线。点击导线可更换端点、调整弧度或拆下。两次选择同一对接线柱也能选中原有导线。移动或转动器材时，导线跟随两端。点击电池盒上的指示灯可切断或恢复电源。</p><p>选择“参考接线”会替换已有接线，组成电源、开关、变阻器、电流表和小灯泡串联，电压表并联在灯泡两端的电路。点击开关手柄或操作面板按钮切换状态。直接拖动红色滑片、点击线圈或拖动面板滑块都能改变阻值。</p><h3>读数及模型</h3><p>每条导线电阻 0.012 Ω，电池组电动势 3 V、内阻 0.24 Ω。电流表内阻 0.11 Ω，电压表内阻 10 kΩ。按实际接线求解各节点电位。灯泡功率按灯泡本身的电压和电流相乘，接线不同，结果可能与电表示数乘积不同。</p><p>灯丝采用简化热平衡模型，冷态电阻 0.74 Ω，额定工作时约 7 Ω。数值用于观察趋势。模型提示短路和过载，不模拟器材永久损坏。请勿在真实电路中尝试短接电源。</p>';
  return {parts,view,pick,action,tick,slider,moved,help,reset,setup};
 }
};
})();
