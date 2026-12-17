const esbuild=require('esbuild'),fs=require('node:fs'),path=require('node:path');

const plugin={name:'local',setup(build){
 build.onResolve({filter:/.*/},a=>{
  const s=a.path;
  if(s==='three')return {path:path.resolve('node_modules/three/build/three.module.js'),namespace:'lab'};
  if(s.startsWith('three/addons/'))return {path:path.resolve('node_modules/three/examples/jsm/'+s.slice(13)),namespace:'lab'};
  return {path:path.resolve(a.importer?path.dirname(a.importer):'.',s),namespace:'lab'};
 });
 build.onLoad({filter:/.*/,namespace:'lab'},a=>({contents:fs.readFileSync(a.path),loader:({'.hdr':'binary','.jpg':'dataurl'})[path.extname(a.path)]||'js'}));
}};
(async()=>{
const js=(await esbuild.build({entryPoints:['main.js'],plugins:[plugin],bundle:true,format:'iife',write:false,minify:true,charset:'utf8',legalComments:'inline'})).outputFiles[0].text;
let html=fs.readFileSync('layout.html','utf8').replace('/*THEME*/',()=>fs.readFileSync('theme.css','utf8'));
const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
html+='\n<!--\n'+license+'\nEnvironment lighting and panorama adapted from Vintage Measuring Lab, Oliksiy Yakovlyev, Poly Haven, CC0.\n-->\n<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>';
fs.writeFileSync('index.html',html);
})();
