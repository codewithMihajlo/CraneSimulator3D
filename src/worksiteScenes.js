import * as THREE from 'three'
import {TRENCH,HARBOR} from './simulation.js'

// Original game environments. Props stand outside the active handling area.
export function createWorksite(g,m,site,h){
 const {mesh,box,cyl,group,line,sign,material,mats,V,groundMark}=h
 const paint=(c)=>material(c,.03,.93)
 const dirt=paint(0xa69a82),grass=paint(0x77875b),asphalt=paint(0x777c80),cement=paint(0xa5a7a2),earth=paint(0x73614e),water=material(0x477d8e,.12,.52),tree=paint(0x435f39),leaf=paint(0x647b43),bark=paint(0x70513a),rock=paint(0x827f77),roof=paint(0x675d58)
 const plane=(w,d,x,z,mat,y=0)=>{const a=mesh(new THREE.PlaneGeometry(w,d),mat,g,x,y,z);a.rotation.x=-Math.PI/2;a.castShadow=false;return a}
 const apron=(mat)=>{
  if(!m.trench){plane(100,100,0,0,mat);return}
  const b=TRENCH
  plane(100,b.zMin+50,0,(b.zMin-50)/2,mat)
  plane(100,50-b.zMax,0,(50+b.zMax)/2,mat)
  plane(b.xMin+50,b.zMax-b.zMin,(b.xMin-50)/2,(b.zMin+b.zMax)/2,mat)
  plane(50-b.xMax,b.zMax-b.zMin,(b.xMax+50)/2,(b.zMin+b.zMax)/2,mat)
  plane(b.xMax-b.xMin,b.zMax-b.zMin,0,(b.zMin+b.zMax)/2,earth,b.bottom)
  for(const x of [b.xMin,b.xMax])box(g,.06,-b.bottom,b.zMax-b.zMin,x,b.bottom/2,(b.zMin+b.zMax)/2,earth)
  for(const z of [b.zMin,b.zMax])box(g,b.xMax-b.xMin,-b.bottom,.06,0,b.bottom/2,z,earth)
  for(const x of [-3.3,3.3])for(const z of [3.5,6.15]){box(g,.32,.05,.32,x,.025,z,mats.black);cyl(g,.03,.13,.42,x,.235,z,mats.amber,10)}
 }
 const windows=(p,w,d,height,k=1)=>{
  for(let y=1.6;y<height-.55;y+=1.8)for(let x=-w/2+1.15;x<w/2-.6;x+=2.0){
   box(p,1.18,1.1,.065,x,y,k*(d/2+.025),mats.glass)
   box(p,1.32,.10,.15,x,y-.61,k*(d/2+.07),mats.gray)
   box(p,.035,1.1,.085,x,y,k*(d/2+.07),mats.steel)
  }
 }
 const house=(x,z,w,d,height,color)=>{
  const p=group(g,x,0,z);box(p,w,height,d,0,height/2,0,paint(color))
  box(p,w+.20,.18,d+.20,0,height,0,roof)
  windows(p,w,d,height,z<0?1:-1)
  return p
 }
 const shed=(x,z,w,d,height,color)=>{
  const p=group(g,x,0,z);box(p,w,height,d,0,height/2,0,paint(color))
  for(const k of [-1,1]){const a=box(p,w+.4,.15,d*.57,0,height+.36,k*d*.25,roof);a.rotation.x=k*.24}
  box(p,w*.36,height*.7,.08,0,height*.35,(z<0?1:-1)*(d/2+.04),mats.grill)
  return p
 }
 const lamp=(x,z)=>{cyl(g,.055,.085,5.4,x,2.7,z,mats.steel,12);line(g,V(x,5.3,z),V(x,5.65,z+.75),.05,mats.steel);box(g,.31,.12,.65,x,5.65,z+.8,mats.grill);box(g,.22,.03,.49,x,5.58,z+.8,mats.white)}
 const treeAt=(x,z,k)=>{
  const tall=3.6+(k%5)*.49, p=group(g,x,0,z)
  cyl(p,.07,.15,tall*.66,0,tall*.33,0,bark,8)
  if(k%3===0){
   for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry(tall*(.31-i*.055),tall*.55,9),i%2?leaf:tree,p,0,tall*(.48+i*.18),0)
  }else{
   for(const [dx,dy,dz] of [[0,.73,0],[.35,.6,-.2],[-.33,.57,.24],[.07,.6,-.25]])mesh(new THREE.IcosahedronGeometry(tall*.26,1),k%2?leaf:tree,p,dx*tall*.35,dy*tall,dz*tall*.35)
  }
 }
 const fence=(z,x0,x1)=>{for(let x=x0;x<=x1;x+=2){box(g,.095,1.25,.095,x,.625,z,mats.wood);if(x+2<=x1)for(const y of [.48,1.0])box(g,2,.10,.09,x+1,y,z,mats.wood)}}
 if(site==='city'){
  apron(asphalt)
  for(const k of [-1,1]){box(g,55,.14,2.3,0,.07,k*10.45,cement);for(let x=-23;x<23;x+=3){groundMark(g,x,k*8.4,1.65,.07,0xe9e9d0);if(x%2===1)lamp(x,k*11.2)}}
  for(let i=0;i<5;i++){const x=-21+i*10.4;house(x,-16.3,9.1,7.8,7+i%3*2,[0xb5b5af,0xb7a89a,0x89979a][i%3]);if(!m.floor)house(x,18.3,9.0,8.0,8.5+i%2*3,[0xadb0ae,0xc2b2a0][i%2])}
  if(m.floor){house(-14.8,15,8.8,8,11,0xb0aea3);house(16,15,8.6,8,10,0xa4a9a7)}
  for(const [x,z] of [[-10,9],[10,9],[-10,-9],[10,-9]])treeAt(x,z,2)
  for(let x=-8;x<9;x+=1.0)groundMark(g,x,-8.4,.5,.14,0xf4f0dc)
 }else if(site==='forest'){
  const forestFloor=paint(0x68784b),road=paint(0xa18b6c),rut=paint(0x887456),verge=paint(0x7d8054)
  apron(forestFloor)
  // A winding logging road passes under the truck, widening into a small
  // clearing where its outriggers and log piles fit. No sawmill buildings.
  const stations=[[-50,-2.6,2.7],[-30,-1.3,2.5],[-17,1.0,2.8],[-10,.3,3.3],[-6,-.75,4.0],[0,-.15,4.2],[6,.3,3.8],[11,.8,3.15],[19,2.1,2.7],[32,4.0,2.4],[50,5.4,2.7]]
  const ribbon=(half,offset,mat,y)=>{
   const verts=[],idx=[]
   for(const [x,z,w] of stations)verts.push(x,y,z+offset-half*w,x,y,z+offset+half*w)
   for(let i=0;i<stations.length-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();const a=mesh(geo,mat,g);a.castShadow=false
  }
  ribbon(1.2,0,verge,.006);ribbon(1,0,road,.01);ribbon(.105,-1.04,rut,.013);ribbon(.105,1.04,rut,.013)
  // The actual cargo positions remain in the clear forest loading alcove.
  plane(8.7,4.5,.2,-5.6,road,.008)
  const gravel=paint(0x958064),gravelLight=paint(0xb09876)
  for(let i=0;i<120;i++){
   const x=-24+((i*193)%481)/10,z=-2.6+((i*129)%53)/10
   if(Math.abs(x)<4.8&&Math.abs(z)<1.15)continue
   const patch=mesh(new THREE.CircleGeometry(.028+(i%7)*.018,5),i%3?gravel:gravelLight,g,x,.018,z+x*.035)
   patch.rotation.x=-Math.PI/2;patch.scale.set(1+(i%3)*.45,1,1);patch.castShadow=false
  }
  let seed=54831
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  // Near tree lines frame the work clearing. Leave the road and the two
  // usual orbit-camera diagonals clear; dense rows continue beyond them.
  let treeId=0
  for(let x=-38;x<=38;x+=3.25)for(const k of [-1,1])for(const row of [10.1,13.5,17.1,21.5,26.0]){
   const xx=x+(rand()-.5)*1.8,zz=k*(row+(rand()-.5)*1.6)
   if(row===10.1&&((k>0&&xx>5.8&&xx<13.6)||(k<0&&xx<-5.8&&xx>-13.6)))continue
   // The trail stays open at both ends.
   if(Math.abs(zz-(xx*.11))<6)continue
   treeAt(xx,zz,treeId++)
  }
  // Lower shrubs, cut stumps and scattered rocks; all outside the handling pad.
  for(let i=0;i<42;i++){
   const x=-28+((i*43)%57),z=(i%2?1:-1)*(7.7+((i*11)%11)*.5)
   if(Math.abs(x)<7.2&&Math.abs(z)<9.0)continue
   if(i%5===0){cyl(g,.15,.22,.26,x,.13,z,bark,9);cyl(g,.152,.152,.016,x,.269,z,mats.wood2,12)}
   else if(i%3===0)mesh(new THREE.DodecahedronGeometry(.26+(i%3)*.07,0),rock,g,x,.18,z)
   else mesh(new THREE.IcosahedronGeometry(.35+(i%4)*.08,1),i%2?leaf:tree,g,x,.35,z)
  }
 }else if(site==='sawmill'){
  apron(dirt);plane(18,17,0,0,paint(0xaaa08f),.002)
  shed(-15,-12,9,7,4.2,0x9e8c6f)
  sign(g,4.2,.75,-15,3.8,-8.44,'PILANA','','#5f513e','#eee9d7')
  for(let i=0;i<34;i++){const side=i%2===0?-1:1,x=side*(11.5+((i*37)%12)),z=-18+((i*79)%40);treeAt(x,z,i)}
  for(let i=0;i<17;i++)treeAt(-18+i*2.4,-20+(i%3)*1.6,i+30)
  for(let j=0;j<3;j++)for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const x=-13+j*4.5,z=10+i*.39+r*.19;const log=cyl(g,.19,.22,3.7,x,.24+r*.34,z,bark,12);log.rotation.z=Math.PI/2;cyl(g,.18,.18,.02,x+1.86,.24+r*.34,z,mats.wood2,16).rotation.z=Math.PI/2}
 }else if(site==='rural'){
  apron(grass)
  // Unpaved handling pad on the actual land, with opening for the trench.
  if(m.trench){const b=TRENCH;plane(16,12,0,-2.35,dirt,.003);plane(5-b.xMax,5.5,(5+b.xMax)/2,5.7,dirt,.003);plane(5+b.xMin,5.5,(-5+b.xMin)/2,5.7,dirt,.003);plane(b.xMax-b.xMin,2,0,7,dirt,.003)}
  else plane(17,17,0,0,dirt,.003)
  shed(13,-10.7,8,7,3.9,0xb39173);house(-13,-13,6,5,3.3,0xd7c5ad)
  cyl(g,1.3,1.3,5.8,19,2.9,-11,mats.gray,20);mesh(new THREE.ConeGeometry(1.4,.85,20),mats.steel,g,19,6.2,-11)
  fence(10.7,-22,22);fence(-9.8,-22,5)
  for(let i=0;i<15;i++){const x=-22+i*3.2,z=15+(i%3)*2.2;treeAt(x,z,i)}
  for(let i=0;i<6;i++){const bale=cyl(g,.51,.51,.95,12+i%3*1.3,.52,7.8+Math.floor(i/3)*1.2,mats.wood2,16);bale.rotation.z=Math.PI/2}
 }else if(site==='quarry'){
  apron(rock);plane(19,17,0,0,paint(0xb4afa2),.002)
  for(let i=0;i<9;i++){const x=-24+i*6.2;for(let j=0;j<3;j++)box(g,6.45,2.15,3.8,x,1.075+j*2.15,-13.5-j*2.65,paint([0x9a968b,0x8e8b82,0x7d7a74][j]))}
  for(let i=0;i<40;i++){const x=(i%2?1:-1)*(10.8+(i*13%7)),z=-6+(i*7%19);const r=.38+(i%5)*.18;const a=mesh(new THREE.DodecahedronGeometry(r,0),i%3?rock:cement,g,x,r*.6,z);a.rotation.set(i*.72,i*.43,i*.31);a.scale.set(1.3,.82,.95)}
  shed(16,-9,7,5,3.6,0x938a78)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(g,1.25,.85,1.05,-9.5-i*1.45,.425+j*.86,9.2,cement)
 }else if(site==='harbor'){
  const b=HARBOR,ripple=paint(0x729ca6);plane(100,b.edge+50,0,(b.edge-50)/2,cement);plane(100,50-b.edge,0,(50+b.edge)/2,water,b.water)
  box(g,100,.45,.12,0,-.225,b.edge-.05,earth)
  box(g,100,.07,.16,0,.035,b.edge-.08,mats.steel)
  for(let i=-7;i<=7;i++)if(Math.abs(i)>1){const x=i*3.2;cyl(g,.11,.14,.38,x,.19,b.edge-.36,mats.black,12);cyl(g,.20,.20,.09,x,.38,b.edge-.36,mats.yellow)}
  for(let i=0;i<31;i++){const x=-30+((i*31)%60),z=4.0+((i*47)%30);if(Math.abs(x)<5&&z<9)continue;const a=box(g,1.1+(i%3)*.7,.005,.022,x,b.water+.004,z,ripple);a.castShadow=false}
  const vessel=(x,z,len,width,deck,y,active)=>{
   const p=group(g,x,0,z),hull=paint(0x344d57),red=paint(0x884639),stripe=paint(0xd4d6cc)
   // Bevelled bow and transom, sloped sides, separate waterline and deck.
   const outline=[[-.50,0],[-.455,-.35],[-.36,-.50],[.35,-.50],[.48,-.40],[.50,-.23],[.50,.23],[.48,.40],[.35,.50],[-.36,.50],[-.455,.35]]
   const ring=(sx,sz,yy)=>outline.map(([u,v])=>[u*len*sx,yy,v*width*sz])
   const skin=(a,b,mat)=>{
    const pos=[],idx=[],n=a.length
    for(const v of [...a,...b])pos.push(...v)
    for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n+j,i,n+j,n+i)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();mat.side=THREE.DoubleSide;mesh(geo,mat,p)
   }
   const lower=ring(.86,.77,y-.38),waterline=ring(.97,.94,y+.11),upper=ring(1,1,deck-.045)
   skin(lower,waterline,red);skin(waterline,upper,hull)
   const shape=new THREE.Shape();outline.forEach(([u,v],i)=>i?shape.lineTo(u*len,-v*width):shape.moveTo(u*len,-v*width));shape.closePath()
   const decking=mesh(new THREE.ShapeGeometry(shape),mats.steel,p,0,deck,0);decking.rotation.x=-Math.PI/2
   for(let i=0;i<Math.floor(len/.37);i++){
    const xx=-len/2+.18+i*.37
    const factor=xx<-len*.36?Math.max(.1,(xx+len*.5)/(len*.14)):xx>len*.35?Math.max(.45,1-(xx-len*.35)/(len*.15)*.53):1
    box(p,.018,.009,(width-.13)*factor,xx,deck+.006,0,mats.gray)
   }
   for(let i=0;i<upper.length;i++){
    const j=(i+1)%upper.length,A=V(...upper[i]),B=V(...upper[j])
    line(p,A,B,.041,mats.darkBlue)
    line(p,A.clone().add(V(0,-.16,0)),B.clone().add(V(0,-.16,0)),.017,stripe)
   }
   // Keep low rails and bollards on the far edge, not across the load zones.
   for(const side of [-1,1]){
    line(p,V(-len*.36,deck+.085,side*width*.48),V(len*.35,deck+.085,side*width*.48),.041,mats.darkBlue)
    for(const t of [-len*.36,len*.35]){
     cyl(p,.06,.085,.18,t,deck+.09,side*(width/2-.18),mats.black)
     cyl(p,.105,.105,.04,t,deck+.19,side*(width/2-.18),mats.yellow)
    }
    for(const t of [-len*.28,-len*.06,len*.18]){
     const fender=cyl(p,.10,.10,.21,t,deck-.18,side*width*.49,mats.rubber,12);fender.rotation.x=Math.PI/2
    }
   }
   // Small bow fixtures and anchor fairlead.
   cyl(p,.16,.18,.12,-len*.38,deck+.065,0,mats.black,16)
   cyl(p,.10,.10,.13,-len*.38,deck+.14,0,mats.steel,16)
   box(p,.27,.11,.20,-len*.43,deck+.055,0,mats.grill)
   if(active){
     // Wheelhouse kept at the far end, away from the marked working deck.
     box(p,1.35,1.18,1.04,len*.34,deck+.59,width*.32,mats.white)
     box(p,1.43,.13,1.10,len*.34,deck+1.24,width*.32,mats.darkBlue)
     box(p,1.20,.37,.055,len*.34,deck+.88,width*.32-.55,mats.glass)
     box(p,.055,.37,.86,len*.34-.70,deck+.88,width*.32,mats.glass)
     cyl(p,.036,.04,.84,len*.34,deck+1.66,width*.32,mats.steel,10)
     box(p,.67,.07,.07,len*.34,deck+2.05,width*.32,mats.white)
     for(const dz of [-.25,.10])box(p,.055,.29,.035,len*.34-.707,deck+.88,width*.32+dz,mats.white)
     box(p,.055,.55,.26,len*.34+.705,deck+.37,width*.32-.15,mats.gray)
     const buoy=mesh(new THREE.TorusGeometry(.12,.033,8,20),mats.red,p,len*.34,deck+.43,width*.32-.57)
     for(const t of [-.085,.085])box(p,.043,.043,.026,len*.34+t,deck+.43,width*.32-.605,mats.white)
     line(p,V(-len*.42,deck+.18,-width*.46),V(-len*.50,deck+.15,-width*.56),.028,mats.steel)
   }else{
    box(p,2.05,1.6,width*.77,len*.29,deck+.8,0,mats.white);box(p,2.12,.14,width*.8,len*.29,deck+1.65,0,mats.darkBlue)
    box(p,.055,.45,width*.65,len*.29-1.06,deck+1.22,0,mats.glass)
    for(const k of [-1,1])for(let j=0;j<3;j++)box(p,.42,.39,.06,len*.29-.63+j*.52,deck+1.18,k*width*.39,mats.glass)
    cyl(p,.04,.05,1.16,len*.29,deck+2.18,0,mats.steel,10);box(p,.73,.09,.09,len*.29,deck+2.76,0,mats.white)
    for(let i=0;i<3;i++)box(p,len*.15,.29,width*.68,-len*.29+i*len*.17,deck+.16,0,mats.darkBlue)
   }
   return p
  }
  if(m.harbor==='ship')vessel(0,(b.zMin+b.zMax)/2,b.xMax-b.xMin,b.zMax-b.zMin,b.deck,b.water,true)
  vessel(16,9.8,11.4,4.0,.82,b.water,false);vessel(-19,16,13.2,4.2,.89,b.water,false)
  for(const k of [-1,1]){shed(k*15,-8,8.0,6.0,3.8,0x9caba9);for(let j=0;j<3;j++)box(g,3.5,1.5,1.9,k*(11+j*4),.75,-.7,j%2?mats.rust:mats.darkBlue)}
  for(const x of [-9.8,9.8])lamp(x,1.4)
  // Freestanding port sign in the open: no wall intersects its panel.
  for(const x of [8.58,11.42])box(g,.12,2.80,.12,x,1.40,-4.45,mats.steel)
  box(g,3.45,.74,.10,10,2.45,-4.45,mats.darkBlue)
  sign(g,3.3,.64,10,2.45,-4.385,'REČNA LUKA','','#304b56','#f2f1e8')
  for(let i=-11;i<=11;i++)if(Math.abs(i)>2)groundMark(g,i*1.8,b.edge-.64,1.0,.09,0xe2c16c)
  if(m.harbor==='ship'){
   // Mooring lines to posts far from the stabilizers and marked loading slots.
   for(const k of [-1,1]){
    const xx=k*4.15;cyl(g,.12,.14,.38,xx,.19,b.edge-.36,mats.black,12);cyl(g,.18,.18,.075,xx,.38,b.edge-.36,mats.yellow,12)
    line(g,V(xx,.40,b.edge-.36),V(k*2.65,b.deck+.19,b.zMin+.17),.019,mats.rust)
   }
  }
 }
}
