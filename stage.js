import {room} from './room.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import hdrData from './light.hdr';
import slate from './slate.jpg';
import photo from './backdrop.jpg';

const PI=Math.PI, vec=(...a)=>new T.Vector3(...a);
const mat=(color,metalness=0,roughness=.38,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
function add(p,obj,x=0,y=0,z=0){obj.position.set(x,y,z);p.add(obj);return obj}
function group(p,...xyz){return add(p,new T.Group(),...xyz)}
function mesh(p,geo,m,...xyz){
 const model=add(p,new T.Mesh(geo,m),...xyz);
 model.castShadow=!m.transparent&&m.isMeshStandardMaterial;
 model.receiveShadow=!!m.isMeshStandardMaterial&&!m.transparent;
 return model;
}
function box(p,m,w,h,d,x,y,z,b=0){return mesh(p,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),m,x,y,z)}
function cyl(p,m,rt,rb,h,x,y,z,n=48,open=false){return mesh(p,new T.CylinderGeometry(rt,rb,h,n,1,open),m,x,y,z)}
function ball(p,m,r,x,y,z){return mesh(p,new T.SphereGeometry(r,28,18),m,x,y,z)}
function rod(p,m,a,b,r,n=24){
 const v=vec(...b).sub(vec(...a)),mid=vec(...a).addScaledVector(v,.5);
 const o=cyl(p,m,r,r,v.length(),...mid.toArray(),n);
 o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return o;
}
function ring(p,m,r,w,...xyz){let o=mesh(p,new T.TorusGeometry(r,w,10,56),m,...xyz);o.rotation.x=PI/2;return o}
function lathe(p,m,profile,x,y,z,n=56){return mesh(p,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n),m,x,y,z)}
function pipe(p,m,pts,r,n=48,s=12){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),n,r,s,false),m)}
function tag(obj,id,name){obj.userData.pick=id;obj.userData.label=name;return obj}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx;
}
function gradient(shadow=false){
 return texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);
 const x=shadow?'0,0,0':'255,255,255';
 for(let [a,b] of (shadow?[[0,.93],[.37,.78],[.58,.43],[.82,.08],[1,0]]:[[0,1],[.11,.7],[.3,.3],[.65,.052],[1,0]]))g.addColorStop(a,'rgba('+x+','+b+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
 });
}
const glint=gradient(),spot=gradient(true);
function glow(p,color,size,opacity,...xyz){
 const obj=add(p,new T.Sprite(new T.SpriteMaterial({map:glint,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})),...xyz);
 obj.scale.set(size,size,1);obj.renderOrder=10;return obj;
}
const contact=new T.MeshBasicMaterial({map:spot,transparent:true,opacity:.89,depthWrite:false});
function shadow(p,x,z,w,d,y=.007){
 const o=mesh(p,new T.PlaneGeometry(w,d),contact,x,y,z);
 o.rotation.x=-PI/2;o.renderOrder=-6;return o;
}
const glass=new T.MeshPhysicalMaterial({color:0xb7eaff,metalness:.11,roughness:.053,transparent:true,opacity:.05,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.3,specularIntensity:1,ior:1.52});
glass.forceSinglePass=true;
glass.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 float edge=pow(clamp(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),3.2);
 outgoingLight+=vec3(.38,.75,.9)*edge*.24;
 diffuseColor.a=clamp(diffuseColor.a+.48*edge+min(.6,dot(outgoingLight,vec3(.21,.7,.09))*.075),0.0,.94);
 #include <opaque_fragment>`);
};
const M={glass,steel:mat(0xb5c1c7,.89,.26),chrome:mat(0xeaf2f5,1,.128),brass:mat(0xf6b866,.91,.25),copper:mat(0xdd8b55,.93,.24),rubber:mat(0x10171b,.03,.51),graphite:mat(0x27373f,.59,.28),ceramic:mat(0xedece0,.05,.21),teal:mat(0x0d6367,.45,.24)};
const K={T,mesh,box,cyl,rod,ring,lathe,ball,pipe,group,mat,M,tag,glow,shadow,spot,contact,RoundedBoxGeometry,mergeGeometries};
function space(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.045,145);
 cam.position.set(1.58,4.14,11.3);
 const controls=new OrbitControls(cam,canvas);controls.target.set(0,1.35,0);controls.enableDamping=true;controls.dampingFactor=.158;controls.minDistance=.22;controls.maxDistance=22;
 controls.maxPolarAngle=Math.PI-.009;controls.minPolarAngle=.009;controls.zoomSpeed=.86;controls.rotateSpeed=.64;controls.panSpeed=.74;
 const rgba=new T.TextureLoader();
 const pm=new T.PMREMGenerator(renderer);
 const hdr=new RGBELoader().parse(hdrData.buffer);
 const h=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type);
 h.mapping=T.EquirectangularReflectionMapping;h.flipY=true;h.needsUpdate=true;
 try{scene.environment=pm.fromEquirectangular(h).texture}catch{scene.environment=pm.fromScene(new RoomEnvironment(renderer)).texture}
 h.dispose();pm.dispose();
 scene.fog=new T.FogExp2(0x0f2128,.011);
 const photoMap=rgba.load(photo);photoMap.colorSpace=T.SRGBColorSpace;
 const globe=mesh(scene,new T.SphereGeometry(92,60,36),new T.MeshBasicMaterial({map:photoMap,color:0xd7efee,side:T.BackSide,fog:false,toneMapped:false}));
 globe.scale.x=-1;globe.rotation.y=-.73;globe.rotation.x=.032;
 const rig=group(scene);
 const lights=[];
 function sun(c,power,x,y,z){
  const o=add(rig,new T.DirectionalLight(c,power),x,y,z);lights.push(o);return o;
 }
 const key=sun(0xffead2,2.25,4.6,8.5,4.6);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-6.8,right:6.8,top:5.4,bottom:-5.4,near:.35,far:23});key.shadow.camera.updateProjectionMatrix();
 key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0002;key.shadow.normalBias=.012;key.shadow.radius=3;
 const rim=sun(0xa8e5ff,2.8,-4,4,-7.5);
 const bounce=sun(0x9ae0e8,.56,-7,1,3);
 const hemi=add(rig,new T.HemisphereLight(0xd4f7ff,0x435364,.35));
 const lab=group(scene);
 const stone=rgba.load(slate);stone.wrapT=stone.wrapS=T.RepeatWrapping;stone.repeat.set(3.6,2.2);stone.anisotropy=8;
 const topMat=mat(0x304048,.47,.77,{map:stone,bumpMap:stone,bumpScale:.0025,roughnessMap:stone,envMapIntensity:.24});
 const bench=box(lab,topMat,15,.38,8.3,0,-.204,-.18,.085);
 bench.castShadow=false;bench.receiveShadow=true;
 const rimMat=mat(0x2f404c,.76,.22);
 box(lab,rimMat,14.95,.11,8.26,0,-.421,-.18,.031);
 box(lab,M.rubber,14.76,.92,8.12,0,-.92,-.18,.04);
 // A filtered planar reflection, over the physically shaded slate.
 const reflect=new Reflector(new T.PlaneGeometry(14.84,8.14),{textureWidth:768,textureHeight:432,clipBias:.0004,multisample:0});
 reflect.rotation.x=-PI/2;reflect.position.set(0,-.012,-.18);lab.add(reflect);
 reflect.material.transparent=true;reflect.material.depthWrite=false;reflect.renderOrder=-9;
 reflect.material.fragmentShader=`uniform sampler2D tDiffuse;
 varying vec4 vUv;
 void main(){
 vec2 p=vUv.xy/vUv.w;
 vec2 a=vec2(.0013,.0028);
 vec3 col=texture2D(tDiffuse,p).rgb*.25;
 col+=.125*(texture2D(tDiffuse,p+a).rgb+texture2D(tDiffuse,p-a).rgb+texture2D(tDiffuse,p+vec2(a.x,-a.y)).rgb+texture2D(tDiffuse,p+vec2(-a.x,a.y)).rgb);
 col+=.125*(texture2D(tDiffuse,p+vec2(0.,.007)).rgb+texture2D(tDiffuse,p-vec2(0.,.007)).rgb);
 gl_FragColor=vec4(min(col,vec3(1.)),.155);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
 const baseReflect=reflect.onBeforeRender;
 let lastRef=0,refRate=60;
 reflect.onBeforeRender=function(...a){const now=performance.now();if(now-lastRef<refRate)return;lastRef=now;baseReflect.apply(this,a)};
 // Cut edge, fine industrial ruler, serial marking and slotted rear rail.
 const marks=texture(4096,2048,(c,w,h)=>{
   c.strokeStyle='#c6d9d987';c.lineWidth=2;c.fillStyle='#ccdfddaa';
   c.strokeRect(108,110,w-216,h-230);
   c.beginPath();for(let i=0;i<=300;i++){
     const x=248+i*12,y=h-121;c.moveTo(x,y);c.lineTo(x,y-(i%10===0?44:i%5===0?29:16));
     if(i%10===0){c.font='20px monospace';c.textAlign='center';c.fillText(i,x,y-56)}
   }c.stroke();
   c.font='bold 33px Arial';c.textAlign='left';c.fillText('OK    /    LAB       +       PRECISION   SERIES     03',165,182);
   c.font='26px monospace';c.textAlign='right';c.fillText('SURFACE    •    029 / 16',w-148,181);
   for(let x of [462,3634])for(let y of [502,1586]){
    c.beginPath();c.arc(x,y,17,0,PI*2);c.moveTo(x-30,y);c.lineTo(x+30,y);c.moveTo(x,y-30);c.lineTo(x,y+30);c.stroke();
   }
 });
 const groundLabel=mesh(lab,new T.PlaneGeometry(12.4,6.89),new T.MeshBasicMaterial({map:marks,transparent:true,opacity:.55,depthWrite:false}),0,-.007,-.1);
 groundLabel.rotation.x=-PI/2;groundLabel.renderOrder=-7;
 for(const s of [-1,1]){
  box(lab,M.graphite,.092,.06,7.87,s*7.18,.005,-.2,.02);
  box(lab,M.chrome,.012,.022,7.77,s*7.145,.035,-.2);
 }
 // The photographic environment is focused behind the bench.
 const clearance=group(lab);
 for(const sign of [-1,1]){
  for(let i=0;i<4;i++){
   const bolt=cyl(clearance,M.steel,.038,.038,.023,sign*7.08,.005,-3.86+i*2.44,12);
   box(clearance,M.rubber,.056,.003,.012,sign*7.08,.018,bolt.position.z);
  }
 }
 function tune(quality){
  const q=quality==='ultra'?2:quality==='low'?0:1;
  reflect.visible=!!q;refRate=q===2?0:72;
  renderer.setPixelRatio(Math.min(q===2?2:1.45,Math.max(window.devicePixelRatio,q===2?1.55:1),Math.sqrt((q===2?9200000:4100000)/(innerWidth*innerHeight)))*(q===0?.76:1));
  renderer.setSize(innerWidth,innerHeight,false);
  if(key.shadow.mapSize.x!==[1024,2048,4096][q]){
    key.shadow.mapSize.setScalar([1024,2048,4096][q]);key.shadow.map?.dispose();key.shadow.map=null;
  }
  reflect.getRenderTarget().setSize(q===2?1200:640,q===2?675:360);
  renderer.shadowMap.needsUpdate=true;
 }
 function light(mode){
  key.intensity=mode?1.05:2.25;renderer.toneMappingExposure=mode?.72:1.05;
  key.color.setHex(mode?0x85c5ff:0xffead2);
  rim.color.setHex(mode?0x83c7ff:0xa8e5ff);rim.intensity=mode?1.69:2.8;
  globe.material.color.setHex(mode?0x557e98:0xd7efee);
 }
 room(K,scene);
 return {renderer,scene,cam,controls,K,tune,light,reflect};
}
export {space,T};
