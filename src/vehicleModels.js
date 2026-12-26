import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Cross sections are normalized to the existing cargo dimensions. No external CAD.
function loft(sections,sideMaterial,mesh,g){
 const n=sections[0].length,positions=[],indices=[]
 sections.forEach(s=>s.forEach(v=>positions.push(...v)))
 for(let k=0;k<sections.length-1;k++)for(let i=0;i<n;i++){
  const a=k*n+i,b=k*n+(i+1)%n,c=(k+1)*n+(i+1)%n,d=(k+1)*n+i
  indices.push(a,b,c,a,c,d)
 }
 for(const k of [0,sections.length-1])for(let i=1;i<n-1;i++)indices.push(k*n,k*n+i,k*n+i+1)
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
 sideMaterial.side=THREE.DoubleSide
 return mesh(geo,sideMaterial,g)
}
export function detailCargo(g,m,h){
 const {mesh,box,cyl,group,line,material,mats,V}=h,[w,d]=m.size,H=m.height
 const rounded=(a,b,c,x,y,z,mat,r=.05)=>mesh(new RoundedBoxGeometry(a,b,c,2,r),mat,g,x,y,z)
 const poly=(points,mat)=>{
  const vs=[];for(let i=1;i<points.length-1;i++)vs.push(...points[0],...points[i],...points[i+1])
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.computeVertexNormals();mat.side=THREE.DoubleSide;return mesh(geo,mat,g)
 }
 const tire=(x,y,z,r,width,heavy=false)=>{
  const k=Math.sign(z),geo=new THREE.LatheGeometry([[r*.48,-width*.43],[r*.79,-width*.50],[r*.94,-width*.36],[r,-width*.20],[r,width*.20],[r*.94,width*.36],[r*.79,width*.50],[r*.48,width*.43],[r*.48,-width*.43]].map(v=>new THREE.Vector2(...v)),24)
  mesh(geo,mats.rubber,g,x,y,z).rotation.x=Math.PI/2
  cyl(g,r*.61,r*.61,width*.18,x,y,z+k*width*.45,mats.silver,24).rotation.x=Math.PI/2
  cyl(g,r*.42,r*.42,width*.21,x,y,z+k*width*.49,mats.steel,20).rotation.x=Math.PI/2
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5;cyl(g,r*.052,r*.052,.018,x+Math.sin(a)*r*.27,y+Math.cos(a)*r*.27,z+k*width*.62,mats.chrome,8).rotation.x=Math.PI/2}
  if(heavy)for(let j=0;j<12;j++){const a=j*Math.PI/6,bar=box(g,r*.20,.026,width*.89,x+Math.sin(a)*r*.96,y+Math.cos(a)*r*.96,z,mats.tread);bar.rotation.z=-a}
 }
 if(m.cargo==='automobil'){
  const color=material(m.carColor||0x396a8c,.42,.44),windows=material(0x263e4c,.4,.27),trim=material(0x20282d,.22,.65)
  const wreck=m.site==='wreck'
  const section=(x,bottom,top,width,shoulder=.88)=>{
   const xx=x*w,a=width*d
   return [[xx,bottom*H,-a*.70],[xx,bottom*H,a*.70],[xx,(bottom+.13)*H,a],[xx,(top-.06)*H,a*shoulder],[xx,top*H,a*.70],[xx,top*H,-a*.70],[xx,(top-.06)*H,-a*shoulder],[xx,(bottom+.13)*H,-a]]
  }
  // Rounded nose, wide fenders, tucked rocker and distinct rear deck.
  loft([section(-.50,.32,wreck?.45:.55,.36),section(-.43,.25,.59,.46),section(-.30,.24,.65,.48),section(-.10,.24,.67,.46),section(.18,.24,.67,.46),section(.36,.25,.64,.48),section(.46,.29,.59,.43),section(.50,.34,.53,.36)],color,mesh,g)
  const cabin=(x,y,wb,wt)=>[[x*w,.64*H,-wb*d],[x*w,.64*H,wb*d],[x*w,y*H,wt*d],[x*w,y*H,-wt*d]]
  loft([cabin(-.24,.70,.39,.35),cabin(-.08,.97,.42,.33),cabin(.16,1,.42,.34),cabin(.31,.88,.40,.32),cabin(.40,.66,.38,.33)],color,mesh,g)
  // Raked windscreen, four individual side windows and sloping rear glass.
  poly([[-.237*w,.665*H,-.355*d],[-.237*w,.665*H,.355*d],[-.081*w,.952*H,.310*d],[-.081*w,.952*H,-.310*d]],windows)
  poly([[.395*w,.675*H,-.333*d],[.395*w,.675*H,.333*d],[.310*w,.867*H,.285*d],[.310*w,.867*H,-.285*d]],windows)
  for(const k of [-1,1]){
   // Window plane matches the cabin shoulder and taper.
   const P=(x,y,z)=>[x*w,y*H,k*z*d]
   poly([P(-.222,.69,.394),P(-.076,.947,.339),P(.025,.957,.341),P(.025,.69,.425)],windows)
   poly([P(.060,.69,.425),P(.060,.968,.342),P(.154,.976,.347),P(.290,.868,.333),P(.352,.69,.396)],windows)
   for(const xx of [.035,.30])line(g,V(xx*w,.63*H,k*d*.474),V(xx*w,.31*H,k*d*.47),.010,trim)
   for(const xx of [-.09,.16])rounded(.17,.037,.025,xx*w,.57*H,k*d*.457,trim,.009)
   rounded(.18,.105,.17,-.195*w,.74*H,k*d*.492,trim,.035)
   for(const xx of [-w*.32,w*.32]){tire(xx,.25,k*d*.46,.25,.18)
    // Small wheel arch lip above each tire, wrapping the body edge.
    const a=mesh(new THREE.TorusGeometry(.275,.016,6,22,Math.PI),trim,g,xx,.25,k*d*.48);a.rotation.y=k<0?Math.PI:0
   }
   const front=[[-w*.49,.42*H,k*d*.25],[-w*.46,.44*H,k*d*.40],[-w*.39,.55*H,k*d*.46],[-w*.43,.56*H,k*d*.27]]
   if(!(wreck&&k===1))poly(front,mats.white)
   poly([[w*.48,.46*H,k*d*.24],[w*.44,.46*H,k*d*.40],[w*.38,.58*H,k*d*.46],[w*.48,.56*H,k*d*.26]],mats.red)
   if(wreck&&k===1){const a=rounded(.31,.12,.1,-w*.42,.49*H,k*d*.40,trim,.025);a.rotation.z=.40}
  }
  rounded(.055,.12,d*.60,-w*.493,.35*H,0,trim,.02)
  rounded(.055,.095,d*.40,-w*.495,.49*H,0,mats.grill,.018)
  rounded(.06,.12,d*.68,w*.49,.35*H,0,trim,.02)
  box(g,.025,.072,d*.22,w*.503,.44*H,0,mats.white)
  if(wreck){const a=rounded(.55,.06,d*.43,-w*.396,.60*H,0,color,.024);a.rotation.z=-.17;line(g,V(-.23*w,.73*H,-.10*d),V(-.10*w,.94*H,.14*d),.012,mats.silver)}
  return true
 }
 if(m.cargo==='traktor'){
  const green=material(0x497e37,.25,.58),red=material(0xaa482f,.18,.66)
  for(const k of [-1,1]){
   tire(w*.25,.42,k*d*.40,.42,.29,true);tire(-w*.30,.27,k*d*.40,.27,.22,true)
   rounded(.91,.10,.39,w*.25,.90,k*d*.34,green,.05)
  }
  rounded(w*.78,.24,d*.59,0,.40,0,mats.grill)
  rounded(w*.45,.42,d*.55,-w*.21,.75,0,green,.08)
  box(g,.05,.30,d*.42,-w*.435,.75,0,mats.grill)
  for(let i=0;i<5;i++)box(g,.06,.025,d*.40,-w*.44,.63+i*.055,0,mats.steel)
  rounded(w*.34,.48,d*.63,w*.17,H-.30,0,mats.glass,.04)
  for(const x of [w*.01,w*.33])for(const k of [-1,1])box(g,.05,.52,.05,x,H-.30,k*d*.32,mats.black)
  rounded(w*.40,.10,d*.71,w*.17,H-.05,0,green,.035)
  cyl(g,.041,.05,.68,-w*.14,1.06,-d*.20,mats.black,12)
  rounded(.16,.105,.35,w*.34,.49,0,red)
  return true
 }
 if(m.cargo==='viljuskar'){
  const orange=material(0xdb9b29,.24,.61)
  for(const k of [-1,1]){tire(-w*.16,.26,k*d*.39,.26,.22,true);tire(w*.27,.20,k*d*.39,.20,.17,true)}
  rounded(w*.55,.52,d*.80,w*.12,.48,0,orange,.12)
  rounded(w*.33,.34,d*.75,w*.18,.77,0,orange,.06)
  box(g,.34,.11,.35,w*.08,.97,0,mats.black)
  for(const x of [-w*.12,w*.32])for(const k of [-1,1])box(g,.065,.78,.065,x,H-.46,k*d*.37,mats.grill)
  rounded(w*.49,.09,d*.86,w*.10,H-.06,0,mats.grill)
  for(const k of [-1,1]){box(g,.11,H-.20,.105,-w*.28,H*.50,k*d*.29,mats.steel);box(g,.08,H-.36,.075,-w*.34,H*.48,k*d*.23,mats.black);box(g,.45,.07,.13,-w*.41,.08,k*d*.25,mats.steel)}
  box(g,.14,.40,d*.74,-w*.33,.40,0,mats.grill)
  return true
 }
 if(m.cargo==='stub'){
  const r=d*.46;const a=cyl(g,r*.80,r,w,0,H/2,0,mats.concrete,12);a.rotation.z=Math.PI/2
  for(const x of [-w*.36,w*.36])cyl(g,r*.87,r*.87,.045,x,H/2,0,mats.steel,14).rotation.z=Math.PI/2
  return true
 }
 if(m.cargo==='skela'){
  for(let i=0;i<4;i++){
   const y=.09+i*.15
   for(const z of [-d*.43,d*.43])line(g,V(-w*.47,y,z),V(w*.47,y,z),.035,mats.steel)
   for(const x of [-w*.46,w*.46,0])line(g,V(x,y,-d*.43),V(x,y,d*.43),.035,mats.steel)
   line(g,V(-w*.46,y,-d*.43),V(w*.46,y,d*.43),.023,mats.chrome)
  }
  for(const x of [-w*.36,w*.36])box(g,.09,.06,d,x,H-.03,0,mats.webbing)
  return true
 }
 if(m.cargo==='rasveta'){
  cyl(g,.052,.095,w*.91,-w*.045,.13,0,mats.steel,14).rotation.z=Math.PI/2
  box(g,.09,.25,.30,-w*.47,.13,0,mats.steel)
  line(g,V(w*.39,.13,0),V(w*.44,.23,d*.22),.052,mats.steel)
  rounded(.36,.135,.27,w*.44,.29,d*.27,mats.grill,.04)
  box(g,.28,.026,.19,w*.44,.213,d*.27,mats.white)
  return true
 }
 if(m.cargo==='camac'){
  const hull=material(0xeee8dc,.18,.58),blue=material(0x3b7291,.31,.58)
  const sec=(x,W,y)=>[[x*w,.09,-W*d*.48],[x*w,0,0],[x*w,.09,W*d*.48],[x*w,y,W*d],[x*w,y+.035,-W*d]]
  loft([sec(-.49,.08,.42),sec(-.35,.40,.38),sec(-.10,.49,.35),sec(.22,.48,.35),sec(.49,.35,.35)],hull,mesh,g)
  rounded(w*.52,.10,d*.74,.08*w,.31,0,blue,.035)
  for(const x of [-w*.13,w*.15,w*.36])rounded(.16,.10,d*.67,x,.42,0,mats.wood2,.023)
  rounded(.26,.18,.36,-w*.13,.57,0,mats.white,.04)
  box(g,.035,.17,.33,-w*.17,.72,0,mats.glass)
  rounded(.30,.38,.20,w*.45,.65,0,mats.grill,.06)
  return true
 }
 return false
}
