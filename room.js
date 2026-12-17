// Stationary architecture, independent of the active experiment and selection tree.
export function room(K,scene){
 const {T,mat,mergeGeometries,RoundedBoxGeometry}=K;
 const room=new T.Group();
 room.name='OK LAB • 03 / Interior';
 scene.add(room);
 const TAU=2*Math.PI, floor=-4.6, center=-.18;
 const batch=new Map();
 const world=new T.Matrix4();
 const texture=(width,height,paint)=>{
   const canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;
   paint(canvas.getContext('2d'),width,height);
   const t=new T.CanvasTexture(canvas);
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 };
 const bronze=mat(0xaf7a46,.79,.31),rail=mat(0x62737c,.83,.27);
 const enamel=mat(0x145359,.42,.39),deep=mat(0x14323a,.43,.38);
 const edging=mat(0x223038,.59,.35),black=mat(0x0a161a,.17,.63);
 const concrete=mat(0x243a40,.17,.69,{envMapIntensity:.25});
 const cyan=new T.MeshBasicMaterial({color:0x8ce1e1,toneMapped:false});
 const warm=new T.MeshBasicMaterial({color:0xffb85a,toneMapped:false});
 const lamps=new T.MeshBasicMaterial({color:0xe6ffff,toneMapped:false});
 function draw(m,g,x,y,z,rotation=0){
   if(rotation)g.rotateY(rotation);
   g.translate(x,y,z);g.applyMatrix4(world);
   if(!batch.has(m))batch.set(m,[]);
   if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat}
   batch.get(m).push(g);
 }
 function panel(m,w,h,d,x,y,z,r=0){
   draw(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z);
 }
 function knob(m,r,len,x,y,z){
   draw(m,new T.CylinderGeometry(r,r,len,12).rotateX(TAU/4),x,y,z);
 }
 // Milled ceramic floor with colour variation and a baked soft contact shadow.
 const stone=texture(1024,1024,(c,w,h)=>{
   let seed=1738;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const image=c.createImageData(w,h),d=image.data;
   const tile=Array.from({length:16},()=>random()*6-3);
   for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
     const i=x&255,j=y&255;
     let v=tile[(x>>8)+4*(y>>8)]+(random()+random()-1)*9;
     if(!i||!j)v-=24;
     if(i===1||j===1)v-=17;
     if(i===2||j===2)v+=9;
     if(i===255||j===255)v+=5;
     d[k]=47+v;d[k+1]=66+v;d[k+2]=73+v;d[k+3]=255;
   }
   c.putImageData(image,0,0);
 });
 stone.wrapS=stone.wrapT=T.RepeatWrapping;
 stone.repeat.set(5,5);
 const fg=new T.PlaneGeometry(50,50,108,108);
 fg.rotateX(-TAU/4);fg.translate(0,floor,0);
 const pos=fg.attributes.position,ao=[];
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),d=Math.hypot(Math.max(Math.abs(x)-6.9,0),Math.max(Math.abs(z-center)-3.56,0));
   const edge=Math.min(1,(25-Math.max(Math.abs(x),Math.abs(z)))*.58);
   const f=(1-.89*Math.exp(-d*1.43))*(.26+edge*.74)*(.42+.58*Math.exp(-d*.072));
   ao.push(f*.86,f,f*1.035);
 }
 fg.setAttribute('color',new T.Float32BufferAttribute(ao,3));
 const tiles=new T.Mesh(fg,mat(0xffffff,.19,.53,{map:stone,vertexColors:true,envMapIntensity:.17}));
 tiles.name='Ceramic tile';room.add(tiles);
 // A single recessed plinth under the existing worktop and four steel stiles.
 panel(black,13.99,.39,7.26,0,-4.405,center,.042);
 panel(rail,14.24,.068,7.46,0,-4.244,center,.026);
 panel(edging,14.29,.142,7.52,0,-4.153,center,.043);
 panel(black,14.12,2.83,7.23,0,-2.72,center,.035);
 panel(edging,14.46,.20,7.78,0,-1.433,center,.055);
 for(const x of [-7.07,7.07])for(const z of [-3.66,3.66]){
   panel(rail,.21,2.625,.217,x,-2.82,z+center,.041);
   panel(edging,.147,2.615,.196,x,-2.82,z+center,.029);
 }
 const plate=mat(0xffffff,.24,.46,{map:texture(1024,256,(c,w,h)=>{
   c.fillStyle='#13282c';c.fillRect(0,0,w,h);
   c.fillStyle='#ddaf6e';c.fillRect(43,41,8,174);
   c.fillStyle='#e3ecea';c.font='bold 99px Arial';c.fillText('OK LAB',88,145);
   c.fillStyle='#adc2c6';c.font='31px Arial';c.fillText('PRECISION    SERIES',94,201);
   c.font='32px monospace';c.fillText('STATION',698,80);
   c.fillStyle='#f5ba77';c.font='bold 100px Arial';c.fillText('03',693,181);
   c.fillStyle='#b9ced0';
   for(let i=0;i<21;i++)c.fillRect(851+i*5,56,1+(i*11%3),128);
 })});
 const pull=(x,y)=>{
   for(const j of [-1,1])knob(rail,.058,.125,x+j*.51,y,3.786);
   panel(rail,1.19,.088,.117,x,y,3.877,.038);
 };
 // The long faces are built in their own local frame with hardware facing out.
 for(const angle of [0,Math.PI]){
   world.makeRotationY(angle).setPosition(0,0,center);
   for(const sign of [-1,1]){
     const x=sign*5.31;
     let top=-1.564;
     for(const height of [.57,.786,1.043]){
       panel(enamel,3.231,height,.13,x,top-height/2,3.666,.035);
       pull(x,top-.183);
       top-=height+.032;
     }
     const inner=sign*1.824;
     panel(deep,3.53,2.469,.134,inner,-2.8,3.67,.037);
     for(const y of [-2.089,-2.883])knob(rail,.056,.126,sign*.312,y,3.79);
     panel(rail,.085,.951,.111,sign*.312,-2.486,3.869,.035);
     // Fresh-air intake in the lower section of each door.
     for(let j=0;j<5;j++){
       panel(black,2.184,.045,.015,inner,-3.12-j*.14,3.743);
       panel(edging,2.177,.021,.027,inner,-3.092-j*.14,3.749);
     }
     knob(rail,.078,.038,sign*.317,-1.79,3.75);
     knob(black,.043,.043,sign*.317,-1.79,3.751);
     panel(bronze,.013,.065,.014,sign*.317,-1.79,3.777);
     panel(edging,3.395,.532,.07,sign*5.292,-.898,4.067,.029);
     for(let k=0;k<13;k++){
       panel(black,.071,.295,.014,sign*5.29+(k-6)*.187,-.898,4.106);
     }
     for(const s of [-1,1])knob(rail,.043,.027,sign*5.29+1.489*s,-.898,4.115);
   }
   panel(deep,6.986,.63,.081,0,-.884,4.06,.039);
   draw(plate,new T.PlaneGeometry(2.06,.515),0,-.884,4.103);
   for(const sign of [-1,1]){
     panel(bronze,1.63,.018,.011,sign*2.117,-.884,4.112);
     knob(sign>0?cyan:warm,.036,.019,sign*3.132,-.884,4.116);
   }
 }
 for(const angle of [-TAU/4,TAU/4]){
   world.makeRotationY(angle).setPosition(0,0,center);
   panel(deep,7.03,2.46,.136,0,-2.8,7.082,.056);
   panel(edging,5.645,1.69,.087,0,-2.8,7.16,.035);
   for(let i=-14;i<=14;i++){
     panel(black,.089,1.117,.018,i*.158,-2.828,7.208);
     panel(rail,.019,1.14,.023,i*.158-.053,-2.828,7.219);
   }
   for(const x of [-2.621,2.621])for(const y of [-2.162,-3.443])knob(rail,.045,.032,x,y,7.228);
   panel(rail,6.411,.083,.071,0,-.911,7.398,.025);
 }
 // Far kickboards leave the photographic horizon open on all sides.
 for(let i=0;i<4;i++){
   world.makeRotationY(i*TAU/4);
   panel(concrete,50,1.82,.27,0,-3.698,24.87);
   panel(edging,49.81,.121,.43,0,-2.774,24.794);
   panel(black,49.62,.188,.17,0,-4.449,24.699);
   for(let j=-4;j<=4;j++){
     panel(deep,5.405,1.346,.076,j*5.48,-3.574,24.709);
     panel(edging,1.663,.103,.063,j*5.48,-3.135,24.665);
     if(j%2===0)panel(cyan,1.577,.031,.031,j*5.48,-3.135,24.625);
   }
 }
 // Recessed ceiling baffles and diffusers. Luminous surfaces add no scene lights.
 world.identity();
 panel(black,50,.25,50,0,24.38,0);
 for(let k=-4;k<=4;k++){
   panel(edging,.141,.57,49.98,k*6.15,23.984,0);
   panel(edging,50,.46,.141,0,24.041,k*6.15);
 }
 for(let i=-4;i<=3;i++)for(let j=-4;j<=3;j++){
   const x=(i+.5)*6.15,z=(j+.5)*6.15;
   panel(concrete,5.93,.213,5.93,x,24.134,z);
   if((i+j)%2===0){
     panel(black,4.75,.267,1.17,x,23.931,z);
     panel(rail,4.698,.081,1.118,x,23.79,z);
     panel(lamps,4.508,.047,.838,x,23.746,z);
   }else if(Math.abs(i)%2===1){
     for(let k=-4;k<=4;k++)panel(black,2.736,.033,.119,x,24.016,z+k*.241);
   }
 }
 for(const [material,geometries] of batch){
   const g=mergeGeometries(geometries,false);
   for(const geometry of geometries)geometry.dispose();
   g.computeBoundingSphere();
   const part=new T.Mesh(g,material);room.add(part);
 }
 batch.clear();
 // This environment is scenery. Keep ray hits on the movable physics objects.
 room.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});
 return room;
}
