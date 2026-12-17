;(function(){
'use strict'
window.experiments.bio=function(K){
 const {T,root,group,mesh,box,cyl,ball,rod,pipe,ring,lathe,mat,M,tag,glow,toast,note}=K
 const shadow=K.free?()=>null:K.shadow
 const {steel,chrome,brass,rubber,graphite,ceramic,glass}=M
 const pi=Math.PI, tau=2*pi, clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>(v=clamp(v),v*v*(3-2*v)), lerp=(a,b,f)=>a+(b-a)*f
 const c=(hex)=>new T.Color(hex)
 const mint=mat(0x078382,.28,.28), red=mat(0xa6221a,.07,.29), dark=mat(0x172630,.67,.33), alabaster=mat(0xf2eee0,.12,.28)
 const opal=mat(0xc4f0fa,.12,.17,{transparent:true,opacity:.38,depthWrite:false})
 const shade=mat(0xd3edfa,.16,.16,{transparent:true,opacity:.16,depthWrite:false})
 const aqua=mat(0x5dc4ed,.02,.13,{transparent:true,opacity:.22,depthWrite:false})
 const blue=0x176ee3, rust=0xb23814
 const vessels=[], tubes=[], drops=[]
 const BX=1.50, BZ=-.64, RX=-.13, RZ=1.02
 function add(o,id,name){tag(o,id,name);return o}
 function tex(w,h,fn){
   const can=document.createElement('canvas');can.width=w;can.height=h
   const a=can.getContext('2d');fn(a,w,h)
   const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
 }
 function ink(map,alpha=false){
   return mat(0xffffff,.02,.52,{map,transparent:alpha,depthWrite:!alpha,alphaTest:alpha?.1:0,side:T.FrontSide})
 }
 function txt(a,s,x,y,size,color,heavy=600){
   a.font=heavy+' '+size+'px "Microsoft YaHei","Segoe UI",Arial,sans-serif'
   a.textAlign='center';a.textBaseline='middle';a.fillStyle=color;a.fillText(s,x,y)
 }
 function wrap(p,m,r,y,h,span,angle=.18,order=0){
   const o=mesh(p,new T.CylinderGeometry(r,r,h,48,1,true,angle-span*.5,span),m,0,y,0)
   o.castShadow=false;o.renderOrder=order;return o
 }
 // Rounded ribs and ridges are instanced instead of separate draw calls.
 function flutes(p,m,r,y,h,n,w=.014){
   const inst=new T.InstancedMesh(new T.CylinderGeometry(w,w,h,6),m,n)
   const tmp=new T.Matrix4()
   for(let j=0;j<n;j++)inst.setMatrixAt(j,tmp.makeTranslation(Math.sin(j*tau/n)*r,y,Math.cos(j*tau/n)*r))
   p.add(inst);return inst
 }
 function paper(title,sub,col,code){
   return ink(tex(512,256,(a,w,h)=>{
     a.fillStyle='#fbfaf3';a.fillRect(0,0,w,h)
     a.fillStyle=col;a.fillRect(0,0,w,45);a.fillRect(0,h-12,w,12)
     txt(a,'OK LAB    /    '+code,256,24,27,'#ffffff',700)
     txt(a,title,256,121,99,'#192c31',700)
     a.fillStyle='#95a5a6';a.fillRect(40,179,432,2)
     txt(a,sub,256,214,30,'#314348',600)
   }))
 }
 const marks=ink(tex(512,1024,(a,w,h)=>{
   a.fillStyle='#eefbff';a.shadowColor='#173f4788';a.shadowBlur=3;a.shadowOffsetX=1
   for(let j=0;j<=50;j++){
     const y=h-35-18.5*j
     a.fillRect(36,y,j%5?94:202,j%5?4:6)
     if(j%10===0&&j)txt(a,j/5,335,y,61,'#ffffff',700)
   }
   txt(a,'mL',345,26,39,'#f2fbff')
 }),true)
 const gleam=ink(tex(512,256,(a,w,h)=>{
    const q=a.createLinearGradient(0,0,w,0)
    for(let [u,v] of [[0,0],[.08,.12],[.11,.65],[.148,.22],[.18,.05],[.21,0],[.74,0],[.89,.22],[.91,.13],[1,0]])q.addColorStop(u,'rgba(231,250,255,'+v+')')
    a.fillStyle=q;a.fillRect(0,0,w,h)
 }),true)
 function glassBand(p,r,y,h,angle=.2){
   wrap(p,gleam,r+.001,y,h,2.94,angle,3)
 }
 function liquid(p,r,h,color,alpha=.85){
   const m=mat(color,.03,.18,{transparent:alpha<1,opacity:alpha,depthWrite:alpha>=.94})
   const body=lathe(p,m,[[0,0],[r*.91,0],[r,.04],[r,h],[r*.98,h+.012],[r*.88,h-.012],[0,h-.012]])
   body.castShadow=false;body.renderOrder=-3
   return body
 }
 function lip(p,r,y,width=.021){
   const rim=ring(p,opal,r,width,0,y,0);rim.renderOrder=4;rim.castShadow=false
   return rim
 }
 function makeDrop(p,y,id,color,rubberColor=red){
   const d=group(p,0,y,0)
   add(d,id,'胶头滴管')
   lathe(d,glass,[[.016,-.955],[.022,-.932],[.025,-.751],[.047,-.65],[.055,-.609],[.055,-.045],[.048,.03]])
   const core=cyl(d,mat(color,0,.18,{transparent:true,opacity:.84,depthWrite:false}),.029,.014,.78,0,-.49,0)
   core.renderOrder=-3
   lathe(d,dark,[[.01,-.033],[.193,-.033],[.209,-.022],[.21,.113],[.20,.131],[.097,.136],[.03,.133]])
   flutes(d,rubber,.21,.041,.119,46,.0095)
   ring(d,brass,.207,.0085,0,-.012,0)
   lathe(d,rubberColor,[[.06,.10],[.11,.12],[.116,.156],[.095,.20],[.118,.334],[.122,.41],[.11,.473],[.08,.515],[.04,.535],[0,.539]])
   const drop=ball(d,mat(color,.04,.14),.04,0,-1,0);drop.visible=false
   drops.push({obj:d,base:d.position.clone(),drop,core,p})
   return d
 }
 const names=['梨汁','苹果汁','甲液','乙液'], hues=[0xf0bc38,0xf29223,0xc4e4eb,0x00aaee]
 const stockDepth=[.688,.733,.752,.703]
 const labels=['PEAR  /  30 mL','APPLE  /  30 mL','NaOH  /  A','CuSO₄  /  B']
 function stock(i,x,z,rise){
   const p=add(group(root,x,rise,z),i<2?'fruit':'reagent',names[i])
   const accent=['#86700a','#ad5015','#367581','#155493'][i]
   const body=lathe(p,glass,[[.01,.026],[.35,.026],[.406,.042],[.435,.091],[.436,.912],[.429,.98],[.393,1.042],[.252,1.125],[.196,1.166],[.174,1.218],[.174,1.334],[.194,1.35],[.194,1.38],[.17,1.39],[.15,1.365],[.15,1.206]])
   body.castShadow=false
   glassBand(p,.436,.524,.826,.41)
   const bodyFluid=liquid(p,.416,stockDepth[i],hues[i],i===2?.38:.89)
   bodyFluid.position.y=.065;vessels.push(bodyFluid)
   lip(p,.399,.07,.027);lip(p,.179,1.349,.014)
   wrap(p,paper(names[i],labels[i],accent,'B0'+(i+1)),.445,.55,.47,2.53,.48)
   makeDrop(p,1.378,i<2?'fruit':'reagent',hues[i],i<2?red:i===2?graphite:mint)
   shadow(p,0,0,1.28,1.31,.012)
 }
 const shelf=group(root,-3.169,0,-.8)
 box(shelf,dark,2.38,.49,1.16,0,.262,0,.07)
 box(shelf,steel,2.38,.063,1.19,0,.518,0,.023)
 box(shelf,rubber,2.302,.022,1.112,0,.551,0,.009)
 box(shelf,mint,2.17,.034,.018,0,.386,.58,.008)
 shadow(shelf,0,0,3.09,1.69)
 stock(0,-3.64,.77,0);stock(1,-2.568,.77,0)
 stock(2,-3.71,-.82,.565);stock(3,-2.637,-.82,.565)
 const mixer=add(group(root,-1.68,0,-.73),'mix','斐林试剂 · 量筒')
 shadow(mixer,0,0,1.22,1.17)
 cyl(mixer,graphite,.434,.47,.104,0,.06,0,6)
 cyl(mixer,mint,.406,.429,.044,0,.131,0,6)
 lathe(mixer,glass,[[0,.14],[.329,.14],[.307,.19],[.254,.243],[.236,.30],[.236,2.37],[.259,2.405],[.252,2.442],[.224,2.442],[.215,2.36],[.215,2.14]]).castShadow=false
 lip(mixer,.248,2.416)
 glassBand(mixer,.236,1.36,2.04,.33)
 wrap(mixer,marks,.24,1.284,1.832,1.52,.25,5)
 const mliq=liquid(mixer,.217,1.76,blue,.91);mliq.position.y=.259
 const rack=add(group(root,RX,0,RZ),'rack','试管架')
 shadow(rack,0,0,3.39,1.19)
 const slots=[-.78,0,.78]
 for(const x of [-1.151,1.151]){
   for(const z of [-.27,.27])cyl(rack,rubber,.088,.094,.089,x,.05,z)
   box(rack,steel,.12,1.12,.691,x,.657,0,.036)
   box(rack,graphite,.128,.122,.651,x,1.193,0,.035)
   const bolt=cyl(rack,chrome,.048,.048,.019,x,.821,.355,6);bolt.rotation.x=pi/2
 }
 box(rack,dark,2.514,.169,.81,0,.167,0,.041)
 box(rack,mint,2.449,.044,.787,0,.26,0,.011)
 // Profile with actual circular bores so the test tubes seat in the rack.
 const plate=new T.Shape()
 const corners=[[-1.23,-.35],[1.23,-.35],[1.23,.35],[-1.23,.35]]
 corners.forEach(([x,y],i)=>i?plate.lineTo(x,y):plate.moveTo(x,y));plate.closePath()
 slots.forEach(x=>{
   let hole=new T.Path();hole.absarc(x,0,.236,0,tau,true);plate.holes.push(hole)
   ring(rack,rubber,.229,.026,x,.997,0)
   cyl(rack,rubber,.209,.212,.054,x,.305,0)
 })
 const grate=mesh(rack,new T.ExtrudeGeometry(plate,{depth:.081,steps:1,curveSegments:22,bevelEnabled:true,bevelSegments:3,bevelSize:.015,bevelThickness:.013}),steel,0,.977,0)
 grate.rotation.x=pi/2
 for(let j=0;j<3;j++){
   const p=add(group(root,RX+slots[j],.327,RZ),'tube'+j,['梨汁试管','苹果汁试管','斐林试剂对照管'][j])
   const profile=[]
   for(let t=0;t<=12;t++)profile.push([.20*Math.sin(pi*t/24),.20*(1-Math.cos(pi*t/24))])
   profile.push([.20,1.92],[.211,1.942],[.217,1.968],[.203,1.978],[.185,1.96],[.185,1.87])
   const body=lathe(p,glass,profile);body.castShadow=false
   lip(p,.203,1.954,.018)
   glassBand(p,.20,1.044,1.754)
   wrap(p,marks,.205,.891,1.142,1.42,.11,5)
   const code=['A','B','C'][j]
   wrap(p,paper(K.free?code:[...names.slice(0,2),'对照'][j],code+'  /  10 mL',['#827114','#ad5015','#155493'][j],'0'+(j+1)),.207,1.682,.305,2.81,.24)
   const m=mat(blue,.03,.15)
   const layer=lathe(p,m,[[0,.022],[.081,.038],[.13,.075],[.169,.126],[.18,.188],[.18,.922],[.177,.947],[.158,.931],[0,.928]])
   layer.renderOrder=-4
   const sediment=lathe(p,mat(0x9a2a11,.02,.39),[[0,.025],[.096,.045],[.162,.121],[.183,.181],[.184,.31],[.18,.352],[.09,.356],[0,.35]])
   const meniscus=ring(p,opal,.177,.006,0,.941,0)
   tubes.push({p,home:p.position.clone(),layer,sediment,meniscus})
 }
 // Water bath, tripod, wire gauze, spirit lamp and temperature gauge.
 const bath=add(group(root,BX,0,BZ),'bath','恒温水浴')
 shadow(bath,0,0,3.42,3.05)
 for(let i=0;i<3;i++){
   const post=group(bath);post.rotation.y=pi/3+.13+i*tau/3
   pipe(post,steel,[[0,.055,1.22],[0,.13,1.22],[0,.258,1.15],[0,1.23,.914],[0,1.41,.898]],.048)
   cyl(post,rubber,.086,.093,.098,0,.063,1.22)
   shadow(post,0,1.22,.38,.33)
   cyl(post,chrome,.068,.066,.14,0,1.365,.896)
 }
 ring(bath,steel,.895,.064,0,1.413,0)
 const gauze=ink(tex(640,640,(a,w,h)=>{
   a.strokeStyle='#abb2bf';a.lineWidth=3;a.beginPath()
   for(let j=0;j<640;j+=11){a.moveTo(j,0);a.lineTo(j,h);a.moveTo(0,j);a.lineTo(w,j)}
   a.stroke();a.fillStyle='#eae6d9';a.beginPath();a.arc(320,320,167,0,tau);a.fill()
 }),true)
 gauze.side=T.DoubleSide
 const meshMat=mesh(bath,new T.PlaneGeometry(2.04,2.04),gauze,0,1.48,0);meshMat.rotation.x=-pi/2;meshMat.renderOrder=-6
 for(let i of [-1,1]){
   rod(bath,steel,[i*1.02,1.48,-1.02],[i*1.02,1.48,1.02],.016)
   rod(bath,steel,[-1.02,1.48,i*1.02],[1.02,1.48,i*1.02],.016)
 }
 const cup=group(bath,0,1.493,0)
 const vessel=lathe(cup,glass,[[.002,.02],[.689,.02],[.761,.034],[.78,.068],[.782,1.414],[.796,1.44],[.83,1.476],[.825,1.50],[.81,1.505],[.794,1.49],[.765,1.452],[.761,1.39]])
 vessel.castShadow=false
 lip(cup,.813,1.494,.016);lip(cup,.759,.056,.026)
 glassBand(cup,.783,.776,1.31,.11)
 const water=cyl(cup,aqua,.755,.755,.942,0,.532,0)
 water.renderOrder=-2;water.castShadow=false
 const surface=lip(cup,.751,1.003,.009)
 const benchScale=ink(tex(512,896,(a,w,h)=>{
   txt(a,'250 mL',246,60,93,'#fafdff')
   txt(a,'BORO  3.3',256,145,45,'#effaff')
   for(let i=0;i<20;i++){
     const y=826-i*33
     a.fillStyle='#effaff';a.fillRect(38,y,i%5?142:217,i%5?5:9)
     if(i%5===0)txt(a,String((i+5)*10),377,y,72,'#ffffff')
   }
 }),true)
 wrap(cup,benchScale,.788,.804,1.15,.83,-.56,5)
 const clips=group(cup,0,1.577,0)
 rod(clips,brass,[-.80,0,-.238],[.80,0,-.238],.037)
 for(let sign of [-1,1]){
   const x=sign*.302
   ring(clips,brass,.224,.025,x,0,0)
   rod(clips,steel,[x,.018,-.225],[x,.018,-.397],.035)
   cyl(clips,graphite,.049,.049,.07,x,.024,-.276,8)
 }
 const burner=add(group(bath),'lamp','酒精灯')
 shadow(burner,0,0,1.42,1.43)
 const tank=lathe(burner,glass,[[0,.025],[.373,.025],[.411,.055],[.433,.144],[.497,.361],[.493,.396],[.459,.446],[.234,.523],[.192,.55],[.158,.574],[.121,.579],[.113,.7]])
 tank.castShadow=false
 lip(burner,.409,.066);lip(burner,.483,.388,.014)
 const fuel=lathe(burner,shade,[[0,.043],[.382,.043],[.455,.3],[0,.30]]);fuel.renderOrder=-2
 lathe(burner,brass,[[.071,.563],[.151,.574],[.158,.605],[.121,.628],[.114,.726],[.099,.754],[.071,.761]])
 flutes(burner,brass,.118,.681,.09,38,.006)
 cyl(burner,ceramic,.059,.061,.119,0,.78,0)
 pipe(burner,alabaster,[[-.174,.11,.14],[-.06,.21,.04],[0,.511,0],[0,.645,0]],.028)
 const cap=add(group(burner),'lamp','灯帽')
 lathe(cap,steel,[[.159,0],[.192,0],[.192,.022],[.163,.041],[.156,.287],[.133,.349],[.079,.378],[0,.391]])
 flutes(cap,chrome,.158,.16,.11,42,.006)
 const fire=group(burner,0,.815,0)
 const hot=x=>new T.MeshBasicMaterial({color:x,transparent:true,opacity:.94,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending})
 const flame=lathe(fire,hot(0xff6712),[[.003,0],[.073,.027],[.105,.107],[.110,.189],[.086,.274],[.059,.355],[.02,.431],[0,.54]])
 const core=lathe(fire,hot(0xffdd75),[[0,0],[.063,.069],[.063,.158],[.028,.232],[0,.358]])
 core.renderOrder=6;flame.renderOrder=5;flame.castShadow=core.castShadow=false
 glow(fire,0xff711a,1.29,.76,0,.209,0)
 glow(fire,0x4589ff,.51,.82,0,.038,0)
 const light=new T.PointLight(0xff9934,0,3.5,2);burner.add(light);light.position.y=1.04
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,9,7),opal,39)
 cup.add(bubbles);bubbles.renderOrder=4
 const thermo=group(cup,.534,.181,.276);thermo.rotation.z=-.114
 cyl(thermo,glass,.082,.081,1.901,0,.955,0)
 const degree=ink(tex(224,1024,(a,w,h)=>{
   a.fillStyle='#eeeadc';a.fillRect(0,0,w,h);txt(a,'°C',102,58,65,'#252d38')
   for(let i=0;i<=50;i++){
     const y=963-i*16.67
     a.fillStyle='#192929';a.fillRect(9,y,i%5?50:72,4)
     if(i%5===0)txt(a,i*2,152,y,48,'#1a3842')
   }
 }))
 wrap(thermo,degree,.078,.972,1.799,2.94,.43)
 const mercury=cyl(thermo,red,.014,.014,1,-.049,.1,.07)
 ball(thermo,red,.061,-.049,.064,.069)
 cyl(thermo,chrome,.084,.084,.051,0,1.908,0)
 // Stopwatch with a recessed enamel dial, indexed minute track and rotating hand.
 const timeBase=add(group(root,3.47,0,.60),'timer','机械秒表')
 shadow(timeBase,0,0,1.884,1.28)
 box(timeBase,dark,1.359,.129,.731,0,.072,0,.058)
 box(timeBase,mint,1.196,.033,.747,0,.091,0,.011)
 const clock=group(timeBase,0,.76,0)
 clock.rotation.order='YXZ';clock.rotation.x=-.35;clock.rotation.y=-.15
 const pivot=group(clock);pivot.rotation.x=pi/2
 cyl(pivot,steel,.692,.67,.231);flutes(pivot,chrome,.688,0,.123,137,.008)
 ring(pivot,chrome,.647,.049,0,.116,0)
 ring(pivot,dark,.603,.013,0,.126,0)
 cyl(clock,brass,.057,.056,.201,0,.73,0)
 cyl(clock,steel,.111,.11,.122,0,.839,0);flutes(clock,chrome,.107,.834,.098,28,.009)
 const bail=ring(clock,steel,.167,.018,0,.94,-.047);bail.rotation.x=pi/2
 const side=group(clock);side.rotation.z=.79
 cyl(side,chrome,.048,.048,.18,0,.74,0)
 cyl(side,mint,.09,.091,.078,0,.82,0)
 const face=ink(tex(768,768,(a,w,h)=>{
   a.fillStyle='#f8f5e9';a.fillRect(0,0,w,h)
   a.save();a.translate(384,384)
   for(let i=0;i<300;i++){
     a.rotate(tau/300)
     a.fillStyle=i%25?'#263641':'#b43b2a'
     a.fillRect(i%5?-1:-2,-370,i%5?2:5,i%25?i%5?19:32:55)
   }
   for(let i=0;i<12;i++){
      const u=tau*i/12;txt(a,i*5||60,266*Math.sin(u),-266*Math.cos(u),53,i?'#162a36':'#b43925',700)
   }
   txt(a,'OK LAB',0,-117,47,'#22323c',800)
   txt(a,'1 / 5  sec',0,115,36,'#455862')
   txt(a,'60',0,165,24,'#b44c39')
   a.restore()
 }))
 mesh(clock,new T.CircleGeometry(.607,96),face,0,0,.122)
 const hand=group(clock,0,0,.144)
 box(hand,red,.018,.675,.014,0,.204,0,.005)
 ball(hand,red,.029,0,-.126,0)
 ball(clock,brass,.045,0,0,.161)
 const crystal=mesh(clock,new T.CircleGeometry(.611,80),shade,0,0,.182);crystal.castShadow=false
 const namesOfSteps=['加入样品','配制斐林试剂','量取并混合','水浴加热','观察显色','熄灯与对照']
 const hints=[
   '点击红色滴管，将梨汁、苹果汁分别加入 A、B 两管。',
   '点击后排甲液或乙液，将两种溶液等量混合。',
   '点击量筒，向样品管加入试剂，保留一管蓝色试剂作颜色对照。',
   '点击水浴烧杯，将 A、B 管置入水中并点燃酒精灯。',
   '点击秒表启动计时，观察两份样品的颜色变化。',
   '点击酒精灯盖灭火焰，将试管移回架上对照。',
   'A、B 管出现砖红色沉淀，蓝色对照管未变色。两份样品均含还原糖。'
 ]
 const focus=['fruit','reagent','mix','bath','timer','lamp',null]
 const messages=[
   'A 管装入梨汁，B 管装入苹果汁。',
   '甲液与乙液等量混合，配制成蓝色斐林试剂。',
   '样品加入斐林试剂后呈蓝色，C 管仅保留试剂作为颜色对照。',
   'A、B 管放入水浴，模拟水温上升至 65 ℃。',
   '模拟水浴加热 90 秒，两管液体逐渐显出砖红色。',
   'A、B 管都产生砖红色氧化亚铜沉淀。C 管仍为蓝色，可判断梨汁、苹果汁均含还原糖。'
 ]
 const busyHints=['滴管正在转移梨汁和苹果汁。','正在混合甲液与乙液。','正在将斐林试剂分装到试管中。','水浴升温，观察温度计。','观察沉淀随加热时间的变化。','盖灭酒精灯，取回样品管。']
 // A pipette passes above the ruler and inside the graduated cylinder before dispensing.
 const pipette=group(root)
 lathe(pipette,glass,[[.016,-.943],[.021,-.81],[.037,-.72],[.039,-.28],[.065,-.21],[.072,-.06],[.039,.04]])
 const column=cyl(pipette,mat(0x125cc0,.09,.15),.029,.017,.641,0,-.474,0)
 lathe(pipette,mint,[[.04,0],[.077,.033],[.082,.247],[.063,.282],[.03,.31],[0,.314]])
 const spill=ball(pipette,mat(blue,.08,.13),.039,0,-.98,0)
 const contact=shadow(root,2.08,1.17,.55,.5)
 const matrix=new T.Matrix4()
 let current=0, phase=-1, progress=0, seconds=0, temp=20, elapsed=0
 const duration=[2.45,2.46,2.55,2.56,2.48,2.05]
 function transfer(obj,source,target,f){
   const across=ease((f-.19)/.24)-ease((f-.62)/.21)
   const high=ease(f/.21)-ease((f-.81)/.19)
   obj.position.x=lerp(source.x,target.x,across)
   obj.position.z=lerp(source.z,target.z,across)
   obj.position.y=source.y+high*(3.50-source.y)+.064*Math.sin(pi*across)
   obj.rotation.z=.052*Math.sin(tau*across)
 }
 function update(){
   // The active stage is a fraction, previous stages are complete and later ones empty.
   const pct=n=>phase===n?progress:current>n?1:0
   const s=pct(0), r=pct(1), m=pct(2), h=pct(3), tm=seconds/90, ret=pct(5)
   const fill=[0,0,0], mixed=[0,0,0]
   for(let j=0;j<4;j++){
     const f=clamp((j<2?s:r)*2-(j%2)), z=drops[j], {obj,base,p,drop,core}=z
     const target=j<2?tubes[j].home:mixer.position
     const amt=ease((f-.43)/.18)
     const rel=new T.Vector3(target.x-p.position.x,0,target.z-p.position.z)
     transfer(obj,base,rel,f)
     obj.position.y-=p.position.y*(ease(f/.21)-ease((f-.81)/.19))
     core.scale.y=1-amt*.76
     core.position.y=-.88+.39*core.scale.y
     vessels[j].scale.y=1-amt*.107
     const fall=clamp((f-.445)/.174)
     drop.visible=fall>0&&fall<1;drop.position.y=-.965-fall*fall*(j<2?1.67:1.42)
     drop.scale.y=1+fall*.83
     if(j<2)fill[j]=amt*.715
   }
   const addA=ease((r-.214)/.105), addB=ease((r-.705)/.112)
   mliq.scale.y=Math.max(.001,(addA*.40+addB*.50)*(1-.84*m))
   mliq.visible=addA>0
   mliq.material.color.set(0xb6e4ea).lerp(c(blue),addB)
   mliq.material.opacity=.45+.47*addB
   pipette.visible=m>0&&m<1
   const toBath=ease((h-.11)/.87), fromBath=ease((ret-.13)/.826)
   for(let j=0;j<3;j++){
     const f=clamp(m*3-j), {p,home,layer,meniscus,sediment}=tubes[j]
     if(m*3>=j&&m*3<j+1){
       transfer(pipette,new T.Vector3(mixer.position.x,2.794,mixer.position.z),home,f)
       const u=clamp((f-.438)/.173)
       spill.visible=u>0&&u<1;spill.position.y=-.947-u*u*1.43
       spill.scale.y=1+.83*u
       column.scale.y=1-.79*u
       column.position.y=-.7945+.3205*column.scale.y
     }
     mixed[j]=ease((f-.45)/.203)
     fill[j]+=mixed[j]*(j===2?.799:.398)
     layer.visible=fill[j]>.001;meniscus.visible=!K.liquid&&layer.visible
     layer.scale.y=Math.max(.002,fill[j])
     meniscus.position.y=.941*fill[j]
     layer.material.color.set(j===2?blue:hues[j]).lerp(c(blue),mixed[j])
     if(j!==2){
       const col=layer.material.color
       col.lerp(c(0x5c8665),ease((tm-.05)/.43)).lerp(c(0xcd7831),ease((tm-.40)/.36)).lerp(c(rust),ease((tm-.65)/.34))
       sediment.visible=tm>.44
       sediment.scale.y=.52+.79*ease((tm-.44)/.56)
       const u=toBath-fromBath
       const over=ease((u-.28)/.43)
       const altitude=ease(u/.33)-ease((u-.71)/.29)
       p.position.set(lerp(home.x,BX+(j?1:-1)*.302,over),
         lerp(home.y,1.71,over)+altitude*(3.19-lerp(home.y,1.71,over)),
         lerp(home.z,BZ,over))
       p.rotation.z=.063*Math.sin(pi*over)
     }else sediment.visible=false
   }
   const away=ease(h/.332)-ease(ret/.346)
   const slide=ease((away-.15)/.64)
   cap.position.set(.57*slide,.67+.29*ease(away/.17)-.953*ease((away-.69)/.31),1.81*slide)
   if(contact)contact.visible=away>.93
   fire.visible=away>.874
   temp=20+Math.round(45*ease((h-.27)/.73))-Math.round(ret*4)
   bubbles.visible=fire.visible&&temp>38
   mercury.scale.y=.115+temp*.015
   mercury.position.y=.068+mercury.scale.y*.5
   hand.rotation.z=-seconds*tau/60
 }
 function view(){
   const done=current===6
   const status=current===0?'待取样':current===1?'淡黄色':current===2?'试剂已配':seconds>64?'砖红色':seconds>32?'黄绿色':'蓝色'
   return {i:current,busy:phase>=0,hint:phase>=0?busyHints[phase]:hints[current],done,focus:focus[current],
     stats:[['水温',temp+' ℃'],['水浴计时',Math.round(seconds)+' s'],['样品',status]],
     slider:current===4||current===5?{name:'模拟水浴时间',value:seconds/90,text:Math.round(seconds)+' s'}:null}
 }
 function finish(){
   if(phase===-1)return
   const last=phase
   current=last+1;phase=-1;progress=0
   if(last===4)seconds=90
   note(messages[last]);update()
 }
 function next(){
   if(phase!==-1){finish();return}
   if(current===6)return
   if(current===5)seconds=90
   phase=current
   progress=phase===4?seconds/90:0
   update()
 }
 function pick(id){
   if(phase!==-1)return
   if(current===6||!id)return
   if(id===focus[current]||(current===3&&id==='lamp')||(current===2&&/^(tube|rack)/.test(id)))next()
   else toast(hints[current])
 }
 function reset(){
   current=0;phase=-1;progress=0;seconds=0;temp=20;elapsed=0
   update();light.intensity=0
 }
 function slider(v){
   if(current<4||current>5||phase===5)return
   seconds=clamp(v)*90
   if(phase===4)progress=seconds/90
   update()
 }
 function tick(dt,t){
   elapsed+=dt
   if(phase>=0){
     progress=clamp(progress+dt/duration[phase])
     if(phase===4)seconds=progress*90
     if(progress===1)finish()
     else update()
   }
   if(fire.visible){
     const f=.95+Math.sin(elapsed*22)*.047+Math.cos(elapsed*14.2)*.033
     fire.scale.set(1/f,f,1)
     fire.rotation.z=Math.sin(elapsed*14.62)*.041+Math.cos(elapsed*15.5)*.011
     light.intensity=f*1.67
   }else light.intensity=0
   if(bubbles.visible){
     for(let j=0;j<39;j++){
       const f=(j*.138+elapsed*(.41+.024*(j%12)))%1
       const s=(.007+.009*(j%4))*Math.sin(f*pi)
       const r=.613+.08*Math.sin(j)
       matrix.makeScale(s,s*.959,s)
       matrix.setPosition(r*Math.sin(j*3.86+f*.108),.086+f*.918,r*Math.cos(j*3.86+f*.108))
       bubbles.setMatrixAt(j,matrix)
     }
     bubbles.instanceMatrix.needsUpdate=true
   }
 }
 // The shared surface renderer samples positions in each vessel's own frame.
 // Free manipulation can reparent these meshes into pour pivots during setup.
 if(K.liquid){
   surface.visible=false
   K.liquid(water,{kind:'water',radius:.755,bottom:()=>.061,
     level:()=>water.position.y+.471*water.scale.y,ceiling:1.462,rim:surface,
     profile:[[.061,.729],[.082,.755],[1.399,.755],[1.462,.77]],
     agitation:()=>bubbles.visible?.11+.89*ease((temp-53)/46):0})
   K.liquid(fuel,{kind:'fuel',radius:.471,bottom:()=>.043,level:()=>.30,ceiling:.555,rim:null,
     profile:[[.043,.375],[.072,.398],[.143,.412],[.30,.455],[.36,.471],[.391,.47],[.43,.436],[.49,.27],[.555,.149]]})
   vessels.forEach((o,i)=>K.liquid(o,{kind:i<2?'juice':'reagent',radius:.416,
     bottom:()=>.065,level:()=>.065+stockDepth[i]*o.scale.y,ceiling:1.323,rim:null,
     profile:[[.065,.38],[.10,.416],[.908,.416],[.968,.409],[1.026,.373],[1.109,.238],[1.153,.18],[1.208,.146],[1.323,.146]]}))
   K.liquid(mliq,{kind:'reagent',radius:.215,bottom:()=>.259,level:()=>.259+1.76*mliq.scale.y,
     ceiling:2.376,rim:null,profile:[[.259,.203],[.30,.215],[2.376,.215]]})
   for(const {layer,meniscus} of tubes){
     K.liquid(layer,{kind:'sample',radius:.18,bottom:()=>.022,
       level:()=>Math.max(.022,.94*layer.scale.y),ceiling:1.943,rim:meniscus,
       profile:[[.022,.001],[.027,.045],[.038,.074],[.057,.104],[.075,.126],[.11,.152],[.152,.173],[.198,.18],[1.943,.18]]})
   }
   for(const {core} of drops)K.liquid(core,{kind:'pipette',radius:.043,bottom:()=>-.88,
     level:()=>-.88+.78*core.scale.y,ceiling:-.057,rim:null,damping:1.5,
     profile:[[-.88,.013],[-.751,.018],[-.654,.037],[-.609,.043],[-.057,.043]]})
   K.liquid(column,{kind:'pipette',radius:.033,bottom:()=>-.7945,
     level:()=>-.7945+.641*column.scale.y,ceiling:-.059,rim:null,damping:1.5,
     profile:[[-.7945,.015],[-.722,.029],[-.295,.031],[-.059,.033]]})
 }
 if(K.free)return openBench()
 reset()
 return {steps:namesOfSteps,view,next,pick,reset,tick,slider}
 function openBench(){
   // Free workbench uses independent transforms. Docking constraints are local
   // offsets, never scene-graph parenting, so all items can be picked individually.
   const parts=[], objects={}, titles={}, dock=new Map(), homes=new Map()
   const codes=['A','B','C'], tubeIds=tubes.map((_,j)=>'tube'+j)
   const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
   const q0=new T.Quaternion()
   const initialTilt=thermo.quaternion.clone()
   function part(id,name,obj,options={}){
      if(obj.parent!==root)root.attach(obj)
      tag(obj,id,name)
      parts.push({id,name,obj,...options})
      objects[id]=obj;titles[id]=name
      homes.set(id,[obj.position.clone(),obj.quaternion.clone()])
   }
   function detachTool(id,name,obj,offset,radius){
      root.attach(obj)
      const {x,y,z}=obj.position
      const h=group(root,x,y-offset,z)
      h.attach(obj);tag(obj,id,name)
      part(id,name,h,{overlap:true,radius,height:offset+.54})
   }
   function at(id,x=0,y=0,z=0){
     const o=objects[id];return V(x,y,z).applyQuaternion(o.quaternion).add(o.position)
   }
   function applyJoint(id){
     const e=dock.get(id)
     if(e){
       objects[id].position.copy(at(e.to,...e.xyz))
       objects[id].quaternion.copy(objects[e.to].quaternion).multiply(e.rotation)
     }
     for(const [child,d] of dock)if(d.to===id)applyJoint(child)
   }
   function dockAt(id,to,xyz,rotation=q0){
     dock.set(id,{to,xyz,rotation});applyJoint(id)
     return 'placed'
   }
   function toGround(id,anchor,x,z){
     dock.delete(id)
     const p=at(anchor,x,0,z)
     objects[id].position.set(Math.max(-6.8,Math.min(6.8,p.x)),0,Math.max(-3.62,Math.min(3.59,p.z)))
     objects[id].quaternion.identity();applyJoint(id)
     return 'placed'
   }
   part('shelf','试剂台',shelf,{size:[2.4,1.2]})
   part('rack','试管架',rack,{size:[2.51,.81]})
   part('stand','三脚架与隔热网',bath,{overlap:true,radius:1.2,height:1.49})
   part('bath','水浴烧杯',cup,{radius:.82,overlap:true})
   part('thermo','温度计',thermo,{overlap:true,radius:.095})
   part('lamp','酒精灯',burner,{overlap:true,radius:.49,height:.84})
   part('cap','灯帽',cap,{overlap:true,radius:.19})
   part('timer','机械秒表',timeBase,{size:[1.4,.74]})
   part('mix','量筒',mixer,{radius:.43})
   tubes.forEach(({p},i)=>part(tubeIds[i],codes[i]+' 管',p,{overlap:true,radius:.21}))
   drops.forEach(({p,obj},i)=>{
      part('stock'+i,names[i]+'瓶',p,{radius:.429})
      detachTool('drop'+i,names[i]+'滴管',obj,.955,.208)
   })
   pipette.position.set(-1.68,2.441,-.73)
   detachTool('pip','移液管',pipette,.943,.083)
   const tools=['drop0','drop1','drop2','drop3','pip']
   const sourceIds=['stock0','stock1','stock2','stock3']
   const receivers=[...tubeIds,'mix']
   const fluidIds=[...receivers,...tools,...sourceIds]
   const empty=()=>[0,0,0,0]
   const fluids={}
   const volume=id=>fluids[id].m.reduce((a,b)=>a+b,0)
   const isStock=id=>sourceIds.includes(id), tube=id=>tubeIds.includes(id), isTool=id=>tools.includes(id)
   const fix=v=>Number(v.toFixed(2)), ml=v=>fix(v)+' mL'
   const parent=id=>dock.get(id)?.to
   const fit=(v,min,max)=>Math.max(min,Math.min(max,v))
   const toTitle=id=>titles[id]||''
   let active=null,dose=1,lit=false,power=.67,waterMl=165,reading=20,watch=false,rate=6,limit=90
   const drips=new T.InstancedMesh(new T.SphereGeometry(1,13,10),mat(blue,.07,.13),7)
   drips.frustumCulled=false;drips.raycast=()=>{};root.add(drips)
   let jetTarget,jetColor=blue,jetAge=2,jetLevel=0,jetSource=null
   // Animate the body inside its host-controlled pivot. Neither a hit-test
   // during the pour nor restoring its pre-drag pose changes the dose.
   const movable={}
   for(const id of fluidIds){
     const part=objects[id],children=[...part.children],shell=group(part)
     children.forEach(ch=>shell.add(ch));movable[id]=shell
   }
   function stopPour(){
     if(jetSource){
       const shell=movable[jetSource]
       shell.position.set(0,0,0);shell.quaternion.identity()
     }
     jetSource=null;jetTarget=null;jetAge=2;drips.visible=false
   }
   function animatePour(){
     if(!jetSource)return
     if(jetAge>1.26){stopPour();return}
     const origin=objects[jetSource],body=movable[jetSource],dropper=isTool(jetSource)
     const rise=ease(jetAge/.225)-ease((jetAge-1.04)/.22)
     const across=ease((jetAge-.19)/.22)-ease((jetAge-.84)/.22)
     const tilt=ease((jetAge-.27)/.16)-ease((jetAge-.82)/.16)
     const height=dropper?0:jetSource==='mix'?2.43:tube(jetSource)?1.96:1.38
     const target=at(jetTarget,0,jetTarget==='mix'?2.65:2.2,0)
     const dest=target.clone()
     const inverse=origin.quaternion.clone().invert()
     const side=origin.position.x<target.x?-1:1
     const spin=new T.Quaternion().setFromAxisAngle(V(0,0,1),side*1.974*tilt)
     const off=V(0,height,0).applyQuaternion(spin)
     dest.sub(off)
     dest.x=lerp(origin.position.x,dest.x,across)
     dest.z=lerp(origin.position.z,dest.z,across)
     dest.y=lerp(origin.position.y,lerp(Math.max(origin.position.y+1.22,target.y+.15),dest.y,across),rise)
     body.position.copy(dest.sub(origin.position).applyQuaternion(inverse))
     body.quaternion.copy(inverse).multiply(spin).multiply(origin.quaternion)
   }
   const mixture=(id)=>fluids[id].m.map((v,i)=>v>.0001?names[i]+' '+ml(v):'').filter(Boolean).join('、')
   const possible=id=>{
      const [a,b,c,d]=fluids[id].m
      return Math.min(a+b,2*c,2*d)
   }
   function fraction(id){
     const r=fluids[id]
     return clamp(r.product/Math.max(.001,volume(id)*.16))
   }
   function tint(id){
     const [a,b,na,cu]=fluids[id].m,vol=Math.max(volume(id),.0001)
     const col=c(0xd7eef1)
     if(a+b>0)col.lerp(c(hues[0]).lerp(c(hues[1]),b/(a+b)),clamp((a+b)*3/vol))
     if(cu>0)col.lerp(c(na>0?blue:hues[3]),clamp(cu*7.5/vol))
     const u=fraction(id)
     return col.lerp(c(0x658663),ease(u*2.5)).lerp(c(0xca7431),ease((u-.30)/.44)).lerp(c(rust),ease((u-.66)/.34))
   }
   function describe(id){
     const r=fluids[id], [a,b,na,cu]=r.m, u=fraction(id)
     if(!volume(id))return '空'
     if(u>.72)return '砖红沉淀'
     if(u>.41)return '橙黄色'
     if(u>.14)return '黄绿色'
     if(cu)return '蓝色'
     if(a+b)return '淡黄色'
     return '无色'
   }
   // Match the height of each printed tick on the curved 1024/896 px scales.
   const tubeHeight=ml=>.891+1.142*((35+92.5*ml)/1024-.5)
   const cylinderHeight=ml=>1.284+1.832*((35+92.5*ml)/1024-.5)
   const bathHeight=ml=>ml<50?lerp(.061,.229+1.15*70/896,ml/50):.229+1.15*(70+3.3*(ml-50))/896
   function paint(id){
     const vol=volume(id),f=fluids[id],ratio=vol/f.max
     const color=tint(id)
     if(tube(id)){
       const {layer,meniscus,sediment}=tubes[tubeIds.indexOf(id)]
       layer.visible=vol>.0001;meniscus.visible=!K.liquid&&layer.visible
       layer.scale.y=Math.max(.001,tubeHeight(vol)/.94)
       layer.material.color.copy(color);meniscus.position.y=tubeHeight(vol)
       sediment.visible=fraction(id)>.51&&vol>.001
       sediment.scale.y=.46+Math.min(1.14,Math.sqrt(f.product)*.72)
     }else if(isStock(id)){
       const o=vessels[sourceIds.indexOf(id)]
       o.visible=vol>.0001;o.scale.y=Math.max(.001,ratio)
     }else if(id==='mix'){
       mliq.visible=vol>.0001;mliq.scale.y=(cylinderHeight(vol)-.259)/1.76
       mliq.material.color.copy(color);mliq.material.opacity=f.m[2]>0&&f.m[3]===0?.46:.91
     }else{
       const core=id==='pip'?column:drops[tools.indexOf(id)].core
       core.visible=vol>.0001
       core.scale.y=Math.max(.001,ratio);core.position.y=(id==='pip'?-.7945:-.88)+core.scale.y*(id==='pip'?.3205:.39)
       core.material.color.copy(color)
     }
   }
   function blank(id){
     const f=fluids[id]
     Object.assign(f,{m:empty(),product:0,temperature:20,exposure:0,recorded:false})
     if(isStock(id))f.m[sourceIds.indexOf(id)]=30
     paint(id)
   }
   function transferFluid(from,to,amount=dose,quiet=false){
     if(!fluids[from]||!fluids[to]||from===to||isStock(to))return 0
     const src=fluids[from],dest=fluids[to],available=volume(from),old=volume(to)
     const taken=Math.min(amount,available,dest.max-old)
     if(taken<.0001){
       if(!quiet)toast(available<.001?titles[from]+'中没有液体':titles[to]+'已满')
       return 0
     }
     const ratio=taken/available
     jetColor=tint(from)
     for(let j=0;j<4;j++){
       const delta=src.m[j]*ratio
       src.m[j]=Math.max(0,src.m[j]-delta);dest.m[j]+=delta
     }
     dest.product+=src.product*ratio;src.product*=1-ratio
     dest.temperature=(dest.temperature*old+src.temperature*taken)/(old+taken)
     if(volume(from)<1e-9){src.m=empty();src.product=src.exposure=0;src.recorded=false}
     if(fraction(to)<.45)dest.recorded=false
     paint(from);paint(to)
     if(!isTool(to)){
       stopPour()
       jetTarget=to;jetAge=0;jetLevel=old/dest.max
       jetSource=tools.find(k=>parent(k)===from)||from
       note(titles[from]+'向'+titles[to]+'加入 '+ml(taken)+'，现有 '+ml(old+taken)+'。')
     }
     if(!quiet)toast(titles[to]+'已加入 '+ml(taken)+'，共 '+ml(old+taken))
     return taken
   }
   function toolSource(id){return parent(id)||(id==='pip'?'mix':'stock'+tools.indexOf(id))}
   function send(from,to){
     if(isTool(from)&&volume(from)<.001)transferFluid(toolSource(from),from,dose,true)
     return transferFluid(from,to,dose)
   }
   const resting=new Map()
   const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
   function isFree(to,x,id){
      return ![...dock].some(([key,d])=>key!==id&&d.to===to&&tube(key)&&Math.abs(d.xyz[0]-x)<.002)
   }
   function insert(id,to){
     const onRack=to==='rack',xx=onRack?[...slots]:[-.302,.302]
     const i=tubeIds.indexOf(id),origin=objects[id].position
     const choices=xx.filter(x=>isFree(to,x,id)).sort((a,b)=>dist(at(to,a),origin)-dist(at(to,b),origin))
     if(!choices.length){toast(onRack?'试管架已满':'两个夹位均已使用，请先取出一支试管。');return false}
     const x=onRack&&choices.includes(slots[i])?slots[i]:choices[0]
     dockAt(id,to,[x,onRack?.327:.217,0])
     return 'placed'
   }
   function putTool(id,to){
     if(!fluids[to]||isTool(to)||tube(to))return
     for(const other of tools)if(id!==other&&parent(other)===to)toGround(other,to,.45,.72)
     return dockAt(id,to,[0,to==='mix'?1.498:.423,0])
   }
   function cover(){
     if(lit)note('盖灭酒精灯，水浴温度 '+Math.round(temp)+' ℃。')
     lit=false;fire.visible=false;light.intensity=0
     return dockAt('cap','lamp',[0,.67,0])
   }
   function switchLight(){
     if(lit){cover();return}
     if(power===0)power=.67
     if(parent('cap')==='lamp')toGround('cap','lamp',.57,1.81)
     lit=true;fire.visible=true;note('点燃酒精灯。')
   }
   function alignLamp(){
     dock.delete('lamp')
     const t=at('stand')
     burner.position.set(t.x,0,t.z);burner.quaternion.identity();applyJoint('lamp')
     return 'placed'
   }
   function heatRatio(){
      if(!lit||waterMl<=0)return 0
      const top=at('lamp',0,.815,0),base=at('bath')
      const r=dist(base,top),gap=base.y-top.y
      if(gap<.08||gap>1.15||r>.89)return 0
      return (1-ease((r-.16)/.73))*(1-ease((Math.abs(gap-.56)-.16)/.44))
   }
   function immerse(id){
     const v=objects[id].position.clone().sub(cup.position).applyQuaternion(cup.quaternion.clone().invert())
     const near=v.x*v.x+v.z*v.z<.54
     return near&&v.y>-.03&&v.y<bathHeight(waterMl)&&waterMl>1
   }
   function setWatch(){
     if(seconds>=limit){seconds=0;watch=true}else watch=!watch
   }
   function resetBench(){
     dock.clear();resting.clear();active=null
     lit=watch=false;power=.67;dose=1;waterMl=165;rate=6;limit=90
     reading=temp=20;seconds=elapsed=0;stopPour()
     for(const [id,[p,q]] of homes){objects[id].position.copy(p);objects[id].quaternion.copy(q)}
     for(const id of fluidIds){fluids[id]={max:isStock(id)?30:isTool(id)?3:10};blank(id)}
     dockAt('cap','lamp',[0,.67,0])
     dockAt('bath','stand',[0,1.493,0])
     dockAt('thermo','bath',[.534,.181,.276],initialTilt)
     dockAt('stock2','shelf',[-.541,.565,-.02])
     dockAt('stock3','shelf',[.532,.565,-.02])
     tubeIds.forEach((id,i)=>dockAt(id,'rack',[slots[i],.327,0]))
     tools.forEach((id,i)=>putTool(id,sourceIds[i]||'mix'))
     fire.visible=false;bubbles.visible=false;light.intensity=0
     animateBench(0)
   }
   function restored(id){
      resting.delete(id);dock.delete(id)
      if(id==='cap')cover()
      else if(id==='thermo')dockAt(id,'bath',[.534,.181,.276],initialTilt)
      else if(id==='bath')dockAt(id,'stand',[0,1.493,0])
      else if(id==='stock2'||id==='stock3')dockAt(id,'shelf',[id==='stock2'?-.541:.532,.565,-.02])
      else if(isTool(id))putTool(id,sourceIds[tools.indexOf(id)]||'mix')
      else if(tube(id))insert(id,'rack')
      else applyJoint(id)
   }
   function moved(id,finished){
      if(!objects[id])return
      if(!finished&&(id===jetSource||id===jetTarget))stopPour()
      if(dock.has(id)){
         const d=dock.get(id),aim=at(d.to,...d.xyz)
         if(aim.distanceTo(objects[id].position)>.012){
           resting.set(id,d)
           dock.delete(id)
         }else{
           d.rotation=objects[d.to].quaternion.clone().invert().multiply(objects[id].quaternion)
         }
      }
      if(finished&&resting.has(id)&&!dock.has(id)){
        const d=resting.get(id)
        if(at(d.to,...d.xyz).distanceTo(objects[id].position)<.022)dockAt(id,d.to,d.xyz,d.rotation)
        resting.delete(id)
      }
      applyJoint(id)
   }
   function drop(id,on){
     const pos=objects[id].position
     const near=(target,d)=>dist(pos,at(target))<d
     if(isTool(on)&&parent(on))on=parent(on)
     if(tube(id)&&on!==id&&!receivers.includes(on)){
       if(on==='bath'||on==='thermo'||on==='stand'||near('bath',.79)){
         if(insert(id,'bath'))return 'placed'
         return true
       }
       if(on==='rack'||near('rack',1.09)){
         if(insert(id,'rack'))return 'placed'
         return true
       }
     }
     if(id==='bath'&&(on==='stand'||on==='lamp'||near('stand',.87)))return dockAt(id,'stand',[0,1.493,0])
     if(id==='lamp'&&(on==='stand'||on==='bath'||near('stand',.4)))return alignLamp()
     if(id==='cap'&&(on==='lamp'||near('lamp',.54)))return cover()
     if(id==='thermo'&&(on==='bath'||near('bath',.85)))return dockAt(id,'bath',[.534,.181,.276],initialTilt)
     if(isTool(id)||isStock(id)||receivers.includes(id)){
       if(isTool(id)&&isStock(on)){
         if(volume(id)<.001)transferFluid(on,id)
         return putTool(id,on)
       }
       let dest=receivers.includes(on)?on:null
       if(!dest&&isTool(id))dest=receivers.filter(x=>near(x,.36)).sort((a,b)=>dist(pos,at(a))-dist(pos,at(b)))[0]
       if(isTool(id)&&!volume(id)&&dest&&volume(dest)&&id==='pip'&&dest==='mix'){
         transferFluid('mix',id);return putTool(id,'mix')
       }
       if(dest&&id!==dest){
          if(isTool(id)&&!volume(id))transferFluid(resting.get(id)?.to||toolSource(id),id,dose,true)
          send(id,dest)
          return true
       }
       if(isStock(id)&&on==='shelf')return dockAt(id,'shelf',[fit(pos.clone().sub(shelf.position).applyQuaternion(shelf.quaternion.clone().invert()).x,-.70,.70),.565,-.02])
     }
     return false
   }
   const dosing=()=>({name:'单次移液',value:(dose-.25)/2.75,text:ml(dose)})
   function inspect(id){
     const summary=[['水温',waterMl?Math.round(temp)+' ℃':'无水'],['酒精灯',lit?heatRatio()>.02?'加热中':'未对准':'未点燃'],['秒表',Math.floor(seconds)+' s'],['时间倍率',rate+'×']]
     const start=['light',lit?'盖灭酒精灯':'点燃酒精灯'],clockBtn=['watch',watch?'暂停计时':'开始计时']
     const clean=['wash','倒空清洗'],cancel=['cancel','取消移液']
     const settings=(hint,actions=[],slider=null,stats=summary)=>({hint,actions,slider,stats,done:false})
     const targets=receivers.filter(t=>t!==id).map(t=>['to-'+t,'加到'+titles[t]])
     if(active&&active!==id&&receivers.includes(id)){
       return settings('从'+titles[active]+'转移 '+ml(dose)+' 到'+titles[id]+'。',[['confirm','确认加入'],cancel],dosing())
     }
     if(!id||!objects[id])return settings(active?'点击目标试管或量筒，将'+titles[active]+'中的液体转入。':'拖动滴管移液，或选中水浴烧杯，点击「轻晃」观察液面。',active?[cancel]:[start,clockBtn,['log','记录现象']],{name:'时间倍率',value:(rate-1)/11,text:rate+'×'})
     if(fluids[id]){
       const f=fluids[id],vol=volume(id),info=mixture(id)
       const stats=[['液量',ml(vol)],['颜色',describe(id)],['温度',Math.round(f.temperature)+' ℃'],['受热',Math.floor(f.exposure)+' s']]
       if(isStock(id)){
         const dropId='drop'+sourceIds.indexOf(id)
         return settings(titles[id]+'剩余 '+ml(vol)+'。选目标容器可直接定量转移。',[...targets,[vol?'load':'refill',vol?'吸入滴管':'补充原液']],dosing(),[['剩余',ml(vol)],['滴管',ml(volume(dropId))],['单次',ml(dose)]])
       }
       if(active===id)return settings('点击任一目标试管或量筒，或直接选择下方容器。',[...targets,cancel],dosing(),stats)
       const pour=['pour','选择倒入目标']
       if(isTool(id)){
         const src=toolSource(id)
         return settings(vol?'已吸入 '+info+'，可拖到目标上滴加。':'可从'+titles[src]+'吸液，或将空滴管拖到试剂瓶。',[['load','吸取液体'],pour,['return',id==='pip'?'放回量筒':'放回原瓶'],clean],dosing(),[['管内',ml(vol)],['颜色',describe(id)],['取液处',titles[src]]])
       }
       if(id==='mix')return settings(vol?'量筒内有'+info+'，可向不同试管分装。':'先选试剂瓶并点击“加到量筒”，可以自由混合多种液体。',[...targets,['load','吸入移液管'],clean],dosing(),stats)
       const wet=immerse(id)
       const place=parent(id)==='bath'?'水浴':parent(id)==='rack'?'试管架':'台面'
       const status=wet?possible(id)>.001?'正在水浴':'缺少样品或试剂':place
       return settings((info||'空试管')+' · '+status+'。可拖到烧杯、试管架或其他容器。',[[parent(id)==='bath'?'rack':'heat',parent(id)==='bath'?'放回试管架':'放入水浴'],pour,['log','记录现象'],clean],dosing(),stats)
     }
     if(id==='lamp'||id==='cap')return settings(lit?'移动灯或烧杯会改变实际加热效果。':'点燃后，将酒精灯放在烧杯正下方。',[start,['align','移至架下'],['cap',parent('cap')?'取下灯帽':'盖上灯帽']],{name:'火力',value:power,text:Math.round(power*100)+'%'})
     if(id==='timer')return settings('秒表独立计时。达到设定时间后会提醒，加热不会自动停止。',[clockBtn,['zero','秒表归零'],['speed','倍率 '+rate+'×']],{name:'计时上限',value:(limit-15)/165,text:limit+' s'})
     if(id==='thermo')return settings(immerse('thermo')?'温度计正在测量水温。':'将温度计插入烧杯可读取水温。',[['measure','插入烧杯'],['log','记录示数']],null,[['温度计',reading.toFixed(1)+' ℃'],['环境','20 ℃']])
     if(id==='bath'||id==='stand'){
       const occupied=tubeIds.filter(i=>parent(i)==='bath').map(toTitle).join('、')
       return settings((occupied?'水浴中有'+occupied:'可夹入两支试管')+'。水量、火力和灯的位置会改变升温速度。',[start,['mount','放至架上'],['align','酒精灯对准'],['measure','插入温度计']],{name:'水浴水量',value:waterMl/230,text:ml(waterMl)})
     }
     if(id==='rack')return settings('移动试管架时，已插入的试管会一同移动。',[['all','收回试管'],['log','记录三管']])
     return settings('可挪动试剂台，或取下任意一瓶试剂。',[['shelf','收回甲乙液']])
   }
   function logState(id){
     if(id==='thermo')note('温度计示数 '+reading.toFixed(1)+' ℃。')
     else {
       const row=t=>(titles[t]+'（'+(mixture(t)||'空')+'）'+describe(t)+'，'+Math.round(fluids[t].temperature)+' ℃')
       note('秒表 '+Math.floor(seconds)+' s，'+(tube(id)?row(id):tubeIds.map(row).join('。'))+'。')
     }
     toast('已写入实验记录')
   }
   function action(key,id){
      if(key==='pour'){
        active=id
        toast('请选择目标试管或量筒')
        return
      }
      if(key==='confirm'&&active&&receivers.includes(id)){send(active,id);active=null;return}
      active=null
      if(key.startsWith('to-')&&fluids[id])send(id,key.slice(3))
      else if(key==='wash'&&fluids[id]){blank(id);toast(titles[id]+'已清洗')}
      else if(key==='refill'&&isStock(id)){blank(id);toast('已补充原液')}
      else if(key==='load'){
        if(isTool(id))transferFluid(toolSource(id),id)
        else if(isStock(id))transferFluid(id,'drop'+sourceIds.indexOf(id))
        else if(id==='mix')transferFluid(id,'pip')
      }
      else if(key==='return'&&isTool(id))putTool(id,sourceIds[tools.indexOf(id)]||'mix')
      else if(key==='heat'&&tube(id))insert(id,'bath')
      else if(key==='rack'&&tube(id))insert(id,'rack')
      else if(key==='all')tubeIds.forEach(t=>insert(t,'rack'))
      else if(key==='shelf'){restored('stock2');restored('stock3')}
      else if(key==='light')switchLight()
      else if(key==='align')alignLamp()
      else if(key==='cap'){
         if(parent('cap'))toGround('cap','lamp',.57,1.81)
         else cover()
      }
      else if(key==='mount')dockAt('bath','stand',[0,1.493,0])
      else if(key==='measure')dockAt('thermo','bath',[.534,.181,.276],initialTilt)
      else if(key==='watch')setWatch()
      else if(key==='zero'){seconds=0;watch=false;hand.rotation.z=0}
      else if(key==='speed')rate=rate<3?3:rate<6?6:rate<12?12:1
      else if(key==='log')logState(id)
   }
   function pickPart(tagId,point,partId){
     const id=partId||tagId
     if(active&&id!==active){
       if(receivers.includes(id))send(active,id)
       active=null
     }
   }
   function setControl(v,id){
     v=clamp(v)
     if(fluids[id])dose=(1+Math.round(11*v))*.25
     else if(id==='timer'){
       limit=15+5*Math.round(v*33)
       seconds=Math.min(seconds,limit)
       if(seconds>=limit)watch=false
     }
     else if(id==='lamp'||id==='cap'){
       power=v
       if(power===0&&lit)cover()
     }
     else if(id==='bath'||id==='stand'){
       const total=5*Math.round(v*46)
       if(total>waterMl)temp=(temp*waterMl+20*(total-waterMl))/total
       if(total===0)temp=20
       waterMl=total
     }else rate=1+Math.round(v*11)
   }
   // Track the bath, each sample and the thermometer separately. The stopwatch
   // never drives the reaction. Reaction extent follows heat and reagent amounts.
   function advanceHeat(dt){
     if(watch){
       seconds+=dt
       if(seconds>=limit){
          seconds=limit;watch=false
          toast('计时已到 '+limit+' 秒。'+(lit?'酒精灯仍在加热。':''))
          note('秒表计时 '+limit+' 秒，水浴温度 '+Math.round(temp)+' ℃。')
       }
     }
     const heating=heatRatio()
     if(waterMl>0){
       const equilibrium=20+heating*(16+87*power)
       const capacity=(waterMl+30)/195
       const lambda=heating?1/(capacity*34):1/(capacity*112)
       temp=Math.min(100,temp+(equilibrium-temp)*(1-Math.exp(-lambda*dt)))
     }
     reading+=((immerse('thermo')?temp:20)-reading)*(1-Math.exp(-dt/3.15))
     for(const id of tubeIds){
       const f=fluids[id],vol=volume(id)
       if(!vol)continue
       const wet=immerse(id),target=wet?temp:20
       const timeConstant=wet?2.56+vol*1.23:45+vol*3
       f.temperature+=(target-f.temperature)*(1-Math.exp(-dt/timeConstant))
       if(wet&&f.temperature>=45)f.exposure+=dt
       const left=possible(id)-f.product
       const reactive=left>0.0001&&f.temperature>47
       if(reactive){
          const speed=clamp((f.temperature-47)/18)
          f.product+=left*(1-Math.exp(-dt*.027*speed))
          paint(id)
          if(fraction(id)>.72&&!f.recorded){
             f.recorded=true;note(titles[id]+'在 '+Math.round(f.temperature)+' ℃ 出现砖红色沉淀。')
             toast(titles[id]+'出现砖红色沉淀')
          }
       }
     }
   }
   function animateBench(dt){
     if(dt>0)advanceHeat(dt*rate)
     hand.rotation.z=-seconds*tau/60
     water.visible=waterMl>0;surface.visible=!K.liquid&&water.visible
     water.scale.y=Math.max(.0001,(bathHeight(waterMl)-.061)/.942);water.position.y=.061+.471*water.scale.y
     surface.position.y=bathHeight(waterMl)
     mercury.scale.y=.115+reading*.015
     mercury.position.y=.068+mercury.scale.y*.5
     bubbles.visible=waterMl>0&&temp>=53
     bubbles.scale.y=water.scale.y;bubbles.position.y=.061*(1-bubbles.scale.y)
     fire.visible=lit
     tick(dt)
     if(lit){fire.scale.y*=.43+power*.92;light.intensity*=.33+power}
     jetAge+=dt
     animatePour()
     drips.visible=!!jetTarget&&jetAge>.41&&jetAge<.96
     if(drips.visible){
        drips.material.color.copy(jetColor)
        const isMix=jetTarget==='mix'
        const rim=isMix?2.65:2.2
        const surface=(isMix?cylinderHeight:tubeHeight)(10*jetLevel)
        for(let j=0;j<7;j++){
          const age=clamp((jetAge-.41-j*.042)/.29)
          const r=Math.sin(age*pi)*.043
          const tip=at(jetTarget,.019*Math.cos(2*j),lerp(rim,surface,age*age),.015*Math.sin(j))
          matrix.makeScale(r,r*1.7,r);matrix.setPosition(tip)
          drips.setMatrixAt(j,matrix)
        }
        drips.instanceMatrix.needsUpdate=true
     }
   }
   const help='<h3>液体与器材</h3><p>选择梨汁、苹果汁、甲液或乙液瓶，用滑块设定单次用量，然后选择目标试管或量筒。也可把滴管拖到容器上。拖动一支试管到另一支上可倒入指定液量。移液时会同时转移原液和沉淀，重复使用前可倒空清洗。</p><h3>糖类检测</h3><p>例如，向 A、B 管各加入 2 mL 不同果汁。量筒中加入等量的甲液和乙液，混匀后分别转入三管。C 管只加试剂，作为蓝色对照。每支试管都可以改作其他用途。</p><h3>水浴与观察</h3><p>将试管放进烧杯的两个夹位，调整水量使液面没过管底，点燃架下的酒精灯。加热效果取决于火力、位置和水量。移动烧杯或灯可以中断加热。选择秒表可调整时限与模拟时间倍率，计时到点需另行盖灭灯。还原糖与斐林试剂在水浴中反应，生成砖红色氧化亚铜沉淀。</p><p>本模型用简化的温度与浓度关系模拟显色，适合比较不同条件下的现象。</p>'
   resetBench()
   return {parts,view:inspect,action,pick:pickPart,slider:setControl,tick:animateBench,moved,restored,drop,reset:resetBench,help}
 }
}
})();
