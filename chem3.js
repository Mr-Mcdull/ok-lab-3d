(() => {
'use strict';
window.experiments ||= {};
window.experiments.chem=function(K) {
  const {T,root,group,mesh,box,cyl,ball,rod,pipe,ring,lathe,mat,M,tag,glow,toast,note,mergeGeometries}=K;
  const shadow=K.free?()=>{}:K.shadow;
  const {steel,chrome,brass,copper,rubber,graphite,ceramic}=M;
  const H=2.24, P=Math.PI, TAU=P*2;
  const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  let seed=32481;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  const enamel=mat(0x096864,.39,.25), jade=mat(0x149493,.46,.23), deep=mat(0x0b3135,.46,.36);
  const black=mat(0x181f25,.33,.47), nickel=mat(0x788a96,.75,.3), titanium=mat(0xa6b0b4,.84,.29);
  const amber=mat(0x843007,.09,.16,{envMapIntensity:1.75}), cherry=mat(0xa03821,.34,.28);
  const ivory=mat(0xe1d9bd,.06,.38), brightGold=mat(0xffc375,.77,.22);
  const white=new T.MeshBasicMaterial({color:0xe6fffb,transparent:true,opacity:.66,depthWrite:false});
  const ice=new T.MeshBasicMaterial({color:0xa2edff,transparent:true,opacity:.31,depthWrite:false});
  const clear=mat(0xc3ecf7,.04,.105,{transparent:true,opacity:.16,depthWrite:false,envMapIntensity:1.7,side:T.FrontSide});
  const glass=M.glass;
  const tubeMat=mat(0xbfd9df,.28,.17,{transparent:true,opacity:.50,depthWrite:false,envMapIntensity:1.25});

  function tagged(id,label,x=0,y=0,z=0) {const o=group(root,x,y,z);tag(o,id,label);return o}
  const dy=(o,at)=>{o.rotation.z=at;return o};
  const zCyl=(p,m,r,h,x,y,z,n=36)=>{const o=cyl(p,m,r,r,h,x,y,z,n);o.rotation.x=P*.5;return o};
  const xCyl=(p,m,r,h,x,y,z,n=36)=>dy(cyl(p,m,r,r,h,x,y,z,n),-P*.5);
  const xRing=(p,m,r,t,x,y,z)=>{const o=ring(p,m,r,t,x,y,z);o.rotation.set(0,P*.5,0);return o};
  const zRing=(p,m,r,t,x,y,z)=>{const o=ring(p,m,r,t,x,y,z);o.rotation.set(0,0,0);return o};
  function strips(p,m,r,h,x,y,z,n=36,d=.009){
    for(let i=0;i<n;i++){
      const a=i*TAU/n;const k=box(p,m,d,h,d,x+r*Math.sin(a),y,z+r*Math.cos(a));k.rotation.y=a;
    }
  }
  function latheX(p,m,pts,x,y,z){return dy(lathe(p,m,pts,x,y,z,64),-P/2)}
  // Static parts of each assembly share a draw call for every finish. Animated nodes stay separate.
  function weld(p) {
    const by=new Map;
    for(const m of p.children.slice()){
      if(!m.isMesh||m.isInstancedMesh||m.userData.mobile||m.userData.pick||m.material.transparent||m.material.map||m.material.isShaderMaterial)continue;
      if(!by.has(m.material))by.set(m.material,[]);
      by.get(m.material).push(m);
    }
    for(const [finish,meshes] of by){
      if(meshes.length<2)continue;
      const gs=meshes.map(m=>{
        m.updateMatrix();
        const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
        return g.applyMatrix4(m.matrix);
      });
      const shape=mergeGeometries(gs,false);
      if(shape){
        meshes.forEach(m=>p.remove(m));
        mesh(p,shape,finish);
      }
      gs.forEach(g=>g.dispose());
    }
  }
  function tex(w,h,draw){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const ctx=c.getContext('2d');draw(ctx,w,h);
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8;
    return t;
  }
  function labelMap(title,formula,sub,accent,fill='#f5f2e9',color='#132f33'){
    return tex(768,428,(c,w,h)=>{
      c.fillStyle=fill;c.fillRect(0,0,w,h);
      c.fillStyle=accent;c.fillRect(0,0,w,70);
      c.fillStyle='#fff'; c.font='700 36px Arial';c.fillText('OK   /   LAB',35,48);c.textAlign='right';c.fillText('CHEMISTRY',w-32,48);
      c.textAlign='left'; c.fillStyle=color;c.font='bold 69px "Microsoft YaHei",sans-serif';c.fillText(title,34,167,706);
      c.font='bold 99px "Segoe UI",Arial';c.fillText(formula,27,285,704);
      c.fillStyle=accent;c.fillRect(36,316,695,5);
      c.fillStyle=color;c.font='bold 39px Arial'; c.fillText(sub,35,387,698);
      c.textAlign='right';c.fillText('AR',728,387);
    });
  }
  function wrap(p,map,r,h,y,arc=2.23,a=.29){
    const m=mat(0xffffff,.095,.56,{map});
    const o=mesh(p,new T.CylinderGeometry(r,r,h,72,1,true,a-arc/2,arc),m,0,y,0);
    o.castShadow=false;return o;
  }
  const timeScale=(d,r)=>1-Math.exp(-d*r);
  function lampLight(parent,color,r,x,y,z) {
    const f=new T.PointLight(color,0,r,1.8);parent.add(f);f.position.set(x,y,z);return f;
  }
  // Both flames are nested translucent volumes with a blue combustion cone and an animated hot core.
  function flame(parent,x,y,z,r,h,blue){
    const p=group(parent,x,y,z);
    const parts=[];
    for(let i=0;i<3;i++){
      const color=(blue?[0x1478ff,0x31bfff,0xd0fffc]:[0xf05515,0xffb41e,0xfff6af])[i];
      const geo=new T.LatheGeometry([[.1,0],[.66,.02],[.92,.1],[1,.26],[.84,.43],[.5,.66],[.23,.82],[.07,.93],[0,1]].map(a=>new T.Vector2(...a)),25);
      const shader=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide,
        uniforms:{phase:{value:0},col:{value:new T.Color(color)},alpha:{value:[.48,.82,1.22][i]}},
        vertexShader:'uniform float phase;varying float yy;varying vec3 n; varying vec3 dir; void main(){vec3 p=position;float a=p.y;yy=a;p.x+=a*a*(.28*sin(a*7.+phase*11.)+.12*sin(a*22.-phase*13.));p.z+=.19*a*a*cos(phase*10.-5.*a);p.y+=.04*a*sin(phase*13.+a*4.);vec4 v=modelViewMatrix*vec4(p,1.);dir=-v.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*v;}',
        fragmentShader:'uniform vec3 col; uniform float alpha;varying float yy;varying vec3 n;varying vec3 dir;void main(){float k=abs(dot(normalize(n),normalize(dir)));vec3 hot=mix(vec3(.14,.46,1.),col,smoothstep(.02,.22,yy));gl_FragColor=vec4(hot,alpha*(.28+.72*k)*(1.-smoothstep(.45,1.02,yy)));}'
      });
      const b=mesh(p,geo,shader);b.castShadow=b.receiveShadow=false;b.renderOrder=5+i;
      b.scale.set(r*(1-i*.26),h*(1-i*.28),r*(1-i*.26));parts.push(b);
    }
    const soft=glow(p,blue?0x2a8cff:0xff7519,h*1.53,.34,0,h*.42,0);
    const light=blue?{intensity:0}:lampLight(parent,0xff953a,h*4,x,y+h*.42,z);
    return function(t,power){
      p.visible=power>.001; if(!p.visible){light.intensity=0;return}
      const a=1+.026*Math.sin(22*t)+.025*Math.cos(39*t);
      p.scale.set(Math.sqrt(power),power*a,Math.sqrt(power));
      parts.forEach((m,i)=>m.material.uniforms.phase.value=t+i*.64);
      light.intensity=(blue?.75:1.02)*power*a*h;soft.material.opacity=.32*a;
    };
  }
  // Stands and screw clamps.
  const stands=[];
  for(const sign of [-1,1]) {
    const rails=tagged('tube','铁架台 · 双柱夹具');
    stands.push(rails);
    const x=sign*1.38,z=-.77;
    shadow(root,x,-.42,1.54,2.16);
    for(const i of [-1,1])for(const j of [-1,1])cyl(rails,rubber,.087,.1,.07,x+i*.38,.037,-.42+j*.51,24);
    box(rails,black,.99,.145,1.39,x,.126,-.42,.05);
    box(rails,nickel,.925,.036,1.307,x,.202,-.42,.015);
    box(rails,deep,.85,.044,1.204,x,.232,-.42,.018);
    for(const i of [-1,1])for(const j of [-1,1]) {
      cyl(rails,titanium,.046,.046,.025,x+i*.335,.259,-.42+j*.51,8);
      cyl(rails,black,.021,.021,.028,x+i*.335,.259,-.42+j*.51,6);
    }
    lathe(rails,chrome,[[0,.24],[.137,.24],[.137,.32],[.111,.34],[.098,.48],[.08,.49],[.051,.49],[.051,3.41],[.046,3.438],[0,3.44]],x,0,z);
    ring(rails,brass,.106,.019,x,.397,z);cyl(rails,black,.06,.061,.047,x,3.417,z);
    for(let j=0;j<19;j++)box(rails,graphite,j%5?.024:.044,.008,.009,x,2.48+j*.045,z+.051);
    box(rails,nickel,.25,.267,.286,x,H,z,.053);
    for(const k of [-1,1])cyl(rails,black,.085,.085,.036,x,H+.149*k,z,28);
    xCyl(rails,chrome,.031,.24,x+sign*.22,H,z,24);
    xCyl(rails,brass,.09,.094,x+sign*.34,H,z);
    for(let i=0;i<23;i++){
      const a=i*TAU/23;
      xCyl(rails,brightGold,.009,.08,x+sign*.341,H+.089*Math.cos(a),z+.089*Math.sin(a),6);
    }
    zCyl(rails,titanium,.051,.62,x,H,-.495);
    zCyl(rails,brass,.079,.18,x,H,-.414);
    box(rails,graphite,.156,.144,.163,x,H,-.292,.023);
    xRing(rails,rubber,.258,.024,x,H,0);
    xRing(rails,steel,.29,.037,x,H,0);
    for(const d of [-1,1])xRing(rails,chrome,.283,.02,x+.046*d,H,0);
    box(rails,nickel,.16,.128,.109,x,H-.05,.31,.023);
    zCyl(rails,brass,.042,.072,x,H-.05,.37,8);
    zCyl(rails,black,.018,.074,x,H-.05,.371,6);
    weld(rails);
  }
  const chamber=tagged('tube','硬质玻璃管',0,H,0);
  // Clear shell with fused rims, etched scale and fine linear reflections.
  latheX(chamber,glass,[[.215,-1.97],[.248,-1.97],[.25,-1.94],[.25,1.94],[.248,1.97],[.215,1.97],[.215,-1.97]],0,0,0);
  for(const [a,w,mt] of [[.69,.009,white],[.54,.004,ice],[-.95,.006,ice],[2.6,.009,ice]]) {
    xCyl(chamber,mt,w,3.63,0,.249*Math.sin(a),.249*Math.cos(a),8);
  }
  for(let i=-10;i<=10;i++) {
    const g=new T.TorusGeometry(.251,.004,4,8,i%5?.13:.29);
    const o=mesh(chamber,g,ceramic,i*.102,0,0);o.rotation.y=-P/2;o.rotation.x=-.17;
  }
  const stopper=[];
  for(const s of [-1,1]){
    xRing(chamber,glass,.246,.018,1.95*s,0,0);
    const b=group(chamber,s*1.94,0,0);
    stopper.push(b);b.rotation.z=-s*P/2;
    lathe(b,rubber,[[.055,-.132],[.20,-.132],[.216,-.114],[.219,.03],[.265,.035],[.265,.123],[.248,.14],[.06,.14]]);
    cyl(b,copper,.268,.268,.043,0,.084,0);
    cyl(b,brass,.116,.126,.064,0,.16,0,8);
    cyl(b,nickel,.068,.081,.12,0,.23,0);
    for(let i=0;i<4;i++)ring(b,chrome,.066,.009,0,.192+i*.025,0);
    weld(b);
  }
  weld(chamber);
  const oxide=mat(0xb34b28,.04,.93);
  const rawCol=new T.Color(0xb4411c), ironCol=new T.Color(0x272c30);
  function pile(parent,material,x,y,z,sx,sy,sz){
    const g=group(parent,x,y,z);
    const dune=new T.SphereGeometry(1,42,19);
    const p=dune.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      p.setXYZ(i,a*(.98+.035*random()),(b<0?b*.1:b*(1-.43*Math.abs(a))+random()*.11)+c*c*.36,c);
    }
    dune.computeVertexNormals();
    mesh(g,dune,material).scale.set(sx,sy,sz);
    for(let i=0;i<105;i++){
      const a=random()*2-1,b=random()*2-1;
      if(a*a+b*b>1) continue;
      const d=Math.sqrt(1-a*a-b*b)*(1-.4*Math.abs(a));
      const m=mesh(g,new T.IcosahedronGeometry(.009+random()*.015,0),material,a*sx,(d+b*b*.36)*sy,b*sz);
      m.rotation.set(random()*4,random()*3,random()*8);
    }
    weld(g);return g;
  }
  const solid=pile(chamber,oxide,0,-.191,0,.49,.12,.128);
  const ember=glow(chamber,0xff4212,1.18,0,0,-.08,.015);
  const tubeLight=lampLight(chamber,0xff5316,2,0,-.25,.07);
  const fracture=group(chamber,0,0,0);
  for(let i=0;i<10;i++){
    const pts=[]; for(let j=0;j<8;j++){
      const a=i*TAU/10+j*.076;
      pts.push([.46+(random()-.5)*.18,.255*Math.sin(a),.255*Math.cos(a)]);
    }
    pipe(fracture,ceramic,pts,.006,10,6);
  }
  weld(fracture);
  // A brass spirit blowtorch on a jack with linked scissor arms.
  const jack=tagged('torch','酒精喷灯 · 升降台');
  shadow(root,0,0,1.94,1.62);
  for(let k of [.09,.53]){
    box(jack,k<.5?black:nickel,1.32,.116,1.03,0,k,0,.029);
    box(jack,k<.5?nickel:black,1.27,.024,1,0,k+.066,0,.009);
  }
  for(let side of [-1,1]){
    for(let i of [-1,1]){
      cyl(jack,rubber,.092,.092,.067,side*.51,.032,i*.38,18);
      const x=box(jack,i<0?steel:graphite,1.135,.083,.045,0,.309,side*(.39+i*.038),.014);
      x.rotation.z=i*.329;
      for(let d of [-1,1])zCyl(jack,brass,.034,.032,d*.48,.31+i*.16*d,side*.46,8);
    }
    zCyl(jack,chrome,.068,.132,0,.309,side*.407);
    zCyl(jack,brass,.043,.028,0,.309,side*.482,6);
  }
  xCyl(jack,nickel,.04,1.43,0,.31,0,20);
  xCyl(jack,graphite,.116,.13,.736,.31,0);
  xCyl(jack,copper,.094,.025,.806,.31,0);
  const burner=K.free?tagged('torch','酒精喷灯'):jack;
  if(K.free)weld(jack);
  lathe(burner,brass,[[0,.607],[.351,.607],[.37,.633],[.37,.7],[.392,.728],[.393,.881],[.381,.918],[.33,.956],[.122,.989],[.11,1.02],[.094,1.03],[.094,1.09],[0,1.09]]);
  for(let k of [.646,.668,.904])ring(burner,copper,k>.8?.384:.372,.015,0,k,0);
  ring(burner,brightGold,.393,.013,0,.736,0);
  cyl(burner,graphite,.122,.13,.106,0,1.057,0,8);
  lathe(burner,copper,[[.076,1.103],[.077,1.26],[.104,1.297],[.127,1.31],[.127,1.438],[.143,1.46],[.139,1.482],[.091,1.482],[.091,1.41]]);
  cyl(burner,black,.09,.09,.045,0,1.433,0);
  for(let i=0;i<14;i++){
    const a=TAU*i/14;
    const o=box(burner,black,.022,.079,.012,.127*Math.sin(a),1.371,.127*Math.cos(a));o.rotation.y=a;
  }
  for(let y of [1.303,1.463,1.481])ring(burner,brass,y<1.4?.121:.138,.01,0,y,0);
  pipe(burner,brightGold,[[.079,1.28,0],[.236,1.263,0],[.285,1.221,0],[.286,.938,0]],.033,26,10);
  cyl(burner,brass,.065,.078,.112,.286,.98,0,8);
  rod(burner,chrome,[-.053,1.066,0],[-.456,1.123,.125],.031);
  xCyl(burner,rubber,.088,.107,-.455,1.121,.132).rotation.y=.26;
  xCyl(burner,copper,.06,.028,-.516,1.121,.148);
  wrap(burner,tex(512,76,(c,w,h)=>{
    c.fillStyle='#26252b';c.fillRect(0,0,w,h);c.fillStyle='#f7c976';c.textAlign='center';c.font='bold 46px Arial';c.fillText('OK  LAB    /    S-07',256,53);
  }),.394,.121,.821,1.87,.26);
  weld(burner);
  const heatFlame=flame(burner,0,1.478,0,.154,.685,false);
  const coreFlame=flame(burner,0,1.48,0,.113,.406,true);
  // Gas bottle, axial valve and moving dial.
  const co=tagged('gas','一氧化碳 · 减压阀',-3.54,0,-.67);
  shadow(root,-3.54,-.67,1.88,1.78);
  lathe(co,enamel,[[0,.036],[.462,.036],[.524,.071],[.55,.157],[.55,1.719],[.544,1.803],[.503,1.898],[.43,1.968],[.325,2.018],[.219,2.039],[.181,2.055],[.18,2.136],[0,2.136]]);
  for(let k of [.084,.179,1.682])ring(co,black,.541,.027,0,k,0);
  for(let k of [.235,1.598])ring(co,jade,.55,.016,0,k,0);
  wrap(co,labelMap('一氧化碳','CO','CARBON MONOXIDE','#a34b24'),.551,.70,.988,2.23,.48);
  cyl(co,black,.212,.223,.086,0,2.111,0);
  cyl(co,brass,.119,.161,.172,0,2.225,0,8);
  box(co,brass,.342,.228,.292,0,2.346,0,.033);
  cyl(co,chrome,.061,.061,.202,0,2.552,0,20);
  cyl(co,nickel,.12,.129,.078,0,2.495,0,6);
  const wheel=group(co,0,2.704,0);
  ring(wheel,cherry,.266,.047);
  cyl(wheel,cherry,.082,.082,.075);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    rod(wheel,cherry,[0,0,0],[.272*Math.cos(a),0,.272*Math.sin(a)],.032,10);
    ball(wheel,cherry,.061,.261*Math.cos(a),0,.261*Math.sin(a));
  }
  cyl(wheel,steel,.047,.047,.035,0,.047,0,6); weld(wheel);
  xCyl(co,brass,.071,.53,.336,2.35,0);
  xCyl(co,nickel,.11,.112,.32,2.35,0,6);
  xCyl(co,chrome,.074,.204,.523,2.35,0);
  xCyl(co,brass,.099,.098,.613,2.35,0,8);
  for(let j=0;j<4;j++)xRing(co,steel,.074,.012,.72+j*.023,2.35,0);
  zCyl(co,brass,.08,.281,0,2.338,.245);
  const gauge=group(co,.025,2.414,.462); gauge.rotation.y=.45;gauge.rotation.x=-.21;
  zCyl(gauge,black,.297,.161,0,0,0,56);zRing(gauge,chrome,.279,.027,0,0,.082);
  const face=tex(512,512,(c,w,h)=>{
    c.translate(256,256);c.fillStyle='#eee9d8';c.fillRect(-256,-256,512,512);
    c.fillStyle='#23313a';c.textAlign='center';
    for(let j=0;j<=50;j++){
      c.save();c.rotate(-2.24+4.48*j/50);c.fillStyle=j>=40?'#a22a26':'#1c2323';
      c.fillRect(-2,-222,j%5?3:6,j%5?17:32);c.restore();
      if(j%10===0){const a=-2.24+4.48*j/50;c.font='700 36px Arial';c.fillText(j/10,157*Math.sin(a),-157*Math.cos(a)+11)}
    }
    c.font='bold 29px Arial';c.fillText('OK LAB',0,84);c.font='26px Arial';c.fillText('MPa',0,123);
  });
  mesh(gauge,new T.CircleGeometry(.269,60),mat(0xffffff,.02,.64,{map:face}),0,0,.086);
  const needle=group(gauge,0,0,.094);
  box(needle,cherry,.016,.267,.008,0,.074,0);zCyl(gauge,nickel,.032,.014,0,0,.102);
  zCyl(gauge,clear,.265,.008,0,0,.113,54);weld(gauge);weld(co);
  const supply=tagged('gas','进气导管');
  if(!K.free)pipe(supply,rubber,[[-2.91,2.35,-.67],[-2.576,2.34,-.63],[-2.48,2.27,-.42],[-2.43,H,-.07],[-2.18,H,0]],.067,56,18);
  const wash=tagged('wash','澄清石灰水 · 尾气检验',2.77,0,0);
  shadow(root,2.77,0,1.19,1.22);
  cyl(wash,rubber,.393,.41,.116,0,.064,0);
  cyl(wash,steel,.377,.398,.054,0,.123,0);
  cyl(wash,deep,.31,.344,.123,0,.205,0);
  ring(wash,chrome,.273,.028,0,.269,0);
  lathe(wash,glass,[[0,.17],[.101,.178],[.164,.219],[.213,.273],[.239,.346],[.24,.409],[.24,1.91],[.257,1.924],[.26,1.95],[.244,1.966],[.22,1.961],[.216,.398],[.188,.32],[.134,.25],[0,.218]]);
  ring(wash,glass,.238,.019,0,1.952,0);
  const washPlug=K.free?group(root,2.77,1.939,0):wash;
  cyl(washPlug,rubber,.227,.204,.237,0,K.free?0:1.939,0);
  ring(washPlug,brass,.218,.015,0,K.free?.081:2.02,0);
  for(let j=0;j<15;j++){
    const a=new T.TorusGeometry(.242,.005,4,8,j%5?.23:.56);
    const o=mesh(wash,a,ivory,0,.43+j*.091,0);o.rotation.x=P/2;o.rotation.z=-1.31;
  }
  const water=mat(0x79cbe7,.01,.155,{transparent:true,opacity:.46,envMapIntensity:1.32,depthWrite:false});
  const waterCol=water.color.clone(), cloudy=new T.Color('#fcfaf0');
  const fill=lathe(wash,water,[[0,.226],[.143,.262],[.189,.321],[.211,.407],[.213,1.08],[.207,1.1],[.174,1.085],[0,1.085]]);
  fill.renderOrder=-1;
  const meniscus=ring(wash,white,.202,.008,0,1.097,0);
  let agitation=0;
  for(let s of [-1,1])cyl(wash,ice,.009,.009,1.477,.189*s,1.112,.151,7);
  const bowl=tagged('wash','石灰水检验管 · 双孔塞');
  const inlet=[[2.18,H,0],[2.445,H,0],[2.62,2.18,0],[2.685,2.035,0],[2.685,1.531,0],[2.685,.39,0]];
  const outlet=[[2.86,1.662,0],[2.86,2.036,0],[2.937,2.19,0],[3.18,H,0],[3.62,H,0],[3.79,H,0]];
  if(!K.free)for(const path of [inlet,outlet]){
    pipe(bowl,tubeMat,path,.047,40,16);
    pipe(bowl,white,path.map(([x,y,z])=>[x-.013,y+.012,z+.043]),.006,40,6);
  }
  weld(wash);
  // Dimensions are local to the vessel. The bore starts above the rounded base
  // and stays inside the glass, including when the wash bottle is nearly empty.
  K.liquid?.(fill,{
    kind:'lime',radius:.211,bottom:()=>.229,level:()=>meniscus.position.y,ceiling:1.808,
    rim:meniscus,agitation:()=>agitation,
    profile:[[.229,.038],[.251,.126],[.321,.182],[.400,.211],[1.808,.211]]
  });
  const backflow=pipe(bowl,mat(0xb3e1eb,.15,.21),inlet.slice().reverse().concat([[1.55,H,0],[.49,H,0]]),.041,52,12);
  const returnCount=backflow.geometry.index.count;
  const air=[];
  for(let n=0;n<10;n++){
    const b=ball(wash,clear,.016+random()*.022,-.072,.396,.014);
    b.renderOrder=2; air.push(b);
  }
  const lamp=tagged('lamp','酒精灯 · 尾气处理',3.785,0,0);
  shadow(root,3.785,0,1.34,1.32);
  lathe(lamp,graphite,[[0,.016],[.486,.016],[.486,.094],[.441,.129],[.323,.143],[.213,.208],[.171,.284],[.171,.738],[.26,.814],[.47,.861],[.47,.917],[0,.917]]);
  for(const y of [.106,.231,.769,.915])ring(lamp,copper,y===.106?.461:y===.915?.451:.213,.017,0,y,0);
  cyl(lamp,steel,.415,.416,.035,0,.936,0);
  lathe(lamp,glass,[[.015,.956],[.264,.956],[.33,.994],[.361,1.107],[.393,1.29],[.381,1.364],[.32,1.444],[.123,1.561],[.124,1.622],[.094,1.622],[.093,1.556],[.298,1.421],[.356,1.318],[.312,1.061],[.235,.999],[0,.999]]);
  const ethanol=mat(0xeebf77,.04,.134,{transparent:true,depthWrite:false,opacity:.51});
  const fuel=lathe(lamp,ethanol,[[0,1.003],[.293,1.034],[.344,1.26],[0,1.26]]);
  const fuelRing=ring(lamp,ice,.352,.009,0,1.26,0);
  pipe(lamp,ivory,[[0,1.697,0],[0,1.465,0],[-.024,1.181,0],[-.137,1.044,0]],.036,18,10);
  cyl(lamp,brass,.127,.134,.069,0,1.597,0);ring(lamp,chrome,.117,.015,0,1.63,0);
  weld(lamp);
  K.liquid?.(fuel,{
    kind:'fuel',radius:.349,bottom:()=>1.006,level:()=>1.26,ceiling:1.535,rim:fuelRing,
    profile:[[1.006,.233],[1.061,.304],[1.26,.338],[1.318,.349],[1.42,.289],[1.535,.113]]
  });
  const lampCover=lathe(lamp,steel,[[.136,0],[.151,0],[.149,.16],[.113,.208],[.071,.233],[0,.24]]);
  const exhaust=flame(lamp,0,1.67,0,.119,.66,false), blueOut=flame(lamp,.012,H,0,.079,.366,true);
  // Amber reagent bottles. Both labels follow the cylinder instead of facing the camera.
  function bottle(name,color,x,z,r,h,label,angle){
    const p=tagged(name,color,x,0,z);p.rotation.y=angle;
    shadow(root,x,z,r*3.25,r*3.1);
    const body=[[0,.014],[r*.78,.014],[r*.976,.044],[r,.084],[r,h*.635],[r*.97,h*.691],[r*.842,h*.737],[r*.595,h*.77],[r*.52,h*.797],[r*.52,h*.868]];
    let registerContents;
    if(name==='lime'){
      // Keep an open, rolled glass neck and a clear band above the label.
      lathe(p,glass,body.concat([[r*.466,.868*h],[r*.461,.796*h],[r*.524,.757*h],[r*.78,.718*h],[r*.90,.671*h],[r*.931,.627*h],[r*.931,.091],[r*.77,.054],[0,.054]]));
      ring(p,deep,r*.979,.012,0,.067,0);
      ring(p,glass,r*.5,.011,0,h*.868,0);
      const solution=mat(0x52bebc,.04,.14,{opacity:.59,transparent:true,depthWrite:false,envMapIntensity:1.18});
      const reserve=lathe(p,solution,[[0,.06],[r*.744,.06],[r*.913,.096],[r*.913,h*.62],[0,h*.62]]);
      const edge=ring(p,ice,r*.901,.005,0,h*.62,0);
      reserve.renderOrder=-1;
      registerContents=()=>K.liquid?.(reserve,{
        kind:'lime',radius:r*.913,bottom:()=>.06,level:()=>h*.62,ceiling:h*.827,rim:edge,
        profile:[[.06,r*.744],[.096,r*.913],[.627*h,r*.913],[.67*h,r*.882],[.718*h,r*.76],[.757*h,r*.509],[.796*h,r*.449],[.827*h,r*.449]]
      });
    }else lathe(p,amber,body.concat([[0,h*.868]]));
    ring(p,name==='sample'?copper:nickel,r*.535,.017,0,h*.807,0);
    const cap=group(p,0,h*.869,0);
    cyl(cap,black,r*.639,r*.639,h*.16);strips(cap,graphite,r*.64,h*.127,0,0,0,48,.012);
    cyl(cap,name==='sample'?cherry:enamel,r*.612,r*.643,.036,0,h*.087,0);
    ring(cap,titanium,r*.599,.011,0,h*.095,0);
    wrap(p,label,r+.0015,h*.399,h*(name==='lime'?.325:.388),2.35,0);weld(cap);weld(p);
    registerContents?.();
    return cap;
  }
  const lid=bottle('sample','红棕色氧化铁',-2.44,.82,.371,1.31,labelMap('氧化铁','Fe₂O₃','IRON (III) OXIDE','#ac4624'),.45);
  const limeLid=bottle('lime','澄清石灰水',1.98,1.028,.308,1.01,labelMap('澄清石灰水','Ca(OH)₂','LIMEWATER','#0b766e'),.106);
  const spoon=tagged('sample','药匙 · 氧化铁粉末',-1.17,.071,1.28);
  box(spoon,steel,1.22,.019,.081,-.116,0,0,.008);
  box(spoon,ivory,.563,.044,.152,-.545,0,0,.019);
  for(let i=0;i<4;i++)box(spoon,copper,.013,.046,.157,-.363-.036*i,0,0);
  const cup=ball(spoon,chrome,.152,.58,0,0);
  cup.scale.set(1.31,.255,.75);
  const sampling=pile(spoon,mat(0x9b3118,.04,.86),.572,.028,0,.126,.047,.079);
  weld(spoon);
  spoon.rotation.y=-.21;
  const dish=tagged('sample','药匙托盘',-1.153,.008,1.276);
  dish.rotation.y=-.21;
  box(dish,nickel,1.84,.027,.494,0,.012,0,.012);
  for(let k of [-1,1]){
    box(dish,chrome,1.837,.044,.035,0,.039,k*.23,.016);
    box(dish,chrome,.036,.044,.444,k*.902,.039,0,.016);
  }
  shadow(root,-1.153,1.276,2.41,.92);weld(dish);
  if(K.free)return chemistrySandbox();
  const plan=[
    ['检查气密性','tube','点击硬质玻璃管，检查连接处和装置气密性。','模拟检漏时，导管口有气泡冒出，装置气密性良好。'],
    ['加入氧化铁','sample','点击左侧棕色试剂瓶或药匙，把氧化铁送入反应管。','反应物为红棕色氧化铁粉末。'],
    ['加入石灰水','lime','点击右侧石灰水瓶，在试管内加入澄清石灰水。','用澄清石灰水检验二氧化碳。'],
    ['处理尾气','lamp','点击最右侧酒精灯，准备处理未反应的一氧化碳。','点燃酒精灯预备处理有毒尾气。'],
    ['通入一氧化碳','gas','点击气瓶的红色阀门，观察气泡，先排出装置中的空气。','先通入一氧化碳排尽空气，再加热。'],
    ['高温加热','torch','点击中央喷灯，观察反应管内粉末的变化。','高温下，红棕色粉末逐渐变黑。'],
    ['检验生成物','wash','点击右侧检验管，观察石灰水的颜色和透明度。','石灰水变浑浊，说明反应生成了二氧化碳。'],
    ['停止加热','torch','点击喷灯停止加热，保持一氧化碳流动。','停止加热后继续通气，防止铁在高温下重新氧化。'],
    ['冷却装置','tube','点击反应管，观察冷却过程，保持通气。','硬质玻璃管已冷却，可以停止通气。'],
    ['关闭气源','gas','点击左侧气瓶阀门，停止通入一氧化碳。','关闭气源，导管内气泡消失。'],
    ['盖灭酒精灯','lamp','点击右侧酒精灯，盖灭火焰，完成实验。','一氧化碳将氧化铁还原为铁，反应生成二氧化碳。']
  ];
  const steps=plan.map(a=>a[0]);
  let i=0,age=0,hot=0,reduced=0,cloud=0,failed=false,strength=.74,gas=0,light=0,sample=0,liquid=0,cover=0;
  const reset=()=>{
    i=age=hot=reduced=cloud=gas=light=sample=liquid=cover=0;failed=false;strength=.74;tick(0,0);
  };
  function next(){
    if(failed){reset();return}
    if(i>=plan.length)return;
    note(plan[i][3]);
    i++;age=0;
    if(i===1)toast('连接良好，装置通过气密性检查');
    if(i===5)toast('先排尽空气，再加热');
    if(i===7)toast('石灰水变浑浊，检出了二氧化碳');
    if(i===8)toast('继续通气，防止铁在高温下重新氧化');
    if(i===9)hot=0;
  }
  function view(){
    const done=i>=plan.length;
    return {
      i,done,focus:done||failed?null:plan[i][1],failed,
      hint:failed?'装置尚未冷却，提前停气可能造成倒吸和玻璃管破裂。请重置后重试。':done?'红棕色氧化铁还原成黑色铁粉，石灰水变浑浊。':plan[i][2],
      stats:[
        ['气源',failed?'已切断':i>=5&&i<10?'通气中':'关闭'],
        ['反应管',failed?'破裂':i<2?'待装样':i<6?'红棕色':i===6&&reduced<.85?'变暗中':'黑色'],
        ['石灰水',i<3?'待添加':i<6?'澄清':i===6&&cloud<.8?'变浑浊':'浑浊'],
        ['温度',i===8?'冷却中':i===6||i===7?'高温':'室温']
      ],
      slider:!failed&&(i===6||i===7)?{name:'喷灯火力',value:strength,text:Math.round(strength*100)+'%'}:null
    };
  }
  function pick(id){
    if(failed){toast('实验已中止，重置后可重新操作');return}
    if(i>=plan.length)return;
    if(plan[i][1]===id||id==='wash'&&i===2){next();return}
    if(id==='gas'&&i>=6&&i<9){
      failed=true;age=0;toast('操作错误！提前停止通气，石灰水发生倒吸。');
      note('冷却前断气，可能导致液体倒吸、玻璃管破裂。');return;
    }
    if(id==='torch'&&i<5){toast('一氧化碳和空气混合加热有危险，请先排尽空气。');return}
    if(id==='lamp'&&i>=5&&i<10){toast('尾气中有一氧化碳，不能提前熄灭酒精灯。');return}
    toast(plan[i][2]);
  }
  function tick(dt,t){
    const d=Math.max(0,dt||0);age+=d;
    const gasOn=!failed&&i>=5&&i<10,burn=!failed&&(i===6||i===7),lit=!failed&&i>=4&&i<11;
    const f=timeScale(d,4.6);
    gas+=((gasOn?1:0)-gas)*f;light+=((lit?1:0)-light)*timeScale(d,8);
    cover+=((lit?1:0)-cover)*timeScale(d,6.2);
    if(i===9)hot=0;else hot+=((burn?.68+strength*.32:0)-hot)*timeScale(d,burn?2.1:1.5);
    if(!failed){
      sample+=((i>=2?1:0)-sample)*timeScale(d,i===2?1.33:7);
      liquid+=((i>=3?1:0)-liquid)*timeScale(d,3.7);
      if(i===6)reduced=clamp(reduced+d*(.26+.31*strength));
      if(i>6)reduced=1;
      cloud+=(clamp((reduced-.06)*1.44)-cloud)*timeScale(d,3.0);
    }
    const capUp=i===2?smooth(age*3)*smooth((2.36-age)*1.97):0;
    lid.position.y=1.31*.869+.40*capUp;lid.rotation.y=capUp*5;lid.position.x=-.55*capUp;
    const limeUp=i===3?smooth(age*4)*smooth((2.22-age)*1.82):0;
    limeLid.position.y=1.01*.869+.317*limeUp;limeLid.rotation.y=limeUp*5;limeLid.position.x=-.42*limeUp;
    const lift=i===2?smooth(age/.59)*smooth((2.77-age)/.54):0;
    const slide=i===2?smooth((age-.59)/.66)*smooth((2.23-age)/.68):0;
    spoon.position.set(-1.17-1.647*lift+2.237*slide,.071+2.182*lift,1.28*(1-lift));
    spoon.rotation.y=-.21*(1-lift);spoon.rotation.x=lift*smooth((age-1.2)*3.56)*P;
    sampling.visible=i<2||i===2&&age<1.40;
    stopper[0].position.set(-1.94-.22*lift,-.48*lift,-.18*lift);
    supply.visible=lift<.06;
    solid.visible=sample>.025;solid.scale.setScalar(Math.max(.001,i===2?smooth((age-1.34)*4.5):sample));
    oxide.color.copy(rawCol).lerp(ironCol,reduced);
    oxide.metalness=.02+.36*reduced;oxide.roughness=.96-.4*reduced;
    oxide.emissive.setHex(0xbf3106);oxide.emissiveIntensity=.15*hot*(1-reduced);
    ember.material.opacity=.22*hot;tubeLight.intensity=hot*.383;
    wheel.rotation.y=-gas*P*1.5;
    needle.rotation.z=2.21-gas*1.63+.023*gas*Math.sin(10*t);
    const rate=light*smooth(cover*2.22-.47);
    lampCover.position.set(-.143*cover,1.566-1.553*cover+.49*Math.sin(P*cover),.82*cover);
    exhaust(t,rate);blueOut(t+.38,lit?gas:0);heatFlame(t,burn?.65+.43*strength:0);coreFlame(t+.16,burn?.36+.49*strength:0);
    const check=i===1?smooth(age*4)*smooth((2.76-age)*2):0;
    const volume=Math.max(check*.69,liquid)*(failed?1-.44*smooth(age*1.45):1);
    fill.visible=volume>.003;
    meniscus.visible=!K.liquid&&fill.visible;
    agitation=volume>.22?clamp(Math.max(gas,check)):0;
    fill.scale.y=Math.max(volume,.001);fill.position.y=.229*(1-volume);
    meniscus.position.y=.229+.868*volume;
    water.color.copy(waterCol).lerp(cloudy,cloud);
    water.opacity=.57+cloud*.39;water.roughness=.14+cloud*.54;
    air.forEach((b,k)=>{
      const f=(t*(.73+k*.023)+k*.35)%1;
      b.visible=gas+check>.09&&volume>.22;
      b.position.set(-.081+.035*Math.sin(k+t*4.9+f*3),.402+f*(meniscus.position.y-.421),.036*Math.sin(k*3+f*8));
    });
    fracture.visible=failed&&age>.54;
    backflow.visible=failed;
    if(failed)backflow.geometry.setDrawRange(0,6*Math.floor(returnCount*smooth(age/.54)/6));
  }
  reset();
  return {steps,view,next,pick,reset,tick,slider(v){strength=clamp(v)}};
  function chemistrySandbox(){
    // All movable pivots are siblings in bench coordinates. A mounted part follows
    // its socket only while attached, so the user can still grab it directly.
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const pos=(o,x=0,y=0,z=0)=>V(x,y,z).applyQuaternion(o.quaternion).add(o.position);
    const local=(o,p)=>p.clone().sub(o.position).applyQuaternion(o.quaternion.clone().invert());
    function pivot(o,x,y,z){
      const a=group(root,x,y,z);
      delete o.userData.pick;delete o.userData.label;
      a.attach(o);return a;
    }
    const parts=[],objects={},byId={},sockets={},mounted={};
    function part(id,name,obj,options={}){
      tag(obj,id,name);
      const p={id,name,obj,...options};
      parts.push(p);objects[id]=obj;byId[id]=p;
      return obj;
    }
    const railL=part('railL','左铁架台',pivot(stands[0],-1.38,0,-.42),{size:[.99,1.39],height:3.44});
    const railR=part('railR','右铁架台',pivot(stands[1],1.38,0,-.42),{size:[.99,1.39],height:3.44});
    const leftPlug=pivot(stopper[0],-1.94,H,0),rightPlug=pivot(stopper[1],1.94,H,0);
    part('tube','硬质玻璃管',chamber,{size:[3.96,.5],floor:.259,height:.5,overlap:true});
    part('plugL','进气橡皮塞',leftPlug,{floor:.27,radius:.26,overlap:true});
    part('plugR','出气橡皮塞',rightPlug,{floor:.27,radius:.26,overlap:true});
    part('jack','螺旋升降台',jack,{size:[1.36,1.06],height:.605});
    const head=part('torch','酒精喷灯',pivot(burner,0,.607,0),{radius:.397,height:.88,overlap:true});
    part('gas','一氧化碳气瓶',co,{radius:.57,height:2.76});
    tag(wheel,'valve','气瓶阀门');
    part('wash','检验试管',wash,{radius:.411,height:1.97});
    part('washPlug','双孔塞与尾气管',washPlug,{overlap:true,floor:1.56,height:1.96,radius:.36});
    pipe(washPlug,tubeMat,[[.09,-.277,0],[.09,.098,0],[.167,.251,0],[.41,.301,0],[.85,.301,0],[1.02,.301,0]],.047,42,16);
    pipe(washPlug,tubeMat,[[-.085,.197,0],[-.085,.031,0],[-.085,-.36,0],[-.085,-1.549,0]],.047,24,16);
    pipe(washPlug,white,[[.076,-.277,.04],[.076,.098,.04],[.153,.251,.04],[.396,.301,.04],[.836,.301,.04],[1.02,.301,.04]],.006,32,6);
    pipe(washPlug,white,[[-.097,.197,.04],[-.097,.031,.04],[-.097,-.36,.04],[-.097,-1.549,.04]],.006,16,6);
    const flare=flame(washPlug,1.02,.301,0,.08,.402,true);
    const cap=pivot(lampCover,3.785,0,0);
    part('lamp','尾气酒精灯',lamp,{radius:.48,height:1.71});
    cap.position.y=1.566;
    part('lampLid','酒精灯帽',cap,{radius:.16,height:.24,overlap:true});
    const ironJar=lid.parent, limeJar=limeLid.parent;
    part('sample','氧化铁试剂瓶',ironJar,{radius:.37,height:1.15});
    part('lime','石灰水试剂瓶',limeJar,{radius:.308,height:.89});
    root.attach(lid);root.attach(limeLid);
    part('ironLid','氧化铁瓶盖',lid,{floor:.106,radius:.237,overlap:true});
    part('limeLid','石灰水瓶盖',limeLid,{floor:.082,radius:.197,overlap:true});
    part('dish','不锈钢托盘',dish,{size:[1.84,.495],floor:.008,height:.07});
    part('spoon','药匙',spoon,{size:[1.64,.21],overlap:true,floor:.041,height:.08});
    function socket(id,anchor,x,y,z){
      sockets[id]={anchor,point:V(x,y,z)};
    }
    socket('plugL',chamber,-1.94,0,0); socket('plugR',chamber,1.94,0,0);
    socket('ironLid',ironJar,0,1.31*.869,0);socket('limeLid',limeJar,0,1.01*.869,0);
    socket('washPlug',wash,0,1.939,0);socket('lampLid',lamp,0,1.566,0);
    socket('torch',jack,0,.607,0);socket('spoon',dish,-.017,.063,0);
    const anchorPoint=id=>sockets[id].point.clone().applyQuaternion(sockets[id].anchor.quaternion).add(sockets[id].anchor.position);
    function dock(id){
      const s=sockets[id], obj=objects[id];
      mounted[id]=true;obj.position.copy(anchorPoint(id));obj.quaternion.copy(s.anchor.quaternion);
      if(id==='lampLid'&&state)state.lamp=false;
    }
    function removeCap(id,side=1){
      if(!mounted[id])return;
      const obj=objects[id],s=sockets[id];
      mounted[id]=false;
      obj.position.copy(pos(s.anchor,side*.51,0,.67));obj.position.y=byId[id].floor||.014;
      obj.position.x=Math.max(-6.66,Math.min(6.66,obj.position.x));
      obj.position.z=Math.max(-3,Math.min(3.03,obj.position.z));
    }
    const endGas=()=>pos(co,.759,2.35,0);
    const endIn=()=>pos(leftPlug,-.267,0,0);
    const endOut=()=>pos(rightPlug,.267,0,0);
    const endWash=()=>pos(washPlug,-.085,.197,0);
    // Hose middle grips are movable. Each end disconnects if the available length is exceeded.
    const hoses=[];
    function hose(id,name,p,a,b,m,width,limit){
      p.position.copy(a().lerp(b(),.5)); p.position.y-=.054;
      part(id,name,p,{radius:.156,height:.14,floor:.098,overlap:true,shadow:false});
      const sleeve=group(p);
      xCyl(sleeve,black,width*1.26,.139,0,0,0,24);
      for(const s of [-1,1])xRing(sleeve,brass,width*1.21,.009,.052*s,0,0);
      const skin=pipe(root,m,[[0,0,0],[.5,0,0],[1,0,0]],width,40,10);
      tag(skin,id,name);
      const item={id,name,p,a,b,skin,width,limit,sleeve,ends:[true,true],bend:false,cache:[]};
      hoses.push(item);return item;
    }
    const inHose=hose('hoseIn','进气软管',supply,endGas,endIn,rubber,.057,2.34);
    root.attach(backflow); backflow.visible=false;
    const outHose=hose('hoseOut','检验导管',bowl,endOut,endWash,tubeMat,.046,1.91);
    const setShape=(obj,points,w,n=40)=>{
      const path=new T.CatmullRomCurve3(points);
      const geo=new T.TubeGeometry(path,n,w,10,false);
      obj.geometry.dispose();obj.geometry=geo;
    };
    const dirX=V(1,0,0);
    function redraw(h,quiet=false){
      let a=h.a(),b=h.b(),mid=h.p.position;
      if(!h.bend&&h.ends[0]&&h.ends[1]){
        mid.copy(a).lerp(b,.5);mid.y=Math.max(.08,mid.y-Math.min(.26,.09*a.distanceTo(b)));
        if(a.distanceTo(b)>h.limit){
          h.ends[1]=false;h.bend=true;
          mid.copy(a).lerp(b,.275);
          if(!quiet)toast(h.name+'拉伸过度，接头已脱开');
        }
      }
      const ir=h.ends.slice();
      if(h.bend&&a.distanceTo(mid)>h.limit*.72)h.ends[0]=false;
      if(h.bend&&b.distanceTo(mid)>h.limit*.72)h.ends[1]=false;
      if(!quiet&&ir.some((v,k)=>v!==h.ends[k]))toast(h.name+'已从接头脱开');
      const axis=dirX.clone().applyQuaternion(h.p.quaternion);
      if(!h.ends[0])a=mid.clone().addScaledVector(axis,-.41);
      if(!h.ends[1])b=mid.clone().addScaledVector(axis,.41);
      const pts=[...a.toArray(),...b.toArray(),...mid.toArray()];
      if(pts.every((v,j)=>Math.abs(h.cache[j]-v)<.0002))return;
      h.cache=pts;
      const tangent=b.clone().sub(a).normalize(); if(!tangent.lengthSq())tangent.copy(dirX);
      h.sleeve.quaternion.copy(h.p.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(dirX,tangent));
      const P=[a,a.clone().lerp(mid,.31),mid.clone(),mid.clone().lerp(b,.66),b];
      if(h===outHose&&h.ends[1])P[3].y+=.064;
      setShape(h.skin,P,h.width);
      if(h===outHose){
        const reverse=[pos(washPlug,-.085,-1.54,0),pos(washPlug,-.085,0,0),...P.slice().reverse(),pos(chamber,1.73,0,0),pos(chamber,.49,0,0)];
        setShape(backflow,reverse,.033,50);
      }
    }
    function reconnect(h,quiet=false){
      if(h.a().distanceTo(h.b())>h.limit){
        if(!quiet)toast(h.name+'长度不足，先将两端仪器靠近');
        return false;
      }
      h.ends=[true,true];h.bend=false;h.p.quaternion.identity();h.cache=[];redraw(h,true);return true;
    }
    function supports(){
      const a=pos(railL,0,H,.42),b=pos(railR,0,H,.42);
      return [a,b];
    }
    function mountGlass(){
      const [a,b]=supports();
      const dist=a.distanceTo(b);
      if(dist<1.02||dist>3.5||Math.abs(a.y-b.y)>.25){toast('两夹具需要等高，间距应小于反应管长度');return false}
      chamber.position.copy(a).lerp(b,.5);
      chamber.rotation.set(0,Math.atan2(a.z-b.z,b.x-a.x),0);
      railL.quaternion.copy(chamber.quaternion);railR.quaternion.copy(chamber.quaternion);
      [railL,railR].forEach((r,k)=>r.position.copy(k?b:a).sub(V(0,H,.42).applyQuaternion(r.quaternion)));
      state.drop=false;state.velocity=0;return true;
    }
    function clamped(){
      return supports().filter(p=>{
        const at=local(chamber,p);
        return Math.abs(at.x)<1.82&&Math.hypot(at.z,at.y)<.12;
      }).length;
    }
    function alignTorch(){
      const floor=chamber.position.y-H;
      if(floor<-.15){toast('反应管位置太低，先架到夹具上');return}
      jack.position.set(chamber.position.x,Math.max(0,floor),chamber.position.z);
      jack.quaternion.copy(chamber.quaternion);dock('torch');
    }
    function aimLamp(){
      const posOut=pos(washPlug,1.02,.301,0);
      if(posOut.y<1.76){toast('尾气管位置过低，先装好双孔塞');return}
      lamp.position.set(posOut.x,Math.max(0,posOut.y-H),posOut.z);
    }
    const connected=h=>h.ends[0]&&h.ends[1];
    function sync(quiet=false){
      for(const id in sockets)if(mounted[id])dock(id);
      hoses.forEach(h=>redraw(h,quiet));
    }
    let state;
    function resetMode(){
      state={
        loaded:0,scoop:true,lime:0,milk:0,valve:false,torch:false,lamp:false,power:.78,rate:.8,
        warmth:0,reduced:0,purge:0,flow:0,cracked:false,leak:false,back:0,burn:0,volume:0,
        tail:0,warning:'',check:0,jack:1,drop:false,velocity:0,flowTime:0,seen:new Set,
        displayPowder:0,gasPhase:0
      };
      for(const id of Object.keys(sockets))dock(id);
      for(const h of hoses){h.ends=[true,true];h.bend=false;h.cache=[]}
      jack.scale.y=1;sockets.torch.point.y=.607;
      sync(true);run(0,0);
    }
    function message(text){note(text);toast(text)}
    function once(k,text){if(!state.seen.has(k)){state.seen.add(k);message(text)}}
    function load(){
      const s=state;
      if(s.cracked)return toast('反应管已破裂，请先更换');
      if(s.warmth>.09||s.valve)return toast('反应管仍热或气源未关闭，不能打开管塞装样');
      if(s.loaded>=3)return toast('粉末已装满，请先清空反应管');
      if(!s.scoop){s.scoop=true;removeCap('ironLid',-1)}
      s.reduced*=s.loaded/(s.loaded+1);s.loaded++;s.scoop=false;
      s.seen.delete('chem');s.seen.delete('change');s.purge=0;
      message('已装入氧化铁粉末，共 '+s.loaded+' 匙');
    }
    function pour(){
      if(state.lime>=1.42)return toast('石灰水已满，请先倒空试管');
      removeCap('limeLid',-1);
      const v=state.lime;state.lime=Math.min(v+.84,1.48);
      state.milk*=v/state.lime;state.seen.delete('milk');
      message('已将澄清石灰水加入检验试管');
    }
    function inspect(){
      const s=state;
      if(s.cracked||!mounted.plugL||!mounted.plugR||!connected(inHose)||!connected(outHose)||!mounted.washPlug)
        return message('气路未密封，请检查管塞和软管接头');
      s.check=2.2;message('模拟检漏通过，接头和管塞均密合');
    }
    function reconnectAll(){
      ['plugL','plugR','washPlug'].forEach(dock);
      const a=reconnect(inHose),b=reconnect(outHose);
      if(a&&b)toast('两端橡皮塞和气路已接好');
    }
    function act(key,id){
      const s=state, h=hoses.find(o=>o.id===id);
      switch(key){
        case 'load':load();break;
        case 'scoop':removeCap('ironLid',-1);s.scoop=true;toast('药匙已取样，可拖至硬质玻璃管');break;
        case 'pour':pour();break;
        case 'empty':
          if(s.valve||s.warmth>.09)return toast('反应管在通气或尚未冷却，无法清理');
          s.loaded=0;s.reduced=0;s.purge=0;s.cracked=false;s.back=0;toast('已换上干净的反应管');break;
        case 'drain':s.lime=0;s.milk=0;toast('已清空检验试管');break;
        case 'valve':
          s.valve=!s.valve;
          if(!s.valve&&s.warmth>.23&&s.lime>.24&&mounted.washPlug&&mounted.plugR&&connected(outHose)&&s.purge>.32){
            s.back=.001;s.torch=false;message('热管中气体冷却收缩，石灰水发生倒吸');
          }else message(s.valve?'气瓶阀门已打开':'气瓶阀门已关闭');
          break;
        case 'torch':s.torch=!s.torch;message(s.torch?'已点燃喷灯，拖移或调节火力会改变加热效果':'已熄灭喷灯，反应管自然冷却');break;
        case 'lamp':
          if(s.lamp){dock('lampLid');message('已用灯帽盖灭酒精灯')}
          else{removeCap('lampLid',-1);s.lamp=true;message('酒精灯已点燃')}
          break;
        case 'check':inspect();break;
        case 'attach':reconnectAll();break;
        case 'hose':
          if(!h)return;
          if(connected(h)){
            h.ends=[false,false];h.bend=true;h.p.position.z+=.26;h.p.position.y=.104;
            toast(h.name+'已取下');
          }else if(reconnect(h))toast(h.name+'已接上');
          break;
        case 'cap':{
          const capId=({sample:'ironLid',lime:'limeLid',lamp:'lampLid',wash:'washPlug'})[id]||id;
          if(!sockets[capId])break;
          if(mounted[capId])removeCap(capId,capId==='plugR'?1:-1);else dock(capId);
          break;
        }
        case 'spoon':dock('spoon');break;
        case 'place':if(sockets[id])dock(id);break;
        case 'rails':if(mountGlass())toast('反应管已夹紧');break;
        case 'aim':alignTorch();break;
        case 'tail':aimLamp();break;
        case 'cool':s.torch=false;s.lamp=false;s.valve=false;toast('两处火焰和气源已关闭');break;
        case 'look':message('反应管约 '+temperature()+' ℃，还原程度 '+Math.round(s.reduced*100)+'%，'+liquidText());break;
        case 'ready':load();pour();break;
      }
      sync();paint(0,s.clock||0);
    }
    function temperature(){return Math.round(24+Math.max(0,state.warmth)*875)}
    function liquidText(){return state.lime<.12?'试管空':state.milk>.66?'石灰水浑浊':state.milk>.055?'开始浑浊':'石灰水澄清'}
    const capIds={sample:'ironLid',lime:'limeLid',lamp:'lampLid',wash:'washPlug'};
    const pct=n=>Math.round(n*100)+'%';
    function status(id){
      const s=state;
      const h=hoses.find(h=>id===h.id), capId=capIds[id]||id;
      const capButton=['cap',mounted[capId]?'取下盖塞':'装回盖塞'];
      const burnBtn=['torch',s.torch?'熄灭喷灯':'点燃喷灯'];
      const gasBtn=['valve',s.valve?'关闭阀门':'打开阀门'];
      const lampBtn=['lamp',s.lamp?'盖灭灯火':'点燃酒精灯'];
      const sampleBtn=['load',s.scoop?'装入粉末':'取样并装入'];
      const limeBtn=['pour','加入石灰水'];
      const mountBtn=['rails','夹紧反应管'];
      const joint=['attach','接好气路'];
      const center=['aim','对准反应管'];
      const test=['check','检查气密性'];
      const lampAim=['tail','对准尾气口'];
      let actions=[],hint='',slider=null;
      switch(id){
        case 'gas':actions=[gasBtn,joint,test];slider={name:'阀门开度',value:s.rate,text:pct(s.rate)};hint='可直接点击红色手轮开关阀门，调节开度会改变气流。';break;
        case 'tube':actions=[s.cracked?['empty','更换玻璃管']:sampleBtn,mountBtn,test,s.cracked?joint:['empty','清空反应管']];hint='移动反应管可脱离夹具。靠近支架松手或点击夹紧。';break;
        case 'railL':case 'railR':actions=[mountBtn,center];hint='移动铁架台可重新布置装置。两个夹具都移开时，反应管失去支撑。';break;
        case 'jack':actions=[center,burnBtn];slider={name:'平台高度',value:s.jack,text:pct(s.jack)};hint='升降台上的喷灯会跟随平台移动。调低平台，观察温度的变化。';break;
        case 'torch':actions=[burnBtn,center,['place','置于升降台']];slider={name:'喷灯火力',value:s.power,text:pct(s.power)};hint='移动喷灯能改变受热范围。高温时请保持气路畅通。';break;
        case 'lamp':actions=[lampBtn,lampAim,capButton];hint='火焰需要接触尾气口，蓝色火焰表示尾气正在燃烧。';break;
        case 'wash':actions=[limeBtn,['drain','倒空试管'],capButton,lampAim];hint='石灰水需浸没长导管的末端。可倒空后再添加。';break;
        case 'spoon':actions=[sampleBtn,['scoop','取氧化铁'],['place','放回托盘']];hint=s.scoop?'药匙已盛粉末，拖到反应管放入粉末。':'将空药匙拖到氧化铁瓶上取样。';break;
        case 'sample':actions=[sampleBtn,['scoop','用药匙取样'],capButton];hint='用药匙取样，或将试剂瓶拖到反应管上装样。';break;
        case 'lime':actions=[limeBtn,capButton];hint='把试剂瓶拖到检验试管上加入石灰水。';break;
        case 'lampLid':actions=[capButton,lampBtn];hint='将灯帽拖到灯口会盖灭酒精灯。';break;
        case 'ironLid':case 'limeLid':case 'plugL':case 'plugR':case 'washPlug':
          actions=[capButton];if(id.includes('lug'))actions.push(joint,test);
          if(id==='washPlug')actions.push(lampAim);
          hint='拖动可拆下盖塞。拖回容器或点击装回。';break;
        case 'dish':actions=[['spoon','收回药匙']];hint='托盘和药匙可以分开移动。';break;
        case 'hoseIn':case 'hoseOut':
          actions=[['hose',connected(h)?'拔下导管':'接上导管'],joint,test];
          hint='握住中段可调整软管弯曲方向。若拉得太远，软管会脱开。';break;
        default:actions=[['ready','装入两种试剂'],lampBtn,gasBtn,burnBtn];hint='选择器材自由操作，或拖药匙到玻璃管、拖石灰水瓶到检验试管。';
      }
      if(s.cracked)hint='反应管已损坏。关闭气源并冷却后，选中硬质玻璃管进行更换。';
      else if(s.back>0)hint='石灰水正在倒吸，热玻璃遇冷易破裂。';
      else if(s.warning)hint=s.warning;
      else if(s.loaded&&s.reduced>.98)hint=s.torch?'已得到黑色铁粉。熄灭喷灯，继续通气至冷却。':s.valve?'反应管已冷却，可关闭气源。':s.lamp?'气源已关闭，可用灯帽盖灭酒精灯。':'还原完成。可更换反应管，改变条件再次实验。';
      else if(s.valve&&s.purge<.88&&s.flow>.1)hint='气体正在置换管内空气。残余空气约 '+pct(1-s.purge)+'。';
      else if(s.valve&&s.purge>=.88&&!s.torch&&s.warmth<.09)hint='气路已置换。'+(s.loaded?'可点燃喷灯，观察粉末和石灰水。':'玻璃管中还没有样品。');
      return {actions,hint,slider,done:false,stats:[
        ['气路',s.leak?'泄漏':!s.valve?'已关阀':s.flow>.02?'流量 '+pct(s.flow):'无流量'],
        ['管温',s.cracked?'破裂':temperature()+' ℃'],
        ['粉末',!s.loaded?'空管':s.reduced>.98?'黑色铁粉':s.reduced>.015?'还原 '+pct(s.reduced):'红棕色'],
        ['检验液',liquidText()]
      ]};
    }
    function paint(d,t){
      const s=state;
      sampling.visible=s.scoop;
      s.displayPowder+=(s.loaded-s.displayPowder)*timeScale(d,7);
      solid.visible=s.loaded>0&&s.displayPowder>.015;
      const mass=s.displayPowder;
      solid.scale.set((.83+.24*mass)*smooth(mass),(.6+.4*mass)*smooth(mass),.79+.12*mass);
      oxide.color.copy(rawCol).lerp(ironCol,s.reduced);
      oxide.roughness=.96-.39*s.reduced;oxide.metalness=.02+.38*s.reduced;
      oxide.emissive.setHex(0xff3c07);
      oxide.emissiveIntensity=.24*s.warmth*(1-s.reduced*.77);
      ember.material.opacity=.245*s.warmth;tubeLight.intensity=.40*s.warmth;
      wheel.rotation.y=-s.gasPhase*P*1.5;
      needle.rotation.z=2.21-s.gasPhase*1.63+.023*s.gasPhase*Math.sin(t*10);
      exhaust(t,s.lamp?1:0);blueOut(t,0);flare(t+.46,s.tail);
      heatFlame(t,s.torch?.43+.63*s.power:0);coreFlame(t+.18,s.torch?.33+.52*s.power:0);
      fill.visible=s.volume>.001;
      meniscus.visible=!K.liquid&&fill.visible;
      agitation=s.volume>.235?clamp(Math.max(s.bubbles||0,s.check>0?.75:0)):0;
      fill.scale.y=Math.max(.001,s.volume);fill.position.y=.229*(1-s.volume);
      meniscus.position.y=.229+.868*s.volume;
      water.color.copy(waterCol).lerp(cloudy,s.milk);
      water.opacity=.54+s.milk*.42;water.roughness=.14+s.milk*.52;
      air.forEach((b,k)=>{
        const f=(s.flowTime*(.68+k*.023)+k*.35)%1;
        b.visible=(s.bubbles>.02||s.check>0)&&s.volume>.235;
        b.position.set(-.08+.046*Math.sin(k+t*4.9+f*3),.402+f*(meniscus.position.y-.421),.036*Math.sin(k*3+f*8));
      });
      fracture.visible=s.cracked;backflow.visible=s.back>0&&s.back<1.4;
      if(backflow.visible)backflow.geometry.setDrawRange(0,6*Math.floor(backflow.geometry.index.count*smooth(s.back/.56)/6));
    }
    function run(dt,t){
      const s=state, d=Math.min(.1,Math.max(dt,0));
      s.clock=t;s.check=Math.max(0,s.check-d);
      if(s.drop){
        s.velocity+=9.8*d;chamber.position.y-=d*s.velocity;
        if(chamber.position.y<.26){chamber.position.y=.26;s.drop=false;s.velocity=0}
      }
      sync(true);
      const vt=pos(head,0,.87,0),vo=pos(washPlug,1.02,.301,0),vl=pos(lamp,0,1.67,0);
      const dh=chamber.position.y-vt.y-.246;
      const dx=Math.hypot(chamber.position.x-vt.x,chamber.position.z-vt.z);
      const overlap=smooth((.67-dx)/.51)*smooth((.94-dh)/.4)*smooth((dh+.055)/.22);
      const aim=Math.hypot(vo.x-vl.x,vo.z-vl.z)<.225&&vo.y-vl.y>.17&&vo.y-vl.y<.79;
      const pathIn=mounted.plugL&&connected(inHose)&&!s.cracked;
      const pathOut=mounted.plugR&&connected(outHose)&&mounted.washPlug;
      const rate=s.valve?s.rate:0;
      s.flow=pathIn?rate:0;
      s.bubbles=pathOut?s.flow:0;
      s.leak=!!(rate&&(!pathIn||!pathOut||!aim||!s.lamp));
      s.gasPhase+=(rate-s.gasPhase)*timeScale(d,5);
      s.purge+=(s.flow>0?1-s.purge:-s.purge)*timeScale(d,s.flow>0?s.flow*1.34:(!pathIn||!pathOut?1.38:.32));
      s.tail+=(s.lamp&&aim?s.bubbles*s.purge-s.tail:-s.tail)*timeScale(d,6);
      s.flowTime+=d*(s.check>0?.82:.14+1.023*s.bubbles);
      const heat=(s.torch&&!s.cracked?overlap*(.17+.83*s.power):0);
      s.warmth+=(heat-s.warmth)*timeScale(d,heat>s.warmth?.54:.43);
      let delta=0;
      if(s.loaded&&s.purge>.78&&s.flow>.01&&!s.cracked){
        delta=Math.min(1-s.reduced,d*.63*smooth((s.warmth-.42)/.31)*s.flow*s.purge/s.loaded);
        s.reduced+=delta;
        if(pathOut&&s.lime>.22&&s.back===0)s.milk=clamp(s.milk+delta*1.54*s.loaded/s.lime);
      }
      if(!s.flow&&s.warmth>.45&&s.reduced>0&&(s.purge<.54||!pathIn))s.reduced=clamp(s.reduced-d*.23*s.warmth);
      if(s.back>0){
        s.back+=d;
        if(s.back>=.56&&!s.cracked){s.cracked=true;s.lime*=.62;message('石灰水倒吸，热玻璃管破裂。可更换玻璃管继续实验。')}
      }
      let target=s.lime;
      if(s.check>0)target=Math.max(.60,target);
      s.volume+=(target-s.volume)*timeScale(d,4.2);
      if(s.reduced>.11)once('change','红棕色氧化铁开始变暗');
      if(s.milk>.56)once('milk','石灰水变浑浊，出现碳酸钙沉淀');
      if(s.reduced>=.999)once('chem','氧化铁已还原为铁，粉末变黑');
      s.warning='';
      if(rate>0&&(!pathIn||!pathOut))s.warning='气路存在泄漏。关闭阀门，检查两端管塞和软管。';
      else if(rate>0&&(!aim||!s.lamp))s.warning='尾气未被处理。酒精灯需要点燃并对准尾气出口。';
      else if(s.torch&&overlap<.2)s.warning='火焰偏离反应区，拖动喷灯或调节升降台。';
      else if(s.torch&&rate&&s.purge<.86)s.warning='气路中仍有空气，此时加热有危险。请先熄灭喷灯。';
      else if(s.torch&&!s.flow)s.warning='反应管受热，但缺少还原剂，无法还原氧化铁。';
      else if(s.torch&&heat<.43)s.warning='火力偏低，或喷灯距玻璃管过远，反应区温度不足。';
      else if(s.flow&&s.warmth>.05&&!s.torch)s.warning='继续通气，等待玻璃管降温。';
      else if(s.torch&&s.flow&&!s.loaded)s.warning='管内没有样品，空管加热不会发生还原反应。';
      else if(s.flow&&s.purge>.84&&s.loaded&&s.lime<.22)s.warning='检验导管末端未浸入石灰水，无法检出二氧化碳。';
      paint(d,t);
    }
    function onMove(id,finished){
      const o=objects[id],s=state;if(!o)return;
      if(sockets[id]&&mounted[id]&&(
        o.position.distanceTo(anchorPoint(id))>.003||o.quaternion.angleTo(sockets[id].anchor.quaternion)>.005
      ))mounted[id]=false;
      if(id==='tube')s.drop=false;
      const h=hoses.find(h=>h.id===id);
      if(h&&(!finished||h.cache.length<9||o.position.distanceTo(V(...h.cache.slice(6)))>.004))h.bend=true;
      if(finished&&id.startsWith('rail')&&!clamped()&&chamber.position.y>.34){s.drop=true;s.velocity=0}
      sync(!finished);
    }
    function onDrop(id,other){
      const o=objects[id];if(!o)return false;
      if(id==='spoon'&&['sample','ironLid'].includes(other)){act('scoop',id);return true}
      if(['spoon','sample'].includes(id)&&['tube','plugL','plugR'].includes(other)){
        act('load',id);return true;
      }
      if(id==='lime'&&['wash','washPlug'].includes(other)){act('pour',id);return true}
      if(id==='tube'){
        const [a,b]=supports();
        const mid=a.clone().lerp(b,.5);
        if(other==='railL'||other==='railR'||Math.hypot(o.position.x-mid.x,o.position.z-mid.z)<.36){
          if(mountGlass()){sync();return 'placed'}
        }
      }
      const h=hoses.find(h=>h.id===id);
      if(h){
        if(h.ends.some(Boolean))return 'placed';
        if(['plugL','plugR','gas','tube','wash','washPlug'].includes(other)&&reconnect(h))return 'placed';
      }
      if(sockets[id]){
        const a=anchorPoint(id);
        if(other===sockets[id].anchor.userData.pick||Math.hypot(a.x-o.position.x,a.z-o.position.z)<(id==='spoon'?.39:.24)){
          dock(id);sync();return 'placed';
        }
      }
      return false;
    }
    function restoredMode(id){
      if(sockets[id])dock(id);
      if(id==='tube'){state.drop=false;state.velocity=0}
      if(id==='jack'){state.jack=1;jack.scale.y=1;sockets.torch.point.y=.607}
      if(id==='hoseIn'||id==='gas'||id==='plugL'||id==='tube')reconnect(inHose,true);
      if(id==='hoseOut'||id==='wash'||id==='washPlug'||id==='plugR'||id==='tube')reconnect(outHose,true);
      sync(true);
    }
    function adjust(v,id){
      v=clamp(v);
      if(id==='gas')state.rate=v;
      else if(id==='torch')state.power=v;
      else if(id==='jack'){
        state.jack=v;
        jack.scale.y=.48+.52*v;
        sockets.torch.point.y=.607*jack.scale.y;
        sync(true);
      }
    }
    function onPick(tagId,point,partId){
      if(tagId==='valve')act('valve','gas');
      else if(tagId==='lampLid'&&state.lamp)act('cap','lampLid');
      else if(!partId&&objects[tagId])K.select?.(tagId);
    }
    resetMode();
    return {
      parts,view:status,tick:run,reset:resetMode,action:act,pick:onPick,moved:onMove,drop:onDrop,restored:restoredMode,slider:adjust,
      help:'<h3>自由装配</h3><p>直接拖动器材。瓶盖、橡皮塞、软管和喷灯都能单独取下，放回相应位置会吸附。移动任一支架后，选择玻璃管并点击「夹紧反应管」。导管拉脱时，把器材靠近后点击「接好气路」。</p>'+
      '<h3>自由实验</h3><p>把药匙拖到氧化铁瓶取样，再拖到反应管装样。把石灰水瓶拖到右侧试管。选中器材也可通过操作按钮完成这些动作。</p>'+
      '<p>让尾气管出口对准右侧酒精灯并点燃。气路密合后点击红色手轮通气，观察气泡。空气置换完成后点燃中央喷灯，调节火力、台面高度、阀门开度或火焰位置，比较反应速率。</p>'+
      '<p>红棕色氧化铁在高温下被还原成黑色铁粉，生成的二氧化碳使石灰水变浑浊。停止加热后保持通气，冷却再关阀。高温断气可能出现液体倒吸。冷却后可直接换管重试。</p>'+
      '<p><b>仅供虚拟观察。</b> 温度、流量、反应进度采用简化模型和加速时间。一氧化碳有毒且易燃，请勿自行实操。</p>'
    };
  }
};
})();
