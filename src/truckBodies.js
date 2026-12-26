import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Original low/medium-poly truck geometry. All bodies fit the shared simulator
// collision envelope; manufacturer shapes are visual inspiration, not CAD data.
// [height, forward face x, rear face x, half-width, front bevel, rear bevel]
const cabs={
 volvo:{name:'VOLVO',model:'FH',color:0xe2e5e6,style:'fh4',rings:[
  [1.12,-4.60,-2.22,1.07,.22,.14],[1.40,-4.65,-2.20,1.15,.17,.10],
  [1.91,-4.65,-2.20,1.15,.17,.10],[2.02,-4.60,-2.20,1.14,.20,.10],
  [2.63,-4.42,-2.20,1.10,.22,.11],[2.72,-4.38,-2.20,1.09,.22,.11],
  [2.98,-4.14,-2.22,1.06,.26,.13],[3.08,-3.97,-2.30,1.01,.26,.16]], glass:[1.99,2.62,.99,.88]},
 volvo2024:{name:'VOLVO',model:'FH',color:0xc5d1d8,style:'fhnew',rings:[
  [1.12,-4.61,-2.22,1.08,.23,.13],[1.39,-4.68,-2.20,1.15,.16,.10],
  [1.91,-4.64,-2.20,1.15,.19,.10],[2.04,-4.59,-2.20,1.14,.19,.10],
  [2.66,-4.40,-2.20,1.10,.24,.10],[2.80,-4.32,-2.20,1.10,.25,.14],
  [3.00,-4.15,-2.22,1.07,.30,.15],[3.08,-4.00,-2.30,1.01,.27,.17]],glass:[2.01,2.65,.98,.87]},
 actros:{name:'MERCEDES',model:'ACTROS L',color:0xb5c2cf,style:'actros',rings:[
  [1.12,-4.53,-2.23,1.07,.27,.13],[1.41,-4.64,-2.20,1.15,.23,.12],
  [1.91,-4.61,-2.20,1.16,.26,.10],[2.02,-4.57,-2.20,1.15,.25,.12],
  [2.61,-4.42,-2.20,1.12,.28,.13],[2.82,-4.35,-2.20,1.11,.28,.15],
  [3.00,-4.12,-2.22,1.06,.27,.15],[3.08,-3.99,-2.30,1.00,.26,.15]],glass:[2.03,2.62,.94,.86]},
 actrosmp4:{name:'MERCEDES',model:'ACTROS',color:0xe1e3e2,style:'mp4',rings:[
  [1.12,-4.60,-2.23,1.08,.17,.10],[1.40,-4.69,-2.20,1.15,.16,.10],
  [1.94,-4.68,-2.20,1.15,.17,.10],[2.04,-4.62,-2.20,1.14,.18,.10],
  [2.64,-4.49,-2.20,1.12,.18,.10],[2.78,-4.42,-2.20,1.10,.21,.10],
  [3.02,-4.21,-2.23,1.08,.23,.13],[3.08,-4.07,-2.30,1.03,.23,.15]],glass:[2.02,2.64,.98,.92]},
 atego:{name:'MERCEDES',model:'ATEGO',color:0xe3dbcf,style:'atego',rings:[
  [1.10,-4.50,-2.55,1.00,.19,.11],[1.35,-4.65,-2.51,1.08,.17,.10],
  [1.81,-4.64,-2.51,1.09,.15,.10],[1.92,-4.58,-2.51,1.08,.17,.10],
  [2.49,-4.46,-2.51,1.06,.17,.10],[2.65,-4.40,-2.53,1.03,.19,.13],
  [2.72,-4.21,-2.60,.99,.20,.15]],glass:[1.90,2.48,.91,.85]},
 dafxf:{name:'DAF',model:'XF',color:0xe2e6e7,style:'xf',rings:[
  [1.12,-4.67,-2.23,1.07,.16,.10],[1.42,-4.69,-2.20,1.14,.12,.08],
  [1.96,-4.67,-2.20,1.14,.13,.08],[2.08,-4.61,-2.20,1.13,.13,.08],
  [2.66,-4.49,-2.20,1.12,.14,.09],[2.83,-4.45,-2.20,1.11,.16,.10],
  [3.02,-4.24,-2.25,1.07,.16,.12],[3.08,-4.10,-2.29,1.02,.17,.12]],glass:[2.07,2.65,1.00,.93]},
 dafxg:{name:'DAF',model:'XG',color:0xdde0de,style:'xg',rings:[
  [1.12,-4.58,-2.19,1.06,.25,.12],[1.39,-4.69,-2.18,1.13,.23,.09],
  [1.91,-4.64,-2.18,1.15,.24,.10],[2.05,-4.58,-2.18,1.15,.25,.10],
  [2.69,-4.36,-2.18,1.12,.26,.12],[2.87,-4.25,-2.18,1.10,.27,.12],
  [3.03,-4.02,-2.23,1.06,.25,.14],[3.09,-3.85,-2.30,1.00,.25,.15]],glass:[2.04,2.70,.93,.89]},
 daf:{name:'DAF',model:'LF',color:0xe6e2d9,style:'lf',rings:[
  [1.10,-4.53,-2.57,.98,.20,.11],[1.37,-4.66,-2.54,1.06,.18,.10],
  [1.79,-4.65,-2.54,1.07,.17,.10],[1.91,-4.59,-2.54,1.06,.17,.10],
  [2.48,-4.47,-2.54,1.04,.18,.11],[2.63,-4.40,-2.55,1.01,.20,.12],
  [2.72,-4.24,-2.61,.97,.20,.14]],glass:[1.89,2.48,.88,.83]},
 renault:{name:'RENAULT',model:'T HIGH',color:0xe1e4e7,style:'rth',rings:[
  [1.12,-4.56,-2.22,1.04,.22,.13],[1.38,-4.65,-2.20,1.13,.23,.10],
  [1.91,-4.63,-2.20,1.16,.23,.10],[2.05,-4.56,-2.20,1.15,.23,.10],
  [2.64,-4.33,-2.20,1.11,.25,.10],[2.83,-4.24,-2.20,1.09,.26,.13],
  [3.00,-4.09,-2.22,1.06,.27,.16],[3.08,-3.94,-2.28,1.00,.26,.16]],glass:[2.03,2.64,.94,.87]},
 renaultc:{name:'RENAULT',model:'C',color:0xe6ddd1,style:'rc',rings:[
  [1.12,-4.54,-2.36,1.04,.22,.12],[1.40,-4.66,-2.32,1.13,.21,.10],
  [1.91,-4.63,-2.32,1.15,.23,.10],[2.05,-4.56,-2.32,1.14,.25,.10],
  [2.59,-4.35,-2.32,1.11,.25,.11],[2.74,-4.29,-2.34,1.07,.27,.12],
  [2.85,-4.08,-2.42,1.03,.25,.15]],glass:[2.03,2.59,.94,.86]},
 scania:{name:'SCANIA',model:'R',color:0xc9cdd2,style:'scania',rings:[
  [1.12,-4.64,-2.21,1.09,.14,.12],[1.40,-4.68,-2.20,1.15,.11,.08],
  [1.96,-4.68,-2.20,1.15,.12,.08],[2.05,-4.63,-2.20,1.14,.13,.09],
  [2.64,-4.53,-2.20,1.12,.15,.10],[2.80,-4.48,-2.20,1.11,.16,.10],
  [3.00,-4.26,-2.23,1.07,.18,.12],[3.08,-4.10,-2.29,1.02,.18,.13]],glass:[2.04,2.63,.99,.94]},
 iveco:{name:'IVECO',model:'S-WAY',color:0xd4dce1,style:'iveco',rings:[
  [1.12,-4.53,-2.22,1.07,.24,.13],[1.39,-4.66,-2.20,1.14,.21,.10],
  [1.95,-4.62,-2.20,1.15,.23,.10],[2.05,-4.57,-2.20,1.14,.23,.10],
  [2.65,-4.39,-2.20,1.10,.24,.12],[2.83,-4.30,-2.20,1.09,.25,.14],
  [3.00,-4.12,-2.24,1.05,.27,.15],[3.08,-3.94,-2.29,1.00,.27,.16]],glass:[2.04,2.65,.94,.87]}
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const rectangle=(x1,y1,x2,y2)=>[[x1,y1],[x2,y1],[x2,y2],[x1,y2]]
function at(rings,y){
 if(y<=rings[0][0])return rings[0]
 for(let i=1;i<rings.length;i++)if(y<=rings[i][0]){
  const lo=rings[i-1],hi=rings[i],t=(y-lo[0])/(hi[0]-lo[0])
  return lo.map((v,j)=>v+(hi[j]-v)*t)
 }
 return rings.at(-1)
}
function perimeter(r){
 const [y,f,b,w,c,d]=r,pts=[]
 // Rounded corners are part of the mesh, not a box with attached rectangles.
 for(const [cx,cz,rad,start] of [[f+c,-w+c,c,-Math.PI/2],[f+c,w-c,c,Math.PI],[b-d,w-d,d,Math.PI/2],[b-d,-w+d,d,0]]){
  for(let j=0;j<=5;j++){const a=start-j*Math.PI/10;pts.push([cx+rad*Math.cos(a),y,cz+rad*Math.sin(a)])}
 }
 return pts
}
function bodyGeometry(rings){
 const p=rings.map(perimeter),count=p[0].length,pos=p.flat(2),indices=[]
 for(let i=0;i<p.length-1;i++)for(let j=0;j<count;j++){
  const k=(j+1)%count,a=i*count+j,b=i*count+k,c=(i+1)*count+k,d=(i+1)*count+j
  indices.push(a,b,c,a,c,d)
 }
 // Duplicate top and bottom edge vertices so the roof edges remain crisp.
 for(const [ring,top] of [[p[0],false],[p.at(-1),true]]){
  const start=pos.length/3;pos.push(...ring.flat())
  for(let j=1;j<count-1;j++)top?indices.push(start,start+j,start+j+1):indices.push(start,start+j+1,start+j)
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g
}
// Outline follows the actual raked, bevelled cab shell. Subdivision prevents
// windscreens and lights from cutting through the loft between body sections.
function patchGeometry(poly,map,reverse=false){
 const vertices=poly.map(a=>new THREE.Vector2(...a)),triangles=THREE.ShapeUtils.triangulateShape(vertices,[]),pos=[]
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 function add(a,b,c,n){
  if(n){const d=mid(a,b),e=mid(b,c),f=mid(c,a);add(a,d,f,n-1);add(d,b,e,n-1);add(f,e,c,n-1);add(d,e,f,n-1);return}
  const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  if((cross<0)!==reverse)[b,c]=[c,b]
  pos.push(...map(a),...map(b),...map(c))
 }
 for(const [a,b,c] of triangles)add(poly[a],poly[b],poly[c],3)
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g
}
export function createDetailedCab(g,id,unbranded,h){
 const {mesh,box,cyl,group,line,sign,material,mats,V}=h
 const q=cabs[id]||cabs.volvo,r=q.rings,style=q.style,top=r.at(-1)[0],short=['atego','lf'].includes(style)
 const paint=material(q.color,.44,.44),trim=material(0x38454b,.32,.59),rubber=material(0x13191d,.12,.83),glass=material(0x203741,.47,.24),glassBright=material(0x47636f,.42,.24),bright=material(0xdde8e9,.25,.32)
 mesh(bodyGeometry(r),paint,g)
 const frontPoint=([z,y],offset=0)=>{
  const [,f,,w,c]=at(r,y),corner=clamp(Math.abs(z)-(w-c),0,c)
  return [f+c-Math.sqrt(Math.max(0,c*c-corner*corner))-offset,y,z]
 }
 const sidePoint=([x,y],k,offset=0)=>{
  const [,f,b,w,c,d]=at(r,y),rad=x<f+c?c:d,corner=clamp(Math.max(0,f+c-x,x-(b-d)),0,rad)
  return [x,y,k*(w-rad+Math.sqrt(Math.max(0,rad*rad-corner*corner))+offset)]
 }
 const F=(poly,mat,d=.014)=>mesh(patchGeometry(poly,a=>frontPoint(a,d)),mat,g)
 const S=(poly,k,mat,d=.014)=>mesh(patchGeometry(poly,a=>sidePoint(a,k,d),k<0),mat,g)
 const stroke=(points,map,radius,mat)=>{
  for(let i=1;i<points.length;i++)line(g,V(...map(points[i-1])),V(...map(points[i])),radius,mat)
 }
 const FS=(poly,rad,mat,d=.028)=>stroke(poly,a=>frontPoint(a,d),rad,mat)
 const SS=(poly,k,rad,mat,d=.029)=>stroke(poly,a=>sidePoint(a,k,d),rad,mat)
 const [bottom,upper,wb,wt]=q.glass
 const windshield=[[-wb+.03,bottom+.022],[-wb,bottom+.11],[-wt,upper-.065],[-wt+.075,upper],[wt-.075,upper],[wt,upper-.065],[wb,bottom+.11],[wb-.03,bottom+.022]]
 F(windshield,rubber,.015)
 F(windshield.map(([x,y])=>[x*.97,(y-(upper+bottom)/2)*.96+(upper+bottom)/2]),glass,.027)
 // Narrow lighter upper edge and tapered lower trim, not a flat box window.
 F([[-wt*.91,upper-.055],[wt*.91,upper-.055],[wt*.96,upper-.145],[-wt*.96,upper-.145]],glassBright,.032)
 const wiperY=bottom+.095
 for(const k of [-1,1]){
  FS([[k*.12,wiperY],[k*.36,wiperY+.11],[k*.72,wiperY+.075]],.015,rubber,.039)
  FS([[k*.39,wiperY+.108],[k*.79,wiperY+.10]],.021,rubber,.044)
 }
 // Windshield header, sun visor and clearance lights.
 if(!short){F([[-wt-.02,upper+.06],[-wt+.08,upper+.155],[wt-.08,upper+.155],[wt+.02,upper+.06]],trim,.023)}
 for(const k of [-1,1]){
  F(rectangle(k*.64-.055,top-.15,k*.64+.055,top-.10),mats.amber,.025)
 }
 const split=style==='fh4'||style==='fhnew', ren=style==='rth'||style==='rc', mer=['actros','mp4','atego'].includes(style), daf=['xf','xg','lf'].includes(style)
 const fy=short?1.77:1.98
 // Select a genuinely different front mask silhouette, not a recolored rectangle.
 let mask
 if(split)mask=[[-.73,1.26],[-.84,1.40],[-.96,fy-.07],[-.87,fy],[.87,fy],[.96,fy-.07],[.84,1.40],[.73,1.26]]
 else if(ren)mask=[[-.79,1.25],[-.91,1.36],[-.96,fy-.045],[-.79,fy],[.79,fy],[.96,fy-.045],[.91,1.36],[.79,1.25],[.55,1.34],[-.55,1.34]]
 else if(style==='scania')mask=[[-.86,1.24],[-.98,1.40],[-.99,fy-.09],[-.85,fy],[.85,fy],[.99,fy-.09],[.98,1.40],[.86,1.24]]
 else if(style==='xf'||style==='lf')mask=[[-.71,1.23],[-.85,1.39],[-.90,fy-.14],[-.71,fy-.09],[.71,fy-.09],[.90,fy-.14],[.85,1.39],[.71,1.23]]
 else if(style==='xg')mask=[[-.73,1.20],[-.93,1.42],[-.96,fy-.07],[0,fy+.015],[.96,fy-.07],[.93,1.42],[.73,1.20]]
 else if(style==='iveco')mask=[[-.83,1.24],[-.96,1.42],[-.98,fy-.05],[-.70,fy],[.70,fy],[.98,fy-.05],[.96,1.42],[.83,1.24]]
 else mask=[[-.75,1.20],[-.88,1.39],[-.94,fy-.12],[-.81,fy],[.81,fy],[.94,fy-.12],[.88,1.39],[.75,1.20]]
 F(mask,mats.black,.017)
 const bars=split?8:style==='scania'?6:ren?5:style==='mp4'?4:style==='actros'?5:style==='atego'?3:style==='xf'?4:style==='xg'?6:style==='lf'?3:5
 const ribLow=1.31,ribHigh=fy-.12
 for(let i=0;i<bars;i++){
  const t=i/Math.max(1,bars-1),y=ribLow+(ribHigh-ribLow)*t,w=(short?.64:.69)+t*.08
  const thick=style==='mp4'||style==='scania'?.032:split?.014:.024
  F([[-w,y],[-w+.07,y+thick],[w-.07,y+thick],[w,y],[w-.04,y-thick*.35],[-w+.04,y-thick*.35]],i%2===0&&mer?mats.silver:mats.gray,.033)
 }
 // Dark mesh slots in between the horizontal grille elements.
 for(let i=0;i<15;i++){
  const z=-.65+i*.092
  FS([[z,1.32],[z,fy-.125]],.008,mats.grill,.024)
 }
 if(split){
  // FH-family diagonal grille trim and lower split intake.
  FS([[-.78,1.42],[.76,fy-.10]],.025,mats.silver,.046)
  F(rectangle(-.53,1.215,.53,1.26),trim,.038)
  F([[-.76,1.31],[-.66,1.36],[.66,1.36],[.76,1.31]],paint,.046)
 }
 if(ren){for(const k of [-1,1]){
  F([[k*.59,1.36],[k*.76,1.40],[k*.88,fy-.03],[k*.70,fy-.03]],trim,.043)
  FS([[k*.79,1.38],[k*.92,fy-.09]],.020,mats.silver,.049)
 }}
 if(style==='scania'){for(const y of [1.45,1.65,1.84])F([[-.90,y],[-.78,y+.043],[.78,y+.043],[.90,y]],paint,.048)}
 if(style==='xf'||style==='lf'){F([[-.85,fy-.08],[-.71,fy+.035],[.71,fy+.035],[.85,fy-.08]],paint,.044)}
 if(style==='xg'){FS([[-.87,fy-.05],[0,fy+.01],[.87,fy-.05]],.031,mats.silver,.05)}
 if(style==='iveco')FS([[-.89,fy-.09],[-.82,1.44],[-.64,1.28],[.64,1.28],[.82,1.44],[.89,fy-.09]],.032,mats.silver,.052)
 // Bumper and lower intake. Low front corners shaped as cab extensions.
 const rb=(w,h,d,x,y,z,mat,r=.04)=>mesh(new RoundedBoxGeometry(w,h,d,3,r),mat,g,x,y,z)
 const bumperWidth=short?1.98:2.22
 rb(.28,.235,bumperWidth,-4.52,1.005,0,style==='rc'||style==='atego'?trim:paint,.085)
 rb(.14,.105,bumperWidth*.72,-4.646,.94,0,trim,.035)
 rb(.06,.105,.91,-4.68,1.035,0,rubber,.025)
 rb(.036,.09,.36,-4.72,1.035,0,mats.silver,.016)
 for(const k of [-1,1]){
   const bz=k*bumperWidth*.41
   const corner=rb(.32,.23,.41,-4.44,1.008,bz,paint,.07);corner.rotation.y=k*.16
   rb(.39,.10,.22,-4.32,.91,k*bumperWidth*.47,trim,.035)
 }

 if(!unbranded){
  const y=short?fy-.035:fy-.035
  const x=frontPoint([0,y],.057)[0]
  sign(g,short?.43:.54,.095,x,y,0,q.name,'','#26323a','#eeefed',-Math.PI/2)
 }
 // Distinct angular lamp housings with internal lenses and DRL contours.
 for(const k of [-1,1]){
  const flip=poly=>poly.map(([z,y])=>[k*z,y])
  let housing,led
  if(split){
   housing=[[.75,1.24],[1.05,1.19],[1.08,1.49],[.93,1.79],[.78,1.68]]
   led=style==='fh4'?[[.82,1.69],[.97,1.50],[1.01,1.29]]:[[.85,1.66],[1.02,1.48],[.87,1.33],[1.03,1.25]]
  }else if(ren){
   housing=[[.69,1.22],[1.07,1.23],[1.08,1.43],[.83,1.55],[.70,1.49]]
   led=[[.74,1.43],[.98,1.35],[1.03,1.28]]
  }else if(style==='xg'){
   housing=[[.66,1.20],[1.08,1.22],[1.08,1.40],[.76,1.46],[.68,1.39]]
   led=[[.72,1.38],[1.02,1.35],[.94,1.27]]
  }else if(style==='xf'||style==='lf'||style==='atego'){
   let w=short?1.00:1.07
   housing=[[.70,1.19],[w,1.19],[w,1.45],[.73,1.51],[.69,1.43]]
   led=[[.77,1.41],[w-.04,1.39],[w-.04,1.24]]
  }else if(style==='scania'){
   housing=[[.71,1.19],[1.08,1.20],[1.08,1.51],[.94,1.54],[.72,1.43]]
   led=[[.78,1.43],[1.01,1.47],[1.01,1.26]]
  }else{
   housing=[[.66,1.20],[1.08,1.21],[1.08,1.47],[.93,1.56],[.71,1.43]]
   led=[[.73,1.41],[.98,1.47],[1.02,1.27]]
  }
  F(flip(housing),rubber,.049)
  const center=short?.87:.93
  for(const y of [1.32,1.41])F(flip([[center-.095,y-.03],[center+.06,y-.03],[center+.045,y+.035],[center-.10,y+.035]]),glassBright,.056)
  FS(flip(led),.018,bright,.068)
  F(flip(rectangle(.78,1.23,.92,1.255)),mats.amber,.063)
 }
 // Side cab windows, A pillars, sleeper panel, door lines, handles and steps.
 for(const k of [-1,1]){
  const frontBottom=at(r,bottom)[1]+at(r,bottom)[4]+.03,frontUpper=at(r,upper)[1]+at(r,upper)[4]+.035
  const doorBack=short?-2.83:-2.99
  const sideWindow=[[frontBottom,bottom+.035],[frontUpper,upper-.03],[doorBack-.07,upper-.05],[doorBack,bottom+.13],[frontBottom+.10,bottom+.035]]
  S(sideWindow,k,rubber,.017)
  S(sideWindow.map(([x,y])=>[x*.968+(frontBottom+doorBack)/2*.032,(y-(upper+bottom)/2)*.91+(upper+bottom)/2]),k,glass,.032)
  // Separate small front quarter-glass and frame.
  const xx=frontBottom+.27
  SS([[xx,bottom+.06],[xx+.10,upper-.065]],k,.024,rubber,.041)
  const door=[ [frontBottom+.015,bottom+.012],[frontUpper,upper-.02],[doorBack+.07,upper-.08],[doorBack+.06,1.44],[frontBottom+.13,1.44],[frontBottom+.015,bottom+.012] ]
  SS(door,k,.011,trim,.024)
  const hy=bottom-.17
  S(rectangle(doorBack-.26,hy-.035,doorBack-.035,hy+.03),k,trim,.041)
  SS([[doorBack-.235,hy],[doorBack-.065,hy]],k,.016,mats.silver,.055)
  // Molded side crease / air deflector and rear sleeper ventilation panel.
  const rear=at(r,1.8)[2]
  if(!short){
   S([[doorBack+.16,2.31],[rear-.13,2.31],[rear-.13,1.95],[doorBack+.16,1.95]],k,paint,.017)
   for(let j=0;j<5;j++)SS([[rear-.36,1.73+j*.045],[rear-.13,1.73+j*.045]],k,.012,trim,.035)
   if(style==='fh4'||style==='fhnew')SS([[doorBack+.06,2.78],[rear-.15,2.78]],k,.018,trim,.03)
  }
  SS([[frontBottom+.20,1.62],[doorBack+.03,1.66],[rear-.12,1.70]],k,.014,trim,.029)
  const w=at(r,1.40)[3]
  // Deep three-step footwell above the front axle, textured step edges.
  for(let i=0;i<3;i++){
   const y=1.06+i*.145,x=-3.69+i*.13
   box(g,.51,.08,.25,x,y,k*(w-.07),mats.black)
   box(g,.44,.027,.19,x,y+.047,k*(w+.005),mats.silver)
   for(let j=0;j<4;j++)box(g,.035,.010,.17,x-.16+j*.105,y+.065,k*(w+.005),mats.grill)
  }
  // Three-dimensional front mudguard and curved return around the wheel.
 const archZ=k*(w-.07),outerZ=k*(w+.075)
 const arc=mesh(new THREE.CylinderGeometry(.595,.595,.31,28,1,true,Math.PI/2,Math.PI),short?trim:paint,g,-3.45,.50,archZ);arc.rotation.x=Math.PI/2
 mesh(new THREE.TorusGeometry(.591,.034,8,28,Math.PI),trim,g,-3.45,.50,outerZ)
 rb(.29,.40,.24,-4.09,.84,k*(w-.04),short?trim:paint,.046)
 rb(.35,.31,.22,-2.80,.88,k*(w-.04),short?trim:paint,.048)
 // Sculpted front wheel arch strip, not a rectangular fender above the tyre.
  for(let j=0;j<14;j++){
   const a=j*Math.PI/14,b=(j+1)*Math.PI/14
   const inner=.515,outer=.60,coord=(rad,t)=>[-3.45+rad*Math.cos(t),.50+rad*Math.sin(t),k*(w+.016)]
   const vs=[coord(inner,a),coord(outer,a),coord(outer,b),coord(inner,a),coord(outer,b),coord(inner,b)]
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute((k>0?vs:vs.reverse()).flat(),3));geom.computeVertexNormals()
   mesh(geom,trim,g)
  }
  // Mirror housing with curved stalk; two separate mirror elements.
  const mx=frontBottom-.025,my=upper-.20,mz=k*(at(r,my)[3]+.24)
  line(g,V(mx+.22,my-.05,k*(at(r,my)[3]-.035)),V(mx-.01,my-.045,mz),.047,rubber)
  line(g,V(mx-.01,my-.045,mz),V(mx-.05,my+.12,mz),.043,rubber)
  rb(.16,.38,.19,mx-.04,my-.035,mz,trim,.042)
  box(g,.040,.29,.14,mx+.04,my-.035,mz,glassBright)
  rb(.14,.14,.17,mx-.04,my-.30,mz,rubber,.027)
  box(g,.04,.10,.13,mx+.035,my-.30,mz,glassBright)
  // Side indicator small lens and a model plate flush on the door.
  S(rectangle(frontBottom+.11,1.51,frontBottom+.25,1.56),k,mats.amber,.044)
  if(!unbranded){
   const zx=sidePoint([doorBack-.22,1.75],k,.046)[2]
   sign(g,.38,.085,doorBack-.22,1.75,zx,q.model,'','#3b484e','#edf3f3',k>0?0:Math.PI)
  }
 }
 // Roof edging, aerials and two amber beacons.
 for(const k of [-1,1]){
  const z=k*.73
  const y=top-.035
  cyl(g,.079,.09,.045,-3.31,y+.06,z,mats.amber,18)
  cyl(g,.095,.095,.025,-3.31,y+.035,z,mats.black,18)
  line(g,V(-3.72,y,z),V(-3.82,y+.22,z),.012,mats.black)
 }
 // Bumper towing eyes and a visible registration recess, without third-party assets.
 for(const k of [-1,1])box(g,.065,.08,.15,-4.66,1.08,k*.52,mats.black)
 box(g,.025,.075,.29,-4.698,1.027,0,mats.white)
}
