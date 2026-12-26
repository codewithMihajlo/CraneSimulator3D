import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createWorksite} from './worksiteScenes.js'
import {detailCargo} from './vehicleModels.js'
import {siteForMission,sequentialStrokes,RECOVERY_EXT,legBoxReady} from './simulation.js'
import {createDetailedCab} from './truckBodies.js'
import { DEG, PIVOT, L1, L2, JIB_OFFSET, BED_Y, MAX_EXT, getPose, anchor, allSupported, PARK_LOCAL, PARK_SUPPORT_LOCAL, PARK_SUPPORT_ROOT, SLEW_LIMITS, slewCentered, MAIN_CYL_BASE, MAIN_CYL_HEAD, MAIN_CYL_BARREL, ELBOW_CYL_BASE, ELBOW_CYL_BARREL, LINK_PIVOT, LINK_JIB, elbowLinkage, TELE_START, TELE_LEN, TELE_COUNT, TELE_CYL_BARREL, telescopeLayout, chainLength, chainSample, FLY_LEN, FLY_COUNT, FLY_MAX, CARGO_TRUCK_Z, BUILDING, surfaceAt, DRILL_DEPTH, FLY_STAGE_LEN, FLY_TELE_BARREL, FLY_LIFT_BARREL, flyArticulation, flyTelescopeLayout, RECOVERY_LEN, RECOVERY_STAGES, RECOVERY_CYL_BASE, RECOVERY_CYL_HEAD, EXTRA_WALL } from './simulation.js'

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
const material=(color,metalness=.15,roughness=.6,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra})
const mats={
 red:material(0xb91d23,.48,.37),redDark:material(0x751218,.5,.45),bright:material(0xdf3137,.45,.38),
 cranePaint:material(0x24272a,.35,.64),craneDark:material(0x14171a,.4,.64),craneEdge:material(0x353a3d,.45,.58),
 steel:material(0x626d77,.77,.39),chrome:material(0xc2ccd2,.93,.19),black:material(0x171d23,.25,.67),
 rubber:material(0x151719,.04,.95), tread:material(0x25292b,.05,.88),cab:material(0xdedfdc,.42,.35),
 glass:material(0x263d4a,.56,.19),grill:material(0x30363a,.55,.56),amber:material(0xe7a332,.25,.36,{emissive:0xc27912,emissiveIntensity:.2}),
 white:material(0xf3f5eb,.2,.32),gray:material(0x8a9294,.45,.68),silver:material(0x9ba4a7,.6,.5),
 wood:material(0xa77842,.02,.87),wood2:material(0xc39662,.02,.85),concrete:material(0x888b89,.02,.94),
 rust:material(0x624b3a,.55,.75),darkBlue:material(0x38545e,.45,.7),wall:material(0x929c9d,.15,.8),
 yellow:material(0xf5bd42,.34,.46),webbing:material(0xf29a28,.0,.96),webbingDark:material(0x9a5113,.0,.95),paint:material(0xf9d78b,.0,.8),green:material(0x1b9f7d,.35,.57)
}
const geometries=new Map()
function geoBox(x,y,z){const id=[x,y,z].join(',');if(!geometries.has(id))geometries.set(id,new THREE.BoxGeometry(x,y,z));return geometries.get(id)}
function geoCyl(rt,rb,h,n=16){const id=['c',rt,rb,h,n].join(',');if(!geometries.has(id))geometries.set(id,new THREE.CylinderGeometry(rt,rb,h,n));return geometries.get(id)}
const mesh=(g,m,p,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
const box=(p,w,h,d,x,y,z,m)=>mesh(geoBox(w,h,d),m,p,x,y,z)
const cyl=(p,r1,r2,h,x,y,z,m,n=20)=>mesh(geoCyl(r1,r2,h,n),m,p,x,y,z)
function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function point(o,x,y,z){return o.localToWorld(V(x,y,z))}
function rod(p,r,m){const a=mesh(geoCyl(r,r,1,12),m,p);return a}
function between(obj,a,b){const delta=b.clone().sub(a),len=Math.max(.002,delta.length());obj.position.copy(a).add(b).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());obj.scale.set(1,len,1)}
function line(p,a,b,r,m){const o=rod(p,r,m);between(o,a,b);return o}
function textureLabel(text,sub='',bg='#b91d23',fg='#ffffff',size=512) {
 const c=document.createElement('canvas');c.width=size;c.height=size/4;const ctx=c.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 76px Arial';ctx.fillText(text,c.width/2,sub?c.height*.39:c.height*.5)
 if(sub){ctx.font='700 24px Arial';ctx.fillText(sub,c.width/2,c.height*.8)}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx
}
function sign(p,w,h,x,y,z,text,sub,bg,fg,rot=0){
 const originalHiab=text==='HIAB'
 const map=originalHiab?new THREE.TextureLoader().load(new URL('./v4-art/hiab-logo.png',import.meta.url).href):textureLabel(text,sub,bg,fg)
 if(originalHiab){
  map.colorSpace=THREE.SRGBColorSpace
  const ratio=473/160
  h=Math.min(h,w/ratio);w=h*ratio
 }
 const m=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide})
 const s=mesh(new THREE.PlaneGeometry(w,h),m,p,x,y,z);s.rotation.y=rot;s.castShadow=false;return s
}
function asphalt(){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),d=ctx.createImageData(256,256)
 let seed=31;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<d.data.length;i+=4){let q=83+rand()*26+(rand()<.03?34:0);d.data[i]=q;d.data[i+1]=q+2;d.data[i+2]=q+2;d.data[i+3]=255}
 ctx.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(44,44);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t
}
function groundMark(scene,x,z,w,d,color,opacity=1){
 const mat=new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:false});const m=mesh(new THREE.PlaneGeometry(w,d),mat,scene,x,.015,z);m.rotation.x=-Math.PI/2;m.castShadow=false;return m
}
// Batch immobile meshes by material to reduce draw calls on modest GPUs.
function batchStatic(root){
 root.updateMatrixWorld(true)
 const buckets=new Map(), inverse=root.matrixWorld.clone().invert()
 root.traverse(o=>{
   if(!o.isMesh || Array.isArray(o.material))return
   const key=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow+'|'+!!o.geometry.index+'|'+Object.keys(o.geometry.attributes).join(',')
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(o)
 })
 for(const items of buckets.values()){
   if(items.length<2)continue
   const list=items.map(o=>o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)))
   const combined=mergeGeometries(list,false);list.forEach(g=>g.dispose())
   if(!combined)continue
   const obj=new THREE.Mesh(combined,items[0].material);obj.castShadow=items[0].castShadow;obj.receiveShadow=items[0].receiveShadow
   items.forEach(o=>o.removeFromParent());root.add(obj)
 }
}
function createYard(scene){
 const ground=mesh(new THREE.PlaneGeometry(100,100),material(0xa8adae,.02,.96,{map:asphalt()}),scene);ground.rotation.x=-Math.PI/2;ground.castShadow=false
 const gridMat=new THREE.MeshBasicMaterial({color:0x5b6265,transparent:true,opacity:.25,depthWrite:false})
 for(let i=-22;i<=22;i+=4){const l=mesh(new THREE.PlaneGeometry(.025,44),gridMat,scene,i,.008,0);l.rotation.x=-Math.PI/2;l.castShadow=false}
 for(let i=-22;i<=22;i+=4){const l=mesh(new THREE.PlaneGeometry(44,.025),gridMat,scene,0,.008,i);l.rotation.x=-Math.PI/2;l.castShadow=false}
 // Broad markings form a work bay, not a gameplay barrier.
 for(const z of [-7.8,7.8]) for(let x=-10;x<=9;x+=2.3) groundMark(scene,x,z,1.35,.11,0xe3b959,.8)
 for(const x of [-10.6,10.6]) for(let z=-6;z<=6;z+=2.3) groundMark(scene,x,z,.11,1.4,0xe3b959,.8)
 const warehouse=group(scene,0,0,-13.4)
 box(warehouse,27,6.2,6.0,0,3.1,0,mats.wall);box(warehouse,27.5,.25,6.3,0,6.25,0,mats.darkBlue)
 box(warehouse,27,.32,.26,0,5.6,3.03,mats.darkBlue)
 for(let x=-12;x<=12;x+=.65)box(warehouse,.025,5.4,.035,x,2.75,3.03,mats.gray)
 for(const x of [-8,0,8]){
   box(warehouse,5.0,4.45,.16,x,2.25,3.12,mats.grill)
   for(let y=.25;y<4.35;y+=.22)box(warehouse,4.7,.035,.08,x,y,3.23,mats.steel)
   box(warehouse,5.2,.22,.24,x,4.52,3.22,mats.darkBlue)
   for(const z of [-1,1])box(warehouse,.17,4.4,.23,x+z*2.55,2.2,3.2,mats.gray)
   sign(warehouse,1.1,.28,x,5.05,3.2,String(Math.round((x+8)/8)+1).padStart(2,'0'),'','#33444b','#e7e8e6')
 }
 sign(warehouse,4.0,1.0,0,5.9,3.16,'MS','LOGISTIČKI CENTAR','#263238','#ffffff')
 // Visible open industrial hall bay at the edge of the work area.
 const bay=group(scene,0,0,-9.55)
 for(const x of [-9,-3,3,9]){box(bay,.24,5.25,.24,x,2.62,0,mats.darkBlue);box(bay,6.0,.18,.20,x+3,5.25,0,mats.steel)}
 box(bay,23,.18,3.8,0,5.40,-1.55,mats.darkBlue)
 // Utility buildings, fenced perimeter and pallet racks.
 box(scene,5,3.2,5,13,1.6,-5.7,mats.wall);box(scene,5.25,.2,5.25,13,3.25,-5.7,mats.darkBlue)
 box(scene,2.1,1.1,.06,13,2.05,-3.17,mats.glass)
 for(let x=-22;x<22;x+=2.8){
   box(scene,.095,2.4,.095,x,1.2,12.3,mats.steel)
   if(x<19.5){box(scene,2.8,.045,.05,x+1.4,2.28,12.3,mats.steel);box(scene,2.8,.045,.05,x+1.4,.5,12.3,mats.steel)
   for(let z=0;z<2.8;z+=.23)box(scene,.018,1.8,.018,x+z,1.4,12.3,mats.gray)}
 }
 for(let z=-10;z<12;z+=2.8){
   box(scene,.1,2.35,.1,-18.5,1.17,z,mats.steel)
   box(scene,.05,.045,2.8,-18.5,2.15,z+1.4,mats.steel)
 }
 const rack=group(scene,-12,0,-5.5)
 for(const x of [-2.5,2.5])for(const z of [-.9,.9]) box(rack,.13,3.2,.13,x,1.6,z,mats.darkBlue)
 for(let y=.45;y<3.2;y+=1.15){for(const z of [-.85,.85])box(rack,5.15,.14,.14,0,y,z,mats.yellow)
 for(let x=-2;x<2.3;x+=.75)box(rack,.08,.07,1.85,x,y,0,mats.steel)}
 for(let i=0;i<6;i++){const y=.58+Math.floor(i/3)*1.15;box(rack,1.25,.63,1.60,-1.65+(i%3)*1.6,y+.3,0,mats.wood)}
 for(let z=0;z<3;z++) {const p=group(scene,12.5,0,z*1.6+2);for(let i=0;i<5;i++)box(p,1.5,.15,1.15,0,.08+i*.16,0,i%2?mats.wood:mats.wood2)}
 // Small cones and bollards.
 for(const [x,z] of [[-9,7],[9,7],[-9,-7],[9,-7],[11,1],[-11,1]]) {
   box(scene,.48,.07,.48,x,.035,z,mats.black);cyl(scene,.035,.18,.50,x,.30,z,mats.amber,18);cyl(scene,.09,.12,.10,x,.34,z,mats.white,18)
 }
 for(const x of [-13,13]){const pole=cyl(scene,.075,.11,7.8,x,3.9,9.5,mats.steel);box(scene,1.3,.13,.5,x,7.85,9.55,mats.grill);box(scene,1.0,.03,.35,x,7.75,9.55,mats.white)}
}
function wheel(p,x,z,dual=false){
 const g=group(p,x,.50,z),k=Math.sign(z)
 const tireGeo=new THREE.LatheGeometry([[.27,-.18],[.40,-.19],[.465,-.166],[.493,-.12],[.503,-.075],[.503,.075],[.493,.12],[.465,.166],[.40,.19],[.27,.18],[.27,-.18]].map(a=>new THREE.Vector2(...a)),40)
 const tire=mesh(tireGeo,mats.rubber,g);tire.rotation.x=Math.PI/2
 if(dual){const inner=mesh(tireGeo,mats.rubber,g,0,0,-k*.34);inner.rotation.x=Math.PI/2}
 for(const t of [-.09,0,.09]){const band=cyl(g,.504,.504,.023,0,0,t,mats.tread,40);band.rotation.x=Math.PI/2}
 // Sculpted rim flange, deep central dish, ventilation holes and lug nuts.
 cyl(g,.285,.285,.047,0,0,k*.184,mats.steel,36).rotation.x=Math.PI/2
 const ring=mesh(new THREE.TorusGeometry(.259,.026,8,40),mats.silver,g,0,0,k*.211)
 cyl(g,.206,.248,.035,0,0,k*.202,mats.silver,36).rotation.x=Math.PI/2
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4
  cyl(g,.033,.033,.012,.205*Math.cos(t),.205*Math.sin(t),k*.227,mats.grill,12).rotation.x=Math.PI/2
  cyl(g,.023,.023,.030,.135*Math.cos(t),.135*Math.sin(t),k*.235,mats.chrome,9).rotation.x=Math.PI/2
 }
 cyl(g,.10,.105,.078,0,0,k*.235,mats.grill,24).rotation.x=Math.PI/2
 cyl(g,.075,.075,.040,0,0,k*.28,mats.silver,24).rotation.x=Math.PI/2
}
function createTruck(scene,cargoOnly=false,id='volvo',recovery=false,unbranded=false){
 const g=group(scene),axles=recovery||id==='atego'||id==='daf'?[-3.45,2.48]:[-3.45,1.48,3.04]
 // Frame and axles.
 for(const z of [-.58,.58])box(g,8.9,.27,.22,.03,.88,z,mats.black)
 for(const x of axles){cyl(g,.095,.095,2.24,x,.54,0,mats.steel).rotation.x=Math.PI/2;for(const z of [-1.02,1.02])wheel(g,x,z,x>0)}
 box(g,2.45,.18,2.45,-3.30,1.12,0,mats.black)
 createDetailedCab(g,id,unbranded,{mesh,box,cyl,group,line,sign,material,mats,V})
 // Tank, battery and mudguards.
 mesh(new RoundedBoxGeometry(1.45,.53,.48,3,.10),mats.steel,g,-.05,.78,1.0)
 mesh(new RoundedBoxGeometry(.88,.50,.50,3,.07),mats.grill,g,-.30,.79,-1.0)
 cyl(g,.087,.087,.05,.48,1.06,1.00,mats.black,20)
 for(const z of [-.75,.75]){const air=cyl(g,.13,.13,.82,.85,.70,z,mats.grill);air.rotation.z=Math.PI/2}
 box(g,.40,.32,.42,-.73,.78,-1.00,mats.steel)
 for(let i=0;i<3;i++)box(g,.26,.035,.22,-.73,.64+i*.10,-1.22,mats.black)
 for(const x of [-.65,.55])box(g,.055,.55,.51,x,.78,1.01,mats.grill)
 for(const x of axles)for(const z of [-1.02,1.02]){
  if(x>0){
   const arch=mesh(new THREE.CylinderGeometry(.61,.61,.52,24,1,true,Math.PI/2,Math.PI),mats.black,g,x,.5,z)
   arch.rotation.x=Math.PI/2
   const edge=mesh(new THREE.TorusGeometry(.61,.031,8,24,Math.PI),mats.grill,g,x,.5,z+Math.sign(z)*.25)
  } // front fenders are integrated into each cab model
  box(g,.065,.38,.51,x+.59,.30,z,mats.rubber)
 }
 // Heavy flatbed mesh with planked deck and tie-downs.
 box(g,5.3,.19,2.38,2.02,1.18,0,mats.grill)
 for(let i=0;i<10;i++)box(g,5.19,.055,.224,2.02,1.273,-1.03+i*.229,recovery?(i%2?mats.steel:mats.grill):(i%2?mats.wood:mats.wood2))
 for(const z of [-1.2,1.2]){
  box(g,5.3,.23,.09,2.02,1.19,z,mats.steel)
  for(let x=-.4;x<4.6;x+=.51)box(g,.14,.075,.025,x,1.20,z+Math.sign(z)*.055,mats.chrome)
  box(g,5.3,.035,.025,2.02,1.09,z+Math.sign(z)*.048,mats.yellow)
 }
 box(g,.14,.24,2.40,4.70,1.12,0,mats.black)
 for(const z of [-.92,.92]){box(g,.075,.22,.35,4.74,1.11,z,mats.black);box(g,.045,.15,.30,4.79,1.12,z,mats.red);box(g,.05,.07,.14,4.81,1.15,z,mats.amber);box(g,.047,.059,.12,4.81,1.08,z,mats.white)}
 box(g,.06,.13,.44,4.80,1.10,0,mats.white)
 box(g,.19,.13,2.15,4.60,.68,0,mats.steel)
 for(const z of [-.84,.84])box(g,.06,.26,.06,4.54,.80,z,mats.steel)
 if(cargoOnly)return g
 // Base and hydraulic equipment.
 box(g,1.45,.32,2.36,PIVOT.x,1.35,0,mats.craneDark)
 cyl(g,.58,.62,.15,PIVOT.x,1.58,0,mats.black,32);cyl(g,.47,.52,.15,PIVOT.x,1.72,0,mats.steel,32)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;cyl(g,.038,.038,.05,PIVOT.x+.51*Math.cos(a),1.67,.51*Math.sin(a),mats.chrome,8)}
 box(g,.80,.66,.48,PIVOT.x+.07,1.89,-.89,mats.craneDark)
 box(g,.52,.48,.07,PIVOT.x+.07,1.91,-1.18,mats.grill)
 for(let x=PIVOT.x-.12;x<PIVOT.x+.32;x+=.10){box(g,.035,.035,.045,x,1.95,-1.24,mats.yellow);line(g,V(x,1.94,-1.24),V(x,2.12,-1.37),.024,mats.chrome)}
 if(recovery){
  for(const k of [-1,1]){box(g,4.95,.045,.16,2.00,1.305,k*.81,mats.steel);box(g,.36,.10,.40,4.67,1.25,k*.74,mats.yellow)}
  box(g,.58,.34,.52,-.38,1.56,-.89,mats.darkBlue)
  return g
 }
 // Stationary centre mark on bearing housing.
 box(g,.08,.022,.16,PIVOT.x+.07,1.808,-.52,mats.white)
 const baseArrow=mesh(new THREE.ConeGeometry(.063,.135,3),mats.white,g,PIVOT.x+.07,1.83,-.47)
 baseArrow.rotation.x=Math.PI/2
 return g
}
function createSupport(scene,x,side){
 const g=group(scene,x,.93,side*.54)
 box(g,.53,.34,1.48,0,0,side*.1,mats.craneDark)
 const slide=box(g,.39,.25,1,0,0,side*.40,mats.steel)
 const leg=group(g,0,0,side*.70)
 box(leg,.39,.70,.41,0,-.05,0,mats.cranePaint)
 const rodMesh=cyl(leg,.095,.095,1,0,-.25,0,mats.chrome)
 const pad=box(leg,.76,.11,.76,0,-.4,0,mats.grill)
 for(let i=0;i<4;i++)box(leg,.055,.22,.015,-.15+i*.1,.09,side*.215,i%2?mats.black:mats.yellow)
 // Compact housing with yellow LED lens on the exposed end of the moving leg.
 const legbox=group(leg,0,.32,side*.165)
 mesh(new RoundedBoxGeometry(.29,.19,.18,2,.025),mats.black,legbox)
 const lens=new THREE.MeshBasicMaterial({color:0x4e4119,toneMapped:false})
 mesh(new RoundedBoxGeometry(.23,.13,.035,2,.012),lens,legbox,0,0,side*.099)
 for(const x of [-1,1])box(legbox,.026,.105,.116,x*.151,0,.015*side,lens)
 sign(legbox,.21,.045,0,-.066,side*.099,'LEGBOX','','#161a1e','#c5c7c5',side<0?Math.PI:0)
 return {g,slide,leg,rod:rodMesh,pad,side,lens}
}
function hinge(g,x,z,r=.23){
 for(const side of [-1,1]){
  const plate=cyl(g,r,r,.065,x,0,side*z,mats.craneDark,28);plate.rotation.x=Math.PI/2
  const pin=cyl(g,r*.43,r*.43,.09,x,0,side*(z+.055),mats.chrome,24);pin.rotation.x=Math.PI/2
 }
}
// Dynamic hydraulic hoses and chrome cylinders share the same joint transforms.
function hose(p,points,r=.025,m=mats.black){const curve=new THREE.CatmullRomCurve3(points.map(a=>V(...a)));return mesh(new THREE.TubeGeometry(curve,22,r,7,false),m,p)}
function hoseSegments(p,n=10,r=.025){return Array.from({length:n},()=>rod(p,r,mats.black))}
function setHose(parts,a,b,lift=.27,side=.14){
 const mid=a.clone().lerp(b,.45);mid.y+=lift;mid.z+=side
 const curve=new THREE.QuadraticBezierCurve3(a,mid,b)
 for(let i=0;i<parts.length;i++)between(parts[i],curve.getPoint(i/parts.length),curve.getPoint((i+1)/parts.length))
}
// Fixed-length barrels with articulated pin ends; only the exposed chrome rod changes length.
function cylinder(parent,barrelMaterial=mats.craneDark,scale=1){
 const r=x=>x*scale
 return {scale,barrel:rod(parent,r(.115),barrelMaterial),rod:rod(parent,r(.067),mats.chrome),gland:rod(parent,r(.136),mats.steel),head:rod(parent,r(.138),mats.cranePaint),
 pinA:rod(parent,r(.105),mats.steel),pinB:rod(parent,r(.095),mats.steel),line:rod(parent,r(.025),mats.chrome)}
}
function setFixedCylinder(c,a,b,barrelLength){
 const delta=b.clone().sub(a),len=Math.max(.01,delta.length()),dir=delta.normalize(),k=c.scale
 const joint=a.clone().addScaledVector(dir,Math.min(barrelLength,len-.017))
 between(c.barrel,a,joint);between(c.rod,joint,b)
 between(c.gland,joint.clone().addScaledVector(dir,-.037*k),joint.clone().addScaledVector(dir,.032*k))
 between(c.head,a,a.clone().addScaledVector(dir,.09*k))
 between(c.line,a.clone().add(V(0,0,.125*k)),joint.clone().add(V(0,0,.125*k)))
 c.pinA.position.copy(a);c.pinB.position.copy(b)
 c.pinA.scale.set(1,.30*k,1);c.pinB.scale.set(1,.30*k,1)
 c.pinA.rotation.set(Math.PI/2,0,0);c.pinB.rotation.set(Math.PI/2,0,0)
}
const vec=q=>V(q.x,q.y,q.z)
function clevis(parent,p,from,k=1){
 for(const side of [-1,1]){
  const off=side*.11*k
  line(parent,V(from.x,from.y,p.z+off),V(p.x,p.y,p.z+off),.075*k,mats.craneDark)
  const ear=cyl(parent,.104*k,.104*k,.045*k,p.x,p.y,p.z+off,mats.craneEdge,20);ear.rotation.x=Math.PI/2
 }
}
function crossPin(parent,r,len,material=mats.chrome){const pin=cyl(parent,r,r,len,0,0,0,material,20);pin.rotation.x=Math.PI/2;return pin}
// Articulated polymer carrier links, rendered in instances rather than one draw per link.
// Every stage gets a fixed-length U-shaped carrier; the bend rolls out with the stage.
function createCarrier(parent){
 const count=22,pitch=(1.17+Math.PI*.065)/count,w=.066,h=.035
 const parts=[]
 for(const z of [-w/2,w/2])parts.push(new THREE.BoxGeometry(pitch*.90,h,.014).translate(0,0,z))
 for(const x of [-pitch*.32,pitch*.32])parts.push(new THREE.BoxGeometry(.011,.011,w).translate(x,0,0))
 const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose())
 const links=new THREE.InstancedMesh(geo,mats.craneDark,count)
 const pins=new THREE.InstancedMesh(geoCyl(.012,.012,w+.023,10),mats.steel,count)
 const hoses=new THREE.InstancedMesh(geoCyl(.011,.011,1,8),mats.rubber,count*2)
 for(const o of [links,pins,hoses]){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;parent.add(o)}
 return {links,pins,hoses,count,dummy:new THREE.Object3D()}
}
function updateCarrier(carrier,chain){
 const {links,pins,hoses,count,dummy}=carrier,total=chainLength(chain)
 dummy.scale.set(1,1,1)
 for(let i=0;i<count;i++){
  const p=chainSample(chain,(i+.5)*total/count)
  dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,0,p.angle);dummy.updateMatrix();links.setMatrixAt(i,dummy.matrix)
  dummy.position.set(p.x-Math.cos(p.angle)*total/count*.39,p.y-Math.sin(p.angle)*total/count*.39,p.z)
  dummy.rotation.set(Math.PI/2,0,0);dummy.updateMatrix();pins.setMatrixAt(i,dummy.matrix)
  for(let j=0;j<2;j++){
   const a=chainSample(chain,i*total/count),b=chainSample(chain,(i+1)*total/count),z=chain.z+(j-.5)*.028
   const av=V(a.x,a.y,z),bv=V(b.x,b.y,z),delta=bv.clone().sub(av)
   dummy.position.copy(av).add(bv).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(V(0,1,0),delta.clone().normalize());dummy.scale.set(1,delta.length()+.002,1);dummy.updateMatrix();hoses.setMatrixAt(i*2+j,dummy.matrix);dummy.scale.set(1,1,1)
  }
 }
 for(const o of [links,pins,hoses])o.instanceMatrix.needsUpdate=true
}
// Rack-and-pinion slewing: two opposing horizontal cylinders, one fixed
// pair of barrels and one translating rack. The mast alone turns.
function createSlewDrive(scene){
 const g=group(scene,PIVOT.x+.57,1.78,PIVOT.z)
 box(g,.32,.34,.76,0,0,0,mats.craneDark)
 box(g,.46,.06,1.94,0,-.22,0,mats.cranePaint)
 const rods=[],rack=box(g,.11,.12,.52,0,0,0,mats.steel)
 for(const side of [-1,1]){
  const barrel=cyl(g,.134,.134,.65,0,0,side*.86,mats.cranePaint,28);barrel.rotation.x=Math.PI/2
  for(const at of [.535,1.185]){
   const cap=cyl(g,.166,.166,.075,0,0,side*at,mats.craneDark,28);cap.rotation.x=Math.PI/2
   for(let i=0;i<6;i++){const t=i*Math.PI/3;const bolt=cyl(g,.018,.018,.027,Math.cos(t)*.14,Math.sin(t)*.14,side*(at+(at>.8?.046:-.046)),mats.chrome,8);bolt.rotation.x=Math.PI/2}
  }
  const gland=cyl(g,.093,.093,.072,0,0,side*.485,mats.steel,24);gland.rotation.x=Math.PI/2
  box(g,.115,.08,.12,.07,.15,side*.96,mats.steel)
  hose(g,[[.07,.18,side*.96],[.18,.25,side*.88],[.24,.23,side*.57],[.22,-.04,side*.26]],.024)
  hose(g,[[-.05,.14,side*1.12],[-.13,.21,side*.96],[-.16,.19,side*.59],[-.15,.04,side*.33]],.021)
  rods.push({mesh:rod(g,.067,mats.chrome),side})
 }
 // Small hydraulic manifold and blue centre-status lamp on the static base.
 box(g,.23,.18,.20,.08,.22,-.12,mats.craneEdge)
 const lampMaterial=material(0x28496c,.15,.45,{emissive:0x438cff,emissiveIntensity:0})
 cyl(g,.045,.045,.025,.08,.33,-.12,lampMaterial,16)
 return {rack,rods,lampMaterial}
}
// Detachable hydraulic fly-jib. Reinforced attachment fork, four-bar
// articulation, nested box sections and two tidy banks of extension cylinders.
function createFlyJib(head,skin='ms',unbranded=false){
 const adapter=group(head)
 mesh(new RoundedBoxGeometry(.99,.28,.32,3,.035),mats.cranePaint,adapter,-.48,0,0)
 for(const side of [-1,1]){
  box(adapter,.51,.31,.065,-.23,0,side*.175,mats.craneEdge)
  box(adapter,.14,.14,.085,-.58,-.11,side*.165,mats.craneDark)
  for(const x of [-.60,-.24]){const p=cyl(adapter,.044,.044,.085,x,0,side*.18,mats.chrome,16);p.rotation.x=Math.PI/2}
 }
 crossPin(adapter,.105,.48);hinge(adapter,0,.205,.15)
 const g=group(adapter)
 mesh(new RoundedBoxGeometry(FLY_LEN-.08,.32,.31,3,.035),mats.cranePaint,g,(FLY_LEN-.08)/2,0,0)
 box(g,FLY_LEN-.38,.025,.26,1.54,.171,0,mats.craneEdge)
 // Attachment clevises and pin bearings on the short lifting linkage.
 const j=flyArticulation(0)
 clevis(adapter,j.base,{x:j.base.x+.10,y:-.075},.64)
 clevis(adapter,j.pivot,{x:j.pivot.x,y:-.07},.64)
 clevis(g,j.local,{x:j.local.x+.11,y:0},.72)
 const lift=cylinder(adapter,mats.craneDark,.80)
 const rockerPin=crossPin(adapter,.052,.49)
 const rockers=[],couplers=[]
 for(const side of [-1,1]){
  rockers.push(rod(adapter,.052,mats.craneEdge))
  couplers.push(rod(adapter,.045,mats.craneDark))
  for(const pos of [j.pivot,j.base]){
   const pin=cyl(adapter,.044,.044,.055,pos.x,pos.y,side*.229,mats.chrome,16);pin.rotation.x=Math.PI/2
  }
  const cp=cyl(g,.052,.052,.065,j.local.x,j.local.y,side*.227,mats.steel,18);cp.rotation.x=Math.PI/2
 }
 const liftHose=hoseSegments(adapter,10,.018)
 // Outer telescopic sleeve with replaceable wear pads, a nose collar and
 // recessed fasteners. Steel pipes run along the top/inner corners.
 for(const side of [-1,1]){
  line(g,V(.36,.157,side*.113),V(FLY_LEN-.24,.157,side*.113),.015,mats.chrome)
  for(const x of [.58,1.36,2.12,2.65])box(g,.069,.042,.05,x,.172,side*.113,mats.steel)
  box(g,.14,.345,.055,FLY_LEN-.15,0,side*.157,mats.craneEdge)
  for(const y of [-.11,.11])box(g,.093,.049,.035,FLY_LEN-.20,y,side*.144,mats.silver)
 }
 box(g,.12,.365,.343,FLY_LEN-.13,0,0,mats.craneDark)
 if(!unbranded)sign(g,.83,.115,.98,-.064,.159,skin==='ms'?'MS FLY':skin.toUpperCase(),'','#292e32','#ffffff')
 const sections=[],pistons=[],brackets=[],feeds=[]
 for(let i=0;i<FLY_COUNT;i++){
  const t=flyTelescopeLayout(0)[i],h=.265-i*.027,d=.275-i*.028
  const stage=group(g,t.childStart,0,0)
  mesh(new RoundedBoxGeometry(FLY_STAGE_LEN,h,d,2,.014),i%2?mats.grill:mats.craneEdge,stage,FLY_STAGE_LEN/2,0,0)
  // Differently sized end collars show the six nested stages.
  box(stage,.105,h+.025,d+.027,FLY_STAGE_LEN-.065,0,0,mats.craneDark)
  for(const side of [-1,1]){
   box(stage,.087,.037,.028,FLY_STAGE_LEN-.105,-h*.37,side*d*.50,mats.silver)
   const bolt=cyl(stage,.017,.017,.026,FLY_STAGE_LEN-.066,h*.22,side*(d/2+.015),mats.chrome,8);bolt.rotation.x=Math.PI/2
  }
  sections.push(stage)
  pistons.push(cylinder(g,mats.craneDark,.31))
  // Each cylinder base moves with its parent. Its rod end follows the
  // child stage. No supports or pipes float above the telescope.
  const parent=group(g),child=group(g)
  const parentY=i===0?.14:(.265-(i-1)*.027)/2, childY=h/2
  const parentZ=t.side*(i===0?.155:(.275-(i-1)*.028)/2),childZ=t.side*d/2
  const createBracket=(mount,endpoint,y,z)=>{
   line(mount,V(0,y-.019,z),V(0,endpoint.y,endpoint.z),.033,mats.cranePaint)
   box(mount,.095,.058,.08,0,y-.015,z,mats.craneDark)
   for(const off of [-.043,.043]){
    const lug=cyl(mount,.041,.041,.022,0,endpoint.y,endpoint.z+off,mats.craneEdge,16);lug.rotation.x=Math.PI/2
   }
   const pin=cyl(mount,.023,.023,.117,0,endpoint.y,endpoint.z,mats.chrome,16);pin.rotation.x=Math.PI/2
  }
  createBracket(parent,t.a,parentY,parentZ);createBracket(child,t.b,childY,childZ)
  brackets.push({parent,child})
  feeds.push({parts:hoseSegments(g,5,.012),y:parentY,z:parentZ})
 }
 const nose=group(g,FLY_LEN,0,0)
 box(nose,.17,.19,.22,-.025,0,0,mats.craneDark);crossPin(nose,.065,.27)
 return {adapter,g,lift,rockerPin,rockers,couplers,liftHose,sections,pistons,brackets,feeds,nose}
}
function syncFly(f,s){
 f.adapter.visible=s.flyMounted
 if(!s.flyMounted)return
 f.g.rotation.z=s.flyAngle*DEG
 const j=flyArticulation(s.flyAngle)
 setFixedCylinder(f.lift,vec(j.base),vec(j.rocker),FLY_LIFT_BARREL)
 f.rockerPin.position.copy(vec(j.rocker))
 for(let i=0;i<2;i++){
  const z=i===0?-.22:.22
  between(f.rockers[i],V(j.pivot.x,j.pivot.y,z),V(j.rocker.x,j.rocker.y,z))
  between(f.couplers[i],V(j.rocker.x,j.rocker.y,z),V(j.coupler.x,j.coupler.y,z))
 }
 setHose(f.liftHose,V(-.64,-.11,.158),V(j.base.x+.04,j.base.y,.095),.045,.08)
 for(const t of flyTelescopeLayout(s.flyExt)){
  const i=t.i
  f.sections[i].position.x=t.childStart
  setFixedCylinder(f.pistons[i],vec(t.a),vec(t.b),FLY_TELE_BARREL)
  f.brackets[i].parent.position.x=t.a.x
  f.brackets[i].child.position.x=t.b.x
  const feed=f.feeds[i]
  setHose(feed.parts,V(t.a.x+.13,feed.y,feed.z),V(t.a.x+.12,t.a.y,t.a.z),.035,t.side*.03)
 }
 f.nose.position.x=FLY_LEN+s.flyExt
}
// Earth auger: suspension, hydraulic feed rod, gearbox and actual helical steel flight.
function createAuger(scene){
 const root=group(scene),feed=group(root),shaft=group(feed)
 box(root,.30,.15,.28,0,1.53,0,mats.craneDark)
 cyl(root,.13,.13,.62,0,1.24,0,mats.cranePaint,24)
 const piston=rod(root,.072,mats.chrome)
 box(feed,.32,.25,.30,0,1.05,0,mats.yellow)
 cyl(feed,.18,.18,.12,0,.87,0,mats.steel,24)
 cyl(shaft,.066,.066,.92,0,.47,0,mats.steel,20)
 const points=[],indices=[],turns=3.4,steps=144
 for(let i=0;i<=steps;i++){
  const t=i/steps,a=t*turns*Math.PI*2,y=.08+t*.79
  for(const r of [.065,.265])points.push(r*Math.cos(a),y,r*Math.sin(a))
  if(i<steps){const k=i*2;indices.push(k,k+1,k+2,k+2,k+1,k+3)}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals()
 const flight=material(0x41484b,.76,.48,{side:THREE.DoubleSide})
 mesh(geo,flight,shaft)
 const bit=mesh(new THREE.ConeGeometry(.11,.19,6),mats.steel,shaft,0,.055,0);bit.rotation.z=Math.PI
 for(const side of [-1,1]){box(shaft,.18,.045,.075,side*.17,.12,0,mats.chrome)}
 hose(root,[[.12,1.52,.12],[.28,1.38,.14],[.27,1.16,.14],[.12,1.03,.12]],.025)
 return {root,feed,shaft,piston}
}
function createBuilding(scene,floor){
 const g=group(scene), b=BUILDING,w=b.xMax-b.xMin,d=b.zMax-b.zMin,z=(b.zMin+b.zMax)/2,h=floor*b.story
 for(let i=1;i<=floor;i++){
  const y=i*b.story
  box(g,w,b.slab,d,0,y-b.slab/2,z,mats.concrete)
  box(g,w,.11,.07,0,y-.16,b.zMin-.015,mats.gray)
  sign(g,.78,.195,-3.6,y-.13,b.zMin-.06,String(i)+'. SPRAT','','#3c494d','#ffffff',Math.PI)
  // Exposed rebar stubs are located just behind the outer corner columns.
  for(const x of [-4.15,4.15])box(g,.32,.12,.32,x,y+.06,b.zMax-.3,mats.gray)
  if(i===floor){
   // Keep the front unloading edge unobstructed; railing on the far edge only.
   for(let x=-4.25;x<=4.25;x+=.85)box(g,.045,.90,.045,x,y+.45,b.zMax-.12,mats.yellow)
   box(g,8.5,.055,.055,0,y+.9,b.zMax-.12,mats.yellow)
  }
 }
 for(const x of [b.xMin+.23,b.xMax-.23])for(const z0 of [b.zMin+.23,b.zMax-.23]){
  box(g,.42,h,.42,x,h/2,z0,mats.concrete)
  for(const a of [-.11,.11])for(const c of [-.11,.11])cyl(g,.018,.018,.32,x+a,h+.16,z0+c,mats.rust,8)
 }

 batchStatic(g);return g
}
function createDrillGround(scene){
 const g=group(scene),dark=new THREE.MeshBasicMaterial({color:0x211a14})
 const hole=mesh(new THREE.CircleGeometry(.285,40),dark,g,0,.028,0);hole.rotation.x=-Math.PI/2
 const lip=mesh(new THREE.TorusGeometry(.31,.047,8,40),mats.rust,g,0,.035,0);lip.rotation.x=-Math.PI/2
 const soil=group(g)
 const dirt=material(0x76543b,.02,.99)
 for(let i=0;i<20;i++){const a=i*2.39996,r=.35+(i%6)*.052;const rock=mesh(new THREE.DodecahedronGeometry(.075+(i%4)*.018,0),dirt,soil,Math.cos(a)*r,.043,Math.sin(a)*r);rock.scale.y=.48}
 return {root:g,hole,lip,soil}
}
function crane(scene,skin='ms',unbranded=false){
 const label=skin==='ms'?'MS':skin.toUpperCase(),bg=({atlas:'#9c4d15',effer:'#806012',hmf:'#164b86',ferrari:'#a9232c'})[skin]||(skin==='ms'||skin==='hiab'?'#24272a':'#a81e26')

 const slewDrive=createSlewDrive(scene)
 const yaw=group(scene,PIVOT.x,PIVOT.y,PIVOT.z)
 // High upright mast on the slewing ring. In transport the first arm descends
 // from its upper hinge, and the outer arm folds diagonally back up alongside it.
 const columnHeight=PIVOT.y-1.76
 mesh(new RoundedBoxGeometry(.14,columnHeight,.48,3,.025),mats.craneDark,yaw,-.28,-columnHeight/2,0)
 for(const z of [-.21,.21])mesh(new RoundedBoxGeometry(.52,columnHeight,.105,3,.025),mats.cranePaint,yaw,-.02,-columnHeight/2,z)
 box(yaw,.45,.18,.43,-.02,-columnHeight+.12,0,mats.craneDark)
 clevis(yaw,MAIN_CYL_BASE,{x:.22,y:MAIN_CYL_BASE.y},1.24)
 box(yaw,.65,.23,.63,-.06,-columnHeight+.11,0,mats.craneDark)
 for(const z of [-.29,.29]){
  box(yaw,.37,columnHeight-.28,.07,-.11,-columnHeight/2,z,mats.cranePaint)
  box(yaw,.14,.17,.14,.12,-columnHeight+.25,z,mats.steel)
  hose(yaw,[[-.16,-columnHeight+.05,z],[-.29,-columnHeight*.78,z+.03],[-.27,-columnHeight*.43,z+.04],[-.22,-.22,z+.04],[.10,-.06,z]],.031)
  hose(yaw,[[.02,-columnHeight+.12,z],[.06,-columnHeight*.70,z],[.06,-.30,z],[.20,-.08,z]],.023,mats.steel)
  for(const y of [-columnHeight*.24,-columnHeight*.52,-columnHeight*.79])box(yaw,.25,.07,.065,-.11,y,z,mats.steel)
 }
 if(!unbranded)sign(yaw,.45,.19,-.08,-.54,.265,label,'',bg,'#ffffff',0)
 for(let i=0;i<5;i++)box(yaw,.11,.07,.05,-.27,-columnHeight+.17+i*.13,.29,mats.chrome)
 // Rotating index tab aligns with the stationary mark at transport heading.
 const mark=mesh(new THREE.ConeGeometry(.063,.135,3),mats.white,yaw,.52,-columnHeight+.067,.07)
 mark.rotation.z=-Math.PI/2
 hinge(yaw,0,.28,.26)
 const main=group(yaw)
 mesh(new RoundedBoxGeometry(L1-.12,.46,.43,3,.055),mats.cranePaint,main,(L1-.12)/2,0,0)
 box(main,L1-.35,.035,.44,1.4,.248,0,mats.craneEdge)
 for(const z of [-.25,.25]){
   box(main,L1-.55,.045,.055,1.42,-.22,z,mats.black)
   hose(main,[[.15,-.13,z],[.42,-.19,z],[1.16,-.19,z],[2.23,-.15,z],[L1-.13,.09,z]],.027)
   hose(main,[[.16,-.04,z],[.49,-.095,z],[1.42,-.095,z],[2.43,-.05,z],[L1-.10,.16,z]],.022,mats.steel)
   for(const x of [.47,1.52,2.35])box(main,.085,.17,.06,x,-.127,z,mats.steel)
   if(!unbranded)sign(main,1.32,.33,1.23,.057,z-(Math.sign(z)*.025),label,'CRANE',bg,'#ffffff',z<0?Math.PI:0)
   box(main,.19,.17,.065,2.52,-.11,z,mats.craneDark);cyl(main,.045,.045,.09,2.51,-.1,z,mats.chrome).rotation.x=Math.PI/2
 }
 // Separate clevises for the almost-vertical lift cylinder and the long knuckle cylinder.
 clevis(main,MAIN_CYL_HEAD,{x:MAIN_CYL_HEAD.x,y:-.09},1.0)
 clevis(main,ELBOW_CYL_BASE,{x:ELBOW_CYL_BASE.x,y:-.16},1.0)
 clevis(main,LINK_PIVOT,{x:LINK_PIVOT.x,y:-.06},1.0)
 // Short welded saddle on the first boom, alongside the lift-cylinder clevis.
 const seat=PARK_SUPPORT_LOCAL,base=PARK_SUPPORT_ROOT
 const saddle=group(main)
 // Tapered gussets and short transverse pin; it moves with the first arm.
 const shape=new THREE.Shape()
 shape.moveTo(base.x-.23,base.y+.04);shape.lineTo(base.x+.15,base.y+.04)
 shape.lineTo(seat.x+.08,seat.y-.06);shape.lineTo(seat.x-.08,seat.y-.06);shape.closePath()
 for(const z of [seat.z-.085,seat.z+.065]){
  const plate=mesh(new THREE.ExtrudeGeometry(shape,{depth:.047,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:1,steps:1}),mats.cranePaint,saddle,0,0,z)
 }
 box(saddle,.38,.085,.20,base.x-.035,base.y,seat.z+.055,mats.craneDark)
 const seatPin=cyl(saddle,.045,.045,.245,seat.x,seat.y,seat.z,mats.chrome,24);seatPin.rotation.x=Math.PI/2
 for(const k of [-1,1])cyl(saddle,.064,.064,.028,seat.x,seat.y,seat.z+k*.12,mats.steel,24).rotation.x=Math.PI/2
 // Pad below the contact point, distinct from the pin.
 box(saddle,.19,.075,.19,seat.x,seat.y-.075,seat.z,mats.rubber)
 // Extended hinge pin and cheek plates put the outer boom in a parallel side plane.
 hinge(main,L1,.24,.225)
 const side=Math.sign(JIB_OFFSET),span=Math.abs(JIB_OFFSET)
 const sidePin=cyl(main,.105,.105,span+.52,L1,0,JIB_OFFSET/2,mats.chrome,28);sidePin.rotation.x=Math.PI/2
 for(const z of [side*.245,JIB_OFFSET-side*.185,JIB_OFFSET+side*.205]){
  const collar=cyl(main,.205,.205,.07,L1,0,z,mats.craneDark,28);collar.rotation.x=Math.PI/2
 }
 box(main,.22,.24,.26,L1-.10,0,side*.32,mats.craneDark)
 const endPin=cyl(main,.115,.115,.075,L1,0,JIB_OFFSET+side*.25,mats.chrome,24);endPin.rotation.x=Math.PI/2
 const jib=group(main,L1,0,JIB_OFFSET)
 hinge(jib,0,.19,.175)
 mesh(new RoundedBoxGeometry(L2-.14,.37,.34,3,.04),mats.craneDark,jib,(L2-.14)/2,0,0)
 box(jib,1.04,.40,.35,.62,0,0,mats.cranePaint);box(jib,L2-.28,.035,.35,1.18,.202,0,mats.craneEdge)
 for(const z of [-.19,.19]){
   hose(jib,[[.15,.09,z],[.41,.15,z],[1.0,.145,z],[1.70,.14,z],[2.35,.10,z]],.024)
   hose(jib,[[.10,.03,z],[.39,.07,z],[1.24,.07,z],[2.35,.03,z]],.021,mats.steel)
   for(const x of [.40,1.15,1.95])box(jib,.07,.13,.045,x,.10,z,mats.steel)
   if(!unbranded)sign(jib,.90,.18,1.40,-.05,z-Math.sign(z)*.013,skin==='ms'?'MS 260':label,'',bg,'#ffffff',z<0?Math.PI:0)
 }
 // The second actuator is pinned to the underside of the FIRST boom.
 // A fixed-length rocker and couplers drive the offset outer boom across its hinge.
 const rockers=[rod(main,.079,mats.craneDark),rod(main,.079,mats.craneDark)]
 const rockerPin=crossPin(main,.080,Math.abs(JIB_OFFSET)+.34)
 const rockerFixedPin=crossPin(main,.074,.32);rockerFixedPin.position.copy(vec(LINK_PIVOT))
 clevis(jib,LINK_JIB,{x:LINK_JIB.x,y:.14},.85)
 const jibLinkPin=crossPin(jib,.065,.32);jibLinkPin.position.copy(vec(LINK_JIB))
 const knuckleLinks=[rod(main,.053,mats.craneEdge),rod(main,.053,mats.craneEdge)]
 const telescopes=[],extensionCylinders=[],carriers=[],stageMounts=[]
 const carrierFeed=Array.from({length:2},()=>Array.from({length:5},()=>rod(jib,.013,mats.rubber)))
 // Individual cylinders on the top of each nested stage; the parent and child
 // positions determine actual stroke, independently of boom articulation.
 for(let i=0;i<TELE_COUNT;i++){
  const g=group(jib,TELE_START,0,0),len=TELE_LEN
  mesh(new RoundedBoxGeometry(len,.30-i*.047,.27-i*.045,2,.014),i%2===0?mats.steel:mats.grill,g,len/2,0,0)
  box(g,.13,.33-i*.048,.30-i*.045,len-.04,0,0,mats.craneDark)
  box(g,len-.10,.025,.04,len/2,.16-i*.024,0,mats.chrome)
  // Wear pads and guide shoes in the end collar.
  for(const z of [-1,1]){
   box(g,.10,.045,.04,len-.14,-.125+i*.022,z*(.13-i*.023),mats.silver)
   box(g,.095,.043,.035,len-.14,.125-i*.022,z*(.13-i*.023),mats.craneEdge)
  }
  for(let j=0;j<3;j++)box(g,.05,.035,.035,.21+j*.36,.16-i*.024,.09-i*.023,mats.black)
  telescopes.push(g)
  extensionCylinders.push(cylinder(jib,mats.craneDark,.43))
  carriers.push(createCarrier(jib))
  const t=telescopeLayout(0)[i]
  const parentMount=group(jib),childMount=group(jib)
  clevis(parentMount,{x:0,y:t.a.y,z:t.a.z},{x:0,y:i===0?.17:.14-(i-1)*.023},.48)
  clevis(childMount,{x:0,y:t.b.y,z:t.b.z},{x:0,y:.14-i*.02},.48)
  // End plates secure the hose chain to its parent and child.
  box(parentMount,.055,.045,.11,t.chain.x0-t.a.x,t.chain.y,t.chain.z,mats.steel)
  box(childMount,.055,.045,.11,t.chain.x1-t.b.x,t.chain.y+.13,t.chain.z,mats.steel)
  stageMounts.push({parentMount,childMount})
 }
 const head=group(jib,L2,0,0)
 box(head,.23,.25,.29,-.03,0,0,mats.cranePaint)
 const pin=cyl(head,.075,.075,.34,.04,0,0,mats.chrome,24);pin.rotation.x=Math.PI/2
 // Open lug on the inner-facing side of the telescopic nose. It matches the moving saddle on the first arm.
 const lug=group(head,PARK_LOCAL.u-L2,PARK_LOCAL.v,PARK_LOCAL.side)
 const fork=mesh(new THREE.TorusGeometry(.062,.022,10,28,Math.PI*1.48),mats.craneEdge,lug)
 fork.rotation.z=Math.PI*.52
 box(head,.16,.23,.10,PARK_LOCAL.u-L2,-.22,PARK_LOCAL.side,mats.craneDark)
 for(const dx of [-.052,.052]){const bolt=cyl(lug,.018,.018,.04,dx,-.07,0,mats.chrome,8);bolt.rotation.x=Math.PI/2}
 const cylinders=[cylinder(yaw),cylinder(main,mats.black)],hoses=[hoseSegments(scene),hoseSegments(scene)]
 const hook=group(scene)
 box(hook,.18,.15,.15,0,.09,0,mats.yellow)
 const loop=mesh(new THREE.TorusGeometry(.11,.032,10,28,Math.PI*1.70),mats.yellow,hook,0,-.045,0);loop.rotation.z=.4
 const latch=box(hook,.055,.16,.035,.06,-.006,0,mats.chrome);latch.rotation.z=-.40
 const grapple=group(scene)
 cyl(grapple,.14,.15,.21,0,.36,0,mats.grill,24);cyl(grapple,.13,.13,.08,0,.23,0,mats.chrome,24)
 box(grapple,.46,.13,.41,0,.14,0,mats.yellow)
 const jaws=[]
 for(const side of [-1,1]){
   const jaw=group(grapple,0,.10,side*.14)
   const clawPoints=[[0,0,0],[0,-.15,side*.17],[0,-.38,side*.20],[0,-.54,side*.04]]
   for(const x of [-.20,.20]){
    for(let i=0;i<clawPoints.length-1;i++){const a=clawPoints[i],b=clawPoints[i+1];line(jaw,V(x,a[1],a[2]),V(x,b[1],b[2]),.065,mats.craneDark)}
    line(jaw,V(x,-.53,side*.045),V(x,-.57,-side*.08),.058,mats.cranePaint)
   }
   box(jaw,.49,.08,.13,0,-.19,side*.16,mats.cranePaint)
   jaws.push({jaw,side})
 }
 const fly=createFlyJib(head,skin,unbranded),auger=createAuger(scene)
 const link=rod(scene,.085,mats.steel)
 const slings=Array.from({length:4},()=>box(scene,.060,1,.013,0,0,0,mats.webbing))
 const slingTails=Array.from({length:4},()=>box(scene,.060,1,.013,0,0,0,mats.webbing))
 const slingRing=group(scene)
 mesh(new THREE.TorusGeometry(.068,.016,10,24),mats.steel,slingRing)
 const slingSleeve=Array.from({length:4},()=>box(scene,.075,1,.018,0,0,0,mats.webbingDark))
 if(skin!=='ms'){
  // Distinct cosmetic reinforcement plates, hydraulic routing and collars.
  // Articulation/pivots remain exactly the original MS game mechanism.
  const isHiab=skin==='hiab',isFassi=skin==='fassi',red=material(({hmf:0x245fa6,atlas:0xe57926,effer:0xe8b82e,ferrari:0xb7232f})[skin]||(isFassi?0xbc2630:0xc9282a),.35,.64)
  const edge=material(({atlas:0x9d4d1c,effer:0xa57c1b,hmf:0x153e70,ferrari:0x6d1925})[skin]||(isHiab?0x45484b:0x821c23),.45,.58)
  for(const side of [-1,1]){
   const z=side*.25
   if(isFassi){
    for(const x of [.50,2.10]){const plate=box(main,.46,.14,.09,x,.205,z,red);plate.rotation.z=x<1?.19:-.19}
    hose(main,[[.22,.11,z],[.65,.24,z],[1.65,.24,z],[2.40,.12,z]],.023,mats.steel)
    box(jib,.42,.15,.075,.45,-.12,side*.19,red)
   }else if(isHiab){
    box(main,.19,.37,.055,.28,.035,z,mats.red)
    box(jib,.45,.075,.052,1.98,.143,side*.18,mats.red)
    for(let i=0;i<3;i++)box(yaw,.08,.25,.055,-.13+i*.09,-1.14,side*.30,mats.black)
    hose(main,[[.1,.14,z],[.48,.19,z],[1.50,.19,z],[2.40,.19,z]],.027,mats.black)
   }else if(['hmf','atlas','effer','ferrari'].includes(skin)){
    const k=['hmf','atlas','effer','ferrari'].indexOf(skin)
    box(main,.54+k*.10,.08,.058,.73,.235,z,edge)
    box(main,.32,.16,.058,2.04,-.045,z,red)
    for(let i=0;i<2+k%2;i++)box(jib,.12,.06,.045,.36+i*.23,.18,side*.17,edge)
    hose(main,[[.19,.14,z],[.55,.19+k*.008,z],[1.76,.19+k*.008,z],[2.39,.13,z]],.024,k%2?mats.steel:mats.black)
   }else{
    box(main,.66,.08,.065,.60,.24,z,edge);box(main,.68,.08,.065,1.90,.24,z,edge)
    for(let j=0;j<3;j++)box(jib,.12,.10,.045,.38+j*.22,.19,side*.17,red)
    hose(jib,[[.13,.17,side*.16],[.6,.23,side*.16],[1.5,.23,side*.16],[2.25,.19,side*.16]],.023,mats.steel)
   }
  }
  if(!isHiab)scene.traverse(o=>{if(o.isMesh){if(o.material===mats.cranePaint)o.material=red;else if(o.material===mats.craneEdge)o.material=edge}})
 }
 return {fly,auger,slewDrive,yaw,main,jib,rockers,rockerPin,knuckleLinks,telescopes,extensionCylinders,carriers,stageMounts,carrierFeed,head,cylinders,hoses,hook,grapple,jaws,link,slings,slingTails,slingRing,slingSleeve}
}
// Parking service: separate single straight boom, not the MS model.
function createRecoveryCrane(root){
 const blue=material(0x2464a9,.35,.64),dark=material(0x164174,.40,.64)
 const yaw=group(root,PIVOT.x,PIVOT.y,0),h=PIVOT.y-1.80
 mesh(new RoundedBoxGeometry(.51,h,.55,3,.05),blue,yaw,-.08,-h/2,0)
 box(yaw,.76,.23,.72,0,-h+.12,0,dark);hinge(yaw,0,.31,.27)
 clevis(yaw,RECOVERY_CYL_BASE,{x:0,y:RECOVERY_CYL_BASE.y},1.12)
 const main=group(yaw)
 mesh(new RoundedBoxGeometry(RECOVERY_LEN,.44,.42,3,.04),blue,main,RECOVERY_LEN/2,0,0)
 box(main,.16,.48,.46,RECOVERY_LEN-.03,0,0,dark)
 for(const k of [-1,1]){
  sign(main,1.0,.24,1.35,.03,k*.216,'HYVA','','#2464a9','#ffffff',k<0?Math.PI:0)
  hose(main,[[.12,.12,k*.23],[.6,.17,k*.23],[2.0,.17,k*.23],[2.85,.13,k*.23]],.024,mats.black)
  for(const x of [.45,1.3,2.25])box(main,.075,.10,.04,x,.155,k*.23,mats.steel)
 }
 clevis(main,RECOVERY_CYL_HEAD,{x:RECOVERY_CYL_HEAD.x,y:0},.95)
 const lift=cylinder(yaw,dark,1),stages=[]
 for(let i=0;i<RECOVERY_STAGES;i++){
  const len=2.02,g=group(main,RECOVERY_LEN-len,0,0)
  mesh(new RoundedBoxGeometry(len,.35-i*.05,.34-i*.052,3,.025),i===0?blue:mats.steel,g,len/2,0,0)
  box(g,.115,.38-i*.052,.37-i*.052,len-.035,0,0,dark)
  stages.push(g)
 }
 const head=group(main,RECOVERY_LEN,0,0);box(head,.20,.22,.22,0,0,0,dark);crossPin(head,.063,.33)
 const hook=group(root);box(hook,.17,.14,.16,0,.09,0,mats.yellow)
 mesh(new THREE.TorusGeometry(.105,.031,10,28,Math.PI*1.70),mats.yellow,hook,0,-.045,0).rotation.z=.4
 const link=rod(root,.065,mats.steel)
 const frame=group(root);box(frame,.21,.15,.21,0,.09,0,mats.steel)
 const spine=box(frame,1,.115,.15,0,0,0,dark)
 const crossbars=[-1,1].map(()=>box(frame,.13,.13,1,0,0,0,blue))
 const straps=[],cradles=[]
 for(let i=0;i<4;i++){
  straps.push(box(root,.052,1,.018,0,0,0,mats.webbing))
  const g=group(root);box(g,.48,.055,.20,0,-.12,0,mats.yellow)
  for(const x of [-.23,.23]){box(g,.058,.23,.19,x,-.015,0,mats.yellow);box(g,.11,.05,.19,x*.82,.10,0,mats.steel)}
  cradles.push(g)
 }
 const hanger=rod(root,.045,mats.steel)
 return {yaw,main,lift,stages,head,hook,link,frame,spine,crossbars,straps,cradles,hanger}
}
function syncRecoveryCrane(cr,s,pose,tip,hook){
 cr.yaw.rotation.y=s.yaw*DEG;cr.main.rotation.z=pose.mainAngle*DEG
 const a=pose.mainAngle*DEG
 const h=RECOVERY_CYL_HEAD
 setFixedCylinder(cr.lift,vec(RECOVERY_CYL_BASE),V(h.x*Math.cos(a)-h.y*Math.sin(a),h.x*Math.sin(a)+h.y*Math.cos(a),0),.98)
 const recoveryStrokes=sequentialStrokes(s.extension,RECOVERY_EXT,RECOVERY_STAGES)
 for(let i=0;i<RECOVERY_STAGES;i++)cr.stages[i].position.x=RECOVERY_LEN-2.02+recoveryStrokes[i].childTravel
 cr.head.position.x=RECOVERY_LEN+s.extension
 cr.hook.position.copy(hook);cr.hook.rotation.y=s.yaw*DEG
 between(cr.link,tip,hook.clone().add(V(0,.12,0)))
 const [w,d]=s.mission.size,angle=(s.attached?s.cargoRotation:s.yaw+s.rotation)*DEG
 // In transport the H spreader is stored lengthwise; the four wheel slings
 // are shown in working position only when the boom is open.
 const ready=s.fold!=='folded'
 cr.frame.visible=true;cr.hanger.visible=ready
 cr.frame.position.copy(ready?hook.clone().add(V(0,-.44,0)):V(2.65,1.43,0));cr.frame.rotation.y=ready?angle:0
 cr.spine.scale.x=w*.72
 cr.crossbars.forEach((b,i)=>{b.scale.z=d*1.12;b.position.x=(i?1:-1)*w*.32})
 between(cr.hanger,hook.clone().add(V(0,-.13,0)),cr.frame.position.clone().add(V(0,.10,0)))
 for(let i=0;i<4;i++){
  const x=(i<2?-1:1)*w*.32,z=(i%2?-1:1)*d*.51
  const a=V(x,0,z).applyAxisAngle(V(0,1,0),angle).add(cr.frame.position)
  const b=a.clone();b.y=s.attached?s.cargo.y+.29:a.y-(s.mission.height+.37)
  cr.straps[i].visible=cr.cradles[i].visible=ready
  between(cr.straps[i],a,b);cr.cradles[i].position.copy(b);cr.cradles[i].rotation.y=angle
 }
}
function createParkingYard(g){
 const ground=mesh(new THREE.PlaneGeometry(100,100),material(0xa8adae,.02,.96,{map:asphalt()}),g);ground.rotation.x=-Math.PI/2
 for(const k of [-1,1]){
  box(g,44,.17,2.4,0,.085,k*7.4,mats.concrete)
  for(let x=-18;x<20;x+=4.0){groundMark(g,x,k*4.2,.055,2.8,0xf1f0dd);groundMark(g,x+2,k*5.60,4,.065,0xf1f0dd)}
  for(let x=-18;x<18;x+=8){
   const b=group(g,x,0,k*19.0);const h=5.6+(Math.abs(x)%3)
   box(b,7.5,h,8,0,h/2,0,mats.wall)
   for(let y=1.65;y<h-.4;y+=1.9)for(const dx of [-2.4,0,2.4]){box(b,1.42,1.13,.06,dx,y,-k*4.05,mats.glass);box(b,1.57,.09,.15,dx,y-.61,-k*4.09,mats.gray)}
   box(b,7.7,.20,8.2,0,h,0,mats.grill)
   cyl(g,.07,.10,5.4,x,2.7,k*9.1,mats.steel);box(g,1.2,.13,.31,x,5.4,k*8.7,mats.grill)
  }
 }
 for(let x=-16;x<=16;x+=3)groundMark(g,x,0,1.2,.09,0xf4dda0)
}
function missionDecor(site,m){
 if(m.wall){
  const w=EXTRA_WALL,d=w.zMax-w.zMin
  box(site,w.xMax-w.xMin,w.height,d,(w.xMin+w.xMax)/2,w.height/2,(w.zMin+w.zMax)/2,mats.concrete)
  for(let x=w.xMin+.12;x<w.xMax;x+=.46)box(site,.025,w.height,.024,x,w.height/2,w.zMin-.016,mats.gray)
  box(site,w.xMax-w.xMin+.08,.12,d+.10,0,w.height-.03,(w.zMin+w.zMax)/2,mats.steel)
 }
 if(m.site==='tight') for(const [x,color] of [[-3.4,0x9ea5ac],[4.0,0x454c54]]){
  const c=cargoModel(site,{...m,size:[3.05,1.45],height:1.10,carColor:color});c.position.set(x,0,-4.2)
 }
 if(m.site==='breakdown'||m.site==='wreck'){const g=group(site,3.6,0,4.2);box(g,.45,.07,.35,0,.03,0,mats.black);const t=mesh(new THREE.TorusGeometry(.22,.033,6,3),mats.red,g,0,.29,0);t.rotation.z=Math.PI/2}
 if(m.site==='construction'||m.site==='quarry'||m.site==='roof')for(const [x,z] of [[-7,5],[7,5],[-7,-5],[7,-5]]){
  box(site,.35,.065,.35,x,.033,z,mats.black);cyl(site,.045,.145,.48,x,.27,z,mats.amber,12)
 }
}
function cargoModel(scene,mission){
 const g=group(scene)
 const [w,d]=mission.size, h=mission.height
 if(['paleta','sanduk','blokovi'].includes(mission.cargo)){
  for(let x=-w/2+.09;x<w/2;x+=.26)box(g,.17,.09,d,x,.14,0,mats.wood2)
  for(const z of [-d*.38,0,d*.38])box(g,w,.11,.16,0,.055,z,mats.wood)
  if(mission.cargo==='blokovi'){
   const brick=material(0x9d9f9b,.02,.94)
   const rows=3,cols=3,layers=3,bw=w/cols-.035,bd=d/rows-.035,bh=(h-.18)/layers-.012
   for(let l=0;l<layers;l++)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=(i-(cols-1)/2)*w/cols,z=(j-(rows-1)/2)*d/rows,y=.18+(l+.5)*(h-.18)/layers
    // Hollow concrete masonry blocks: side walls, end webs, two visible recesses.
    for(const dx of [-bw/2+.026,bw/2-.026])box(g,.052,bh,bd,x+dx,y,z,brick)
    for(const dz of [-bd/2+.027,0,bd/2-.027])box(g,bw-.09,bh,.045,x,y,z+dz,brick)
   }
  }else if(mission.cargo==='paleta'){
   for(let row=0;row<2;row++)for(let x of [-w*.24,w*.24])for(let z of [-d*.235,d*.235]){
    box(g,w*.46,(h-.18)/2-.018,d*.44,x,.18+(h-.18)*(.25+row*.5),z,row?mats.wood2:mats.wood)
    box(g,w*.035,(h-.18)/2-.01,d*.45,x,.18+(h-.18)*(.25+row*.5),z,mats.gray)
   }
  } else {
   box(g,w-.08,h-.18,d-.08,0,(h+.18)/2,0,mats.wood)
   for(const side of [-1,1]){for(const x of [-w/2+.10,w/2-.10])box(g,.09,h-.12,.055,x,(h+.12)/2,side*d/2,mats.wood2)
   box(g,w,.12,.05,0,.22,side*d/2,mats.wood2);box(g,w,.12,.05,0,h-.05,side*d/2,mats.wood2)}
  }
  for(const x of [-w*.38,w*.38])box(g,.055,.017,d, x,h-.007,0,mats.black)
 }else if(mission.cargo==='armatura'){
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   const z=(i-3)*.077,y=.05+j*.087
   cyl(g,.037,.037,w,0,y,z,mats.rust,10).rotation.z=Math.PI/2
   for(let x=-w*.45;x<w*.48;x+=.15)cyl(g,.041,.041,.023,x,y,z,mats.steel,8).rotation.z=Math.PI/2
  }
  for(const x of [-w*.36,w*.36]){const band=mesh(new THREE.TorusGeometry(.32,.016,6,18),mats.black,g,x,h*.46,0);band.rotation.y=Math.PI/2;band.scale.y=.61}
 }else if(mission.cargo==='profili'){
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const z=(i-1.5)*.19,y=.095+j*.20
    box(g,w,.055,.17,0,y,z,mats.steel);box(g,w,.15,.055,0,y+.095,z,mats.gray);box(g,w,.055,.17,0,y+.18,z,mats.steel)
  }
  for(const x of [-w*.35,w*.35])box(g,.07,.045,d, x,h-.035,0,mats.yellow)
 }else if(mission.cargo==='cevi'){
  for(let row=0;row<2;row++)for(let i=0;i<3-row;i++){
   const z=(i-(2-row)/2)*.34,y=.18+row*.31
   const pipe=mesh(new THREE.CylinderGeometry(.167,.167,w,32,1,true),mats.steel,g,0,y,z);pipe.rotation.z=Math.PI/2
   for(const side of [-1,1]){const r=mesh(new THREE.RingGeometry(.126,.167,32),mats.chrome,g,side*w/2,y,z);r.rotation.y=side*Math.PI/2}
   for(const x of [-w*.31,w*.31]){const wrap=cyl(g,.175,.175,.055,x,y,z,mats.black,28);wrap.rotation.z=Math.PI/2}
  }
 }else if(detailCargo(g,mission,{mesh,box,cyl,group,line,material,mats,V})){
  // Original low-poly vehicle / equipment cargo.
 }else if(mission.cargo==='bager'){
  for(const k of [-1,1]){
   mesh(new RoundedBoxGeometry(w*.72,.33,.35,3,.10),mats.rubber,g,-.18,.19,k*d*.34)
   for(let j=0;j<7;j++){cyl(g,.115,.115,.06,-w*.38+j*w*.10,.18,k*d*.50,mats.steel,16).rotation.x=Math.PI/2}
   for(let j=0;j<12;j++)box(g,.075,.035,.37,-w*.48+j*w*.066,.35,k*d*.34,mats.tread)
  }
  cyl(g,.28,.28,.16,-.16,.42,0,mats.black)
  mesh(new RoundedBoxGeometry(w*.54,.50,d*.83,3,.065),mats.yellow,g,-.27,.66,0)
  box(g,.68,.70,d*.55,-.37,1.04,-.17,mats.glass);box(g,.78,.09,d*.60,-.37,h-.04,-.17,mats.yellow)
  for(const x of [-.71,-.03])for(const z of [-.46,.13])box(g,.05,.72,.05,x,1.02,z,mats.black)
  const arm=box(g,.83,.17,.22,.38,.94,.24,mats.yellow);arm.rotation.z=-.32
  const stick=box(g,.68,.14,.18,.83,.65,.24,mats.yellow);stick.rotation.z=-.95
  line(g,V(.07,.75,.39),V(.63,.83,.39),.06,mats.steel)
  box(g,.44,.27,.54,w/2-.23,.23,.24,mats.grill)
  for(let j=0;j<4;j++)box(g,.10,.06,.075,w/2-.02,.11,.04+j*.13,mats.steel)
 }else if(mission.cargo==='greda'){
  box(g,w,.085,d,0,.043,0,mats.steel);box(g,w,h-.15,.075,0,h/2,0,mats.gray);box(g,w,.085,d,0,h-.043,0,mats.steel)
 }else if(mission.cargo==='klima'){
  mesh(new RoundedBoxGeometry(w,h-.11,d,2,.025),mats.white,g,0,h/2+.04,0)
  box(g,w*.85,.055,d*.83,0,h-.06,0,mats.grill)
  for(const x of [-w*.25,w*.25]){cyl(g,d*.21,d*.21,.035,x,h-.025,0,mats.black,30);for(let j=0;j<6;j++){const l=box(g,d*.32,.016,.040,x,h-.005,0,mats.steel);l.rotation.y=j*Math.PI/6}}
  for(let y=.12;y<h-.13;y+=.065)box(g,w*.83,.026,.036,0,y,d/2+.015,mats.gray)
  for(const x of [-w*.35,w*.35])box(g,.15,.09,d*.90,x,.045,0,mats.steel)
 }else if(mission.cargo==='betonska cev'){
  const r=d/2
  const wall=mesh(new THREE.CylinderGeometry(r,r,w,40,1,true),mats.concrete,g,0,r,0);wall.rotation.z=Math.PI/2
  const inner=mesh(new THREE.CylinderGeometry(r*.77,r*.77,w,40,1,true),new THREE.MeshStandardMaterial({color:0x737873,roughness:.94,side:THREE.DoubleSide}),g,0,r,0);inner.rotation.z=Math.PI/2
  for(const k of [-1,1]){const ring=mesh(new THREE.RingGeometry(r*.77,r,40),mats.concrete,g,k*w/2,r,0);ring.rotation.y=k*Math.PI/2}
 }else if(mission.cargo==='kamen'){
  mesh(new RoundedBoxGeometry(w,h,d,3,.025),mats.concrete,g,0,h/2,0)
  for(const k of [-1,1])for(let j=0;j<4;j++)box(g,w*.80,.012,.009,0,.12+j*.14,k*d/2,mats.gray)
 }else if(mission.cargo==='kontejner'){
  const paint=material(0x627e83,.45,.6);box(g,w,h,d,0,h/2,0,paint)
  for(const z of [-d/2,d/2]){for(let x=-w/2+.10;x<w/2;x+=.18)box(g,.035,h-.14,.055,x,h/2,z,mats.steel);for(const y of [.08,h-.08])box(g,w,.12,.085,0,y,z,mats.darkBlue)}
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])box(g,.11,h,.11,x,h/2,z,mats.darkBlue)
  for(const z of [-.39,.39]){box(g,.04,h-.2,.042,w/2+.03,h/2,z,mats.chrome);box(g,.06,.05,.21,w/2+.045,h*.48,z,mats.grill)}
 }else if(mission.cargo==='trupci'){
  const bark=material(0x654729,.04,.94),ends=material(0xc69b65,.04,.90)
  for(let row=0;row<2;row++)for(let i=0;i<3-row;i++){
   const z=(i-(2-row)/2)*.32,y=.20+row*.31
   cyl(g,.19,.19,w,0,y,z,bark,18).rotation.z=Math.PI/2
   for(const x of [-w/2-.006,w/2+.006]){cyl(g,.168,.168,.012,x,y,z,ends,24).rotation.z=Math.PI/2
   for(const r of [.06,.11,.14]){const ring=mesh(new THREE.TorusGeometry(r,.007,5,24),mats.wood,g,x+(x>0?.01:-.01),y,z);ring.rotation.y=Math.PI/2}}
  }
 }else if(mission.cargo==='barijera'){
  box(g,w,.23,d,0,.115,0,mats.concrete);box(g,w,.43,d*.68,0,.42,0,mats.concrete);box(g,w,.22,d*.48,0,.74,0,mats.concrete)
  for(const x of [-.65,.65])box(g,.22,.075,.08,x,.86,0,mats.steel)
 }else{
  box(g,w,h-.05,d,0,(h-.05)/2,0,mats.concrete)
  for(const x of [-.32,.32]){box(g,.09,.04,d+.025,x,h,0,mats.steel)}
 }

 batchStatic(g);return g
}
function targetModel(scene,mission){
 const g=group(scene);const [w,d]=mission.size, a=w+mission.tolerance*1.2,b=d+mission.tolerance*1.2
 const mat=new THREE.MeshBasicMaterial({color:0x3ef0b1,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide})
 const fill=mesh(new THREE.PlaneGeometry(a,b),mat,g,0,0,0);fill.rotation.x=-Math.PI/2;fill.castShadow=false
 const edge=new THREE.MeshBasicMaterial({color:0x68ffbe,depthWrite:false})
 for(const side of [-1,1]){
  for(const x of [-a/2+.24,a/2-.24])box(g,.48,.015,.045,x,.01,side*b/2,edge)
  for(const z of [-b/2+.22,b/2-.22])box(g,.045,.015,.44,side*a/2,.01,z,edge)
 }
 return g
}
function marker(scene,color){
 const m=mesh(new THREE.RingGeometry(.28,.33,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.74,side:THREE.DoubleSide,depthWrite:false}),scene);m.rotation.x=-Math.PI/2;m.castShadow=false;return m
}
export function createScene(canvas,options={}){
 const recovery=!!options.recovery,preview=!!options.preview
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xa3b8c7);scene.fog=new THREE.FogExp2(0xa3b8c7,.017)
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!options.capture})
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22
 const camera=new THREE.PerspectiveCamera(43,1,.1,150);camera.position.set(11.8,7.4,10.0)
 const controls=new OrbitControls(camera,canvas);controls.target.set(0,1.5,0);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=preview?2.5:5;controls.maxDistance=78;controls.maxPolarAngle=Math.PI*.485
 controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN}
 scene.add(new THREE.HemisphereLight(0xe7f5ff,0x6f6860,2.75))
 const sun=new THREE.DirectionalLight(0xfff3df,3.0);sun.position.set(-10,18,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-17;sun.shadow.camera.right=17;sun.shadow.camera.top=17;sun.shadow.camera.bottom=-17;sun.shadow.camera.near=.5;sun.shadow.camera.far=55;sun.shadow.bias=-.00025;sun.shadow.normalBias=.025;scene.add(sun)
 const fill=new THREE.DirectionalLight(0xb7d5ff,.6);fill.position.set(6,10,-8);scene.add(fill)
 let yard=null;const rig=group(scene);const truck=createTruck(rig,false,options.truck,recovery,options.unbranded);batchStatic(truck)
 const supports=[createSupport(rig,PIVOT.x+.07,1),createSupport(rig,PIVOT.x+.07,-1),createSupport(rig,3.75,1),createSupport(rig,3.75,-1)]
 const cr=recovery?createRecoveryCrane(group(rig)):crane(group(rig),options.crane,options.unbranded), hookMark=marker(scene,0xeac65e),pickupMark=marker(scene,0xffb74f)
 let cargo=[],targets=[],site=null,drillGround=null,missionId='',modeLast='orbit',quality='high'
 function resetOrbit(s){if(recovery){const side=s.mission.start[2]<0?-1:1;camera.position.set(-9.3,7.4,side*8.1);controls.target.set(.3,1.75,side*1.1);controls.update();return}const h=(s.mission.floor||0)*3;camera.position.set(h?17+h*.45:11.8,h?10+h*.93:7.4,h?-3-h*.19:10);controls.target.set(0,h?Math.max(2,h*.45):1.5,h?2.5:0);controls.update()}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w>0&&h>0){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize()
 function disposeGroup(g){g.traverse(o=>{if(o.isMesh&&o.material&&!Object.values(mats).includes(o.material)){o.material.map?.dispose();o.material.dispose()}});scene.remove(g)}
 function sync(s,mode,settings,dt){
  if(missionId!==s.mission.id){
   for(const g of [...cargo,...targets])disposeGroup(g)
   if(site)disposeGroup(site)
   if(yard)disposeGroup(yard)
   yard=group(scene)
   const world=siteForMission(s.mission)
   if(recovery)createParkingYard(yard)
   else if(preview||world==='industrial')createYard(yard)
   else createWorksite(yard,s.mission,world,{mesh,box,cyl,group,line,sign,material,mats,V,groundMark})
   batchStatic(yard)
   site=group(scene);cargo=[];targets=[];drillGround=null
   if(!preview){missionDecor(site,s.mission)
   if(s.mission.floor)createBuilding(site,s.mission.floor)
   if(s.mission.fromTruck){const t=createTruck(site,true,'renault');t.position.z=CARGO_TRUCK_Z;batchStatic(t)}
   if(s.mission.drill){drillGround=createDrillGround(site);drillGround.root.position.set(s.target.x,0,s.target.z);targets.push(targetModel(scene,s.mission))}
   else for(const item of s.items){cargo.push(cargoModel(scene,s.mission));targets.push(targetModel(scene,s.mission))}
   }
   missionId=s.mission.id;scene.fog.density=s.mission.floor?.009:.017;resetOrbit(s)
  }
  if(settings.quality!==quality){quality=settings.quality;renderer.setPixelRatio(Math.min(window.devicePixelRatio,quality==='low'?1:1.8));renderer.shadowMap.enabled=quality!=='low';sun.castShadow=quality!=='low';resize()}
  const legReady=legBoxReady(s)
  for(let i=0;i<4;i++){
   const o=supports[i],v=s.supports[i],hv=Math.min(v/.52,1),dv=Math.max(0,(v-.52)/.48),ext=.74+hv*1.62
   o.leg.position.z=o.side*ext;o.slide.position.z=o.side*(.50+hv*.77);o.slide.scale.z=.65+hv*1.45
   const end=-.26-dv*.61; o.rod.position.y=(end-.12)/2;o.rod.scale.y=Math.max(.10,-end+.12)
   o.pad.position.y=end-.015
   o.lens.color.setHex(legReady?0xffce18:0x4e4119)
  }
  const pose=getPose(s), tipLocal=V(pose.tip.x,pose.tip.y,pose.tip.z),hookLocal=V(pose.hook.x,pose.hook.y,pose.hook.z)
  rig.rotation.set(s.tilt*s.tiltDirZ*DEG,0,-s.tilt*s.tiltDirX*DEG)
  rig.position.y=Math.sin(s.tilt*DEG)*1.0
  if(recovery)syncRecoveryCrane(cr,s,pose,tipLocal,hookLocal)
  else {
  // Rack displacement is monotonic with the finite simulated slewing range.
  const rackOffset=.25*(s.yaw/SLEW_LIMITS[1])
  cr.slewDrive.rack.position.z=rackOffset
  for(const r of cr.slewDrive.rods)between(r.mesh,V(0,0,r.side*.485),V(0,0,rackOffset+r.side*.21))
  cr.slewDrive.lampMaterial.emissiveIntensity=s.pto&&slewCentered(s)?2.4:0
  cr.yaw.rotation.y=s.yaw*DEG;cr.main.rotation.z=pose.mainAngle*DEG;cr.jib.rotation.z=pose.elbowAngle*DEG
  const stages=telescopeLayout(s.extension)
  for(let i=0;i<TELE_COUNT;i++){
   const t=stages[i]
   cr.telescopes[i].position.x=t.child
   setFixedCylinder(cr.extensionCylinders[i],vec(t.a),vec(t.b),TELE_CYL_BARREL)
   cr.stageMounts[i].parentMount.position.x=t.a.x
   cr.stageMounts[i].childMount.position.x=t.b.x
   updateCarrier(cr.carriers[i],t.chain)
  }
  // Continuous feeds join the rolling hose carriers and follow the last stage
  // all the way to the tool connection block instead of spanning empty air.
  for(let i=0;i<2;i++){
   const z=stages[0].chain.z+(i-.5)*.028,first=stages[0].chain,tail=stages[TELE_COUNT-1].chain
   const lines=cr.carrierFeed[i]
   between(lines[0],V(1.12,-.055,z),V(first.x0,first.y,z))
   for(let k=0;k<TELE_COUNT-1;k++){
    const c=stages[k].chain,n=stages[k+1].chain
    between(lines[k+1],V(c.x1,c.y+.13,z),V(n.x0,n.y,z))
   }
   between(lines[3],V(tail.x1,tail.y+.13,z),V(L2+s.extension-.19,.19,z))
   between(lines[4],V(L2+s.extension-.19,.19,z),V(L2+s.extension-.045,.07,z))
  }
  cr.head.position.x=L2+s.extension
  syncFly(cr.fly,s)
  const a=pose.mainAngle*DEG
  const upper=V(MAIN_CYL_HEAD.x*Math.cos(a)-MAIN_CYL_HEAD.y*Math.sin(a),MAIN_CYL_HEAD.x*Math.sin(a)+MAIN_CYL_HEAD.y*Math.cos(a),MAIN_CYL_HEAD.z)
  setFixedCylinder(cr.cylinders[0],vec(MAIN_CYL_BASE),upper,MAIN_CYL_BARREL)
  const joint=elbowLinkage(pose.elbowAngle)
  setFixedCylinder(cr.cylinders[1],vec(ELBOW_CYL_BASE),vec(joint.point),ELBOW_CYL_BARREL)
  cr.rockerPin.position.set(joint.point.x,joint.point.y,JIB_OFFSET/2)
  for(let i=0;i<2;i++){
   const z=i===0?-.125:.125
   between(cr.rockers[i],V(joint.pivot.x,joint.pivot.y,z),V(joint.point.x,joint.point.y,z))
   between(cr.knuckleLinks[i],V(joint.point.x,joint.point.y,JIB_OFFSET+z*.66),V(joint.jib.x,joint.jib.y,JIB_OFFSET+z*.66))
  }
  scene.updateMatrixWorld(true)
  const localPoint=(g,x,y,z)=>rig.worldToLocal(point(g,x,y,z))
  setHose(cr.hoses[0],localPoint(cr.yaw,-.20,-.12,.28),localPoint(cr.main,.48,-.13,.27),.27,.17)
  setHose(cr.hoses[1],localPoint(cr.main,L1-.28,.12,.25),localPoint(cr.jib,.38,.13,.19),.28,.21)
  const grapple=s.tool==='grapple'
  const drilling=s.tool==='auger'
  cr.hook.visible=!grapple&&!drilling;cr.grapple.visible=grapple;cr.link.visible=!drilling
  cr.auger.root.visible=drilling;cr.auger.root.position.copy(hookLocal)
  const atHole=drilling&&Math.hypot(pose.hook.x-s.target.x,pose.hook.z-s.target.z)<s.mission.tolerance&&pose.hook.y<.25
  // Feed is displayed only while the screw is positioned over the hole.
  const feed=atHole?s.drillDepth:0
  cr.auger.feed.position.y=-feed;cr.auger.shaft.rotation.y=s.drillSpin
  between(cr.auger.piston,V(0,1.19,0),V(0,1.17-feed,0))
  if(drillGround){drillGround.root.visible=s.drillDepth>.001;drillGround.hole.scale.setScalar(Math.min(1,.25+s.drillDepth*2));drillGround.soil.scale.setScalar(Math.max(.05,s.drillDepth/DRILL_DEPTH));drillGround.lip.scale.setScalar(Math.min(1,.2+s.drillDepth*2))}
  cr.hook.position.copy(hookLocal);cr.hook.rotation.y=s.yaw*DEG
  cr.grapple.position.copy(hookLocal);cr.grapple.rotation.y=(s.yaw+s.rotation)*DEG;cr.grapple.rotation.z+=( (s.fold==='folded'?Math.PI/2:0)-cr.grapple.rotation.z)*Math.min(1,dt*7)
  for(const j of cr.jaws){const targetAngle=-.70*j.side;j.jaw.rotation.x+=(targetAngle-j.jaw.rotation.x)*Math.min(1,dt*8)}
  between(cr.link,tipLocal,hookLocal.clone().add(V(0,grapple?.40:.12,0)))
  }
  const tip=rig.localToWorld(tipLocal.clone()),hook=rig.localToWorld(hookLocal.clone())
  for(let i=0;i<cargo.length;i++){
   const item=s.items[i],active=i===s.activeIndex,held=active&&s.attached
   const pos=active?s.cargo:item.pos,r=active?s.cargoRotation:item.rotation
   const local=V(pos.x,pos.y,pos.z)
   cargo[i].position.copy(held?rig.localToWorld(local):local)
   cargo[i].rotation.set(held?-s.swayZ*.42:0,r*DEG,held?s.swayX*.42:0)
   if(s.tipped&&held){cargo[i].rotation.x+=rig.rotation.x*.7;cargo[i].rotation.z+=rig.rotation.z*.7}
  }
  if(!recovery){
  const grapple=s.tool==='grapple',drilling=s.tool==='auger'
  const [w,d]=s.mission.size
  const rigged=s.attached&&!grapple&&!drilling&&!preview
  const activeCargo=cargo[s.activeIndex]
  cr.slingRing.visible=rigged
  cr.slingRing.position.copy(hookLocal).add(V(0,-.185,0))
  cr.slingRing.rotation.y=s.yaw*DEG
  const junction=hookLocal.clone().add(V(0,-.25,0))
  // Webbing follows the actual rotated and swaying payload, not the world
  // axes. Four diagonal legs meet the master ring and wrap around the load.
  if(rigged)activeCargo.updateMatrixWorld(true)
  for(let i=0;i<4;i++){
   const sling=cr.slings[i],tail=cr.slingTails[i],sleeve=cr.slingSleeve[i]
   sling.visible=tail.visible=sleeve.visible=rigged
   if(!rigged)continue
   const sx=i<2?-1:1,sz=i%2?-1:1,h=s.mission.height
   const localOnLoad=pos=>rig.worldToLocal(activeCargo.localToWorld(pos))
   const car=s.mission.cargo==='automobil'
   // A car is lifted at the outer attachment positions; other cargo has
   // textile legs that wrap along its four upper edges to the base.
   const top=localOnLoad(V(sx*w*(car?.35:.36),h*(car?.68:.98),sz*d*.50))
   const base=localOnLoad(V(sx*w*(car?.35:.36),h*(car?.25:.11),sz*(d*.50+.012)))
   between(sling,junction,top)
   between(tail,top,base)
   between(sleeve,top.clone().lerp(base,.72),base)
  }
  }
  for(let i=0;i<targets.length;i++){
   const item=s.items[i],t=item?.target||s.target,active=i===s.activeIndex
   targets[i].position.set(t.x,t.y+.014,t.z)
   targets[i].visible=settings.guides&&!item?.delivered&&!s.complete
   targets[i].scale.setScalar(active?1:.89)
   targets[i].children.forEach(o=>{if(o.material?.transparent)o.material.opacity=active?.26:.10})
  }
  hookMark.position.set(hook.x,surfaceAt(hook.x,hook.z,s,hook.y)+.024,hook.z);hookMark.visible=settings.guides&&!s.attached
  hookMark.scale.setScalar(1+.20*Math.sin(s.phase*3))
  pickupMark.visible=settings.guides&&s.items.length>1&&!s.complete&&!s.attached
  pickupMark.position.set(s.cargo.x,s.cargo.y+.022,s.cargo.z)
  pickupMark.scale.setScalar(Math.max(...s.mission.size)*1.8+.17*Math.sin(s.phase*3))
  if(mode!==modeLast){
   if(mode==='orbit'){controls.enabled=true;resetOrbit(s)}
   else controls.enabled=false
   modeLast=mode
  }
  if(mode==='orbit')controls.update()
  else {
   let desired, look
   if(mode==='top'){desired=V(.05,Math.max(24,(s.mission.floor||0)*3+22),.01);look=V(0,0,0)}
   else if(mode==='hook'){desired=hook.clone().add(V(4,3.2,4.7));look=hook.clone().add(V(0,-.5,0))}
   else {desired=V(PIVOT.x-1.0,2.5,2.4);look=tip.clone().lerp(hook,.5)}
   camera.position.lerp(desired,Math.min(1,dt*6));camera.lookAt(look)
  }
  renderer.render(scene,camera)
 }
 return {sync,setCamera(pos,target){camera.position.set(...pos);controls.target.set(...target);controls.update()},dispose(){ro.disconnect();controls.dispose();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}}});geometries.clear();renderer.dispose();renderer.forceContextLoss()}}
}
