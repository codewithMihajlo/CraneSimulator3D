// Invented game geometry, loads and limits: NOT manufacturer's charts or operating instructions.
export const DEG = Math.PI / 180
export const PIVOT = { x: -1.25, y: 3.96, z: 0 }
export const L1 = 2.50, L2 = 2.52, MAX_EXT = 3.15, BED_Y = 1.30
// Outer boom is mounted on the side of the inner boom, on an extended hinge pin.
export const JIB_OFFSET = -.44
// Optional hydraulic fly-jib: fictional dimensions and payload limits for this game.
export const FLY_LEN=3.0, FLY_COUNT=6, FLY_MAX=12.0
export const CARGO_TRUCK_Z=-5.35
export const BUILDING={xMin:-4.5,xMax:4.5,zMin:5.45,zMax:10.85,story:3,slab:.23}
export const FLY_LIMITS={flyAngle:[-125,75],flyExt:[0,FLY_MAX]}
export const DRILL_DEPTH=1.0
// Parking-service branch: a straight telescopic boom on a DAF LF. Fictional
// simulation dimensions, independent of the MS knuckle-boom mechanism.
export const RECOVERY_LEN=3.05,RECOVERY_EXT=4.65,RECOVERY_STAGES=3
export const RECOVERY_STOW={yaw:0,main:-5,elbow:0,extension:0,rotation:0}
export const RECOVERY_LIMITS={main:[-40,75],extension:[0,RECOVERY_EXT]}
export const RECOVERY_CYL_BASE={x:.40,y:-1.52,z:0},RECOVERY_CYL_HEAD={x:1.19,y:-.22,z:0}
export const EXTRA_WALL={xMin:-4.6,xMax:4.6,zMin:3.1,zMax:3.32,height:1.92}
// Compact transverse parking pose, inspired by a folded knuckle-boom crane.
export const STOW = {yaw:90,main:-62,elbow:-154,extension:0,rotation:0}
const RETRACT_ELBOW=-173, RELEASE_ELBOW=-164
export const WORK = {yaw:-6,main:12,elbow:-59,extension:0,rotation:0}
export const SLEW_LIMITS = [-200,200] // finite virtual rack travel, not a manufacturer's range
// Shared visual-game mechanism. Dimensions are stylized, not engineering specifications.
export const MAIN_CYL_BASE = Object.freeze({x:.66,y:-1.95,z:0})
export const MAIN_CYL_HEAD = Object.freeze({x:.42,y:-.20,z:0})
export const MAIN_CYL_BARREL = 1.40
export const ELBOW_CYL_BASE = Object.freeze({x:.68,y:-.38,z:0})
export const ELBOW_CYL_BARREL = .96
export const LINK_PIVOT = Object.freeze({x:L1-.3881,y:-.2107,z:0})
export const LINK_JIB = Object.freeze({x:.2184,y:.2698,z:0})
export const LINK_ARM = .4504, LINK_COUPLER = .6113
export const TELE_START = L2-1.23, TELE_LEN = 1.30, TELE_COUNT = 3
export const TELE_CYL_BARREL = 1.10
export const CHAIN_RADIUS = .065, CHAIN_RUN = .585, CHAIN_SIDE = -.235
// The transport saddle belongs to the first boom. Its pin is expressed in
// that moving link's coordinates, matched to the outer nose at full retraction.
export const PARK_LOCAL = Object.freeze({u:L2-.18,v:-.32,side:.11})
const parkAngle=STOW.elbow*DEG
export const PARK_SUPPORT_LOCAL=Object.freeze({
 x:L1+PARK_LOCAL.u*Math.cos(parkAngle)-PARK_LOCAL.v*Math.sin(parkAngle),
 y:PARK_LOCAL.u*Math.sin(parkAngle)+PARK_LOCAL.v*Math.cos(parkAngle),
 z:JIB_OFFSET+PARK_LOCAL.side
})
export const PARK_SUPPORT_ROOT=Object.freeze({x:PARK_SUPPORT_LOCAL.x+.17,y:-.19,z:-.245})
export const LIMITS = {main:[-62,78],elbow:[RETRACT_ELBOW,25],extension:[0,MAX_EXT],...FLY_LIMITS}
export const MISSIONS = [
 {id:'practice',title:'Slobodan rad',type:'VEŽBA',difficulty:'Slobodno',description:'Vežbaj rasklapanje, rad sa stabilizatorima i premeštanje tereta.',task:'Premesti paletu u označenu zonu.',cargo:'paleta',mass:420,height:.8,size:[1.3,1.1],start:[2.82,BED_Y,0],target:[-.7,0,5.1],tolerance:.85,time:420,tool:'hook'},
 {id:'unload',title:'Istovar materijala',type:'NALOG 01',difficulty:'Lako',description:'Istovari paletu sa sanduka i odloži je u zonu skladišta.',task:'Paleta → istovarna zona.',cargo:'paleta',mass:480,height:.8,size:[1.3,1.1],start:[2.82,BED_Y,0],target:[-.7,0,5.15],tolerance:.70,time:300,tool:'hook'},
 {id:'steel',title:'Utovar čeličnih profila',type:'NALOG 02',difficulty:'Srednje',description:'Podigni snop profila sa zemlje i precizno ga spusti na sanduk.',task:'Profili → sanduk kamiona.',cargo:'profili',mass:690,height:.5,size:[2.25,.85],start:[.4,0,4.5],target:[2.25,BED_Y,0],tolerance:.60,time:360,tool:'hook'},
 {id:'pipe',title:'Transport čeličnih cevi',type:'NALOG 03',difficulty:'Srednje',description:'Prenesi svežanj cevi sa jedne strane kamiona na drugu.',task:'Cevi → zona materijala.',cargo:'cevi',mass:620,height:.85,size:[2.1,1.1],start:[2.1,0,-4.2],target:[-.3,0,5.0],tolerance:.70,time:380,tool:'hook'},
 {id:'barrier',title:'Betonska barijera',type:'NALOG 04',difficulty:'Teško',description:'Podigni tešku barijeru i odloži je uz označeno mesto.',task:'Barijera → zaštitna zona.',cargo:'barijera',mass:980,height:.85,size:[2.0,.78],start:[.5,0,3.4],target:[-3.6,0,3.3],tolerance:.65,time:400,tool:'hook'},
 {id:'precision',title:'Precizna montaža',type:'NALOG 05',difficulty:'Ekspert',description:'Precizno odloži sanduk u maloj montažnoj zoni.',task:'Sanduk → montažna zona.',cargo:'sanduk',mass:560,height:1,size:[1.05,1.05],start:[2.5,BED_Y,0],target:[-4.7,0,3.9],tolerance:.42,time:400,tool:'hook'},
 {id:'car',title:'Utovar automobila',type:'NALOG 06',difficulty:'Teško',description:'Prebaci mali automobil na sanduk pomoću simulirane priveznice sa četiri tačke.',task:'Automobil → sanduk kamiona.',cargo:'automobil',mass:970,height:1.10,size:[3.25,1.48],start:[.3,0,4.15],target:[2.05,BED_Y,0],tolerance:.60,time:450,tool:'hook'},
 {id:'container',title:'Podizanje kontejnera',type:'NALOG 07',difficulty:'Teško',description:'Prenesi mali kontejner iz skladišne zone na obeleženo mesto.',task:'Kontejner → zona istovara.',cargo:'kontejner',mass:860,height:1.30,size:[2.40,1.45],start:[2.15,BED_Y,0],target:[-.3,0,4.7],tolerance:.65,time:450,tool:'hook'},
 {id:'logs',title:'Utovar drvenih trupaca',type:'NALOG 08',difficulty:'Srednje',description:'Koristi hvataljku i rotator za premeštanje snopa drvenih trupaca.',task:'Trupci → sanduk kamiona.',cargo:'trupci',mass:570,height:.82,size:[2.6,1.0],start:[.25,0,-4.6],target:[2.25,BED_Y,0],tolerance:.62,time:420,tool:'grapple'},
 {id:'loglift',title:'LOGLIFT — utovar drveta',type:'NALOG 09',difficulty:'Srednje',description:'Utovari četiri grupe trupaca, jednu po jednu, pomoću hvataljke i rotatora.',task:'4 snopa → četiri mesta na sanduku.',cargo:'trupci',mass:310,height:.68,size:[1.75,.86],start:[-.1,0,-4.4],target:[.55,BED_Y,-.55],loads:[
  {start:[-.1,0,-4.4],target:[.55,BED_Y,-.55]},{start:[2.0,0,-4.5],target:[2.70,BED_Y,-.55]},
  {start:[-.1,0,-6.1],target:[.55,BED_Y,.55]},{start:[2.0,0,-6.2],target:[2.70,BED_Y,.55]}],tolerance:.43,time:900,tool:'grapple'},
 {id:'drill',title:'Bušenje rupe',type:'NALOG 10',difficulty:'Srednje',description:'Postavi hidrauličnu bušačku garnituru iznad označene tačke i izbuši rupu dubine 1 m.',task:'Izbuši rupu na označenoj tački.',cargo:'bušač',mass:0,height:0,size:[.8,.8],start:[.2,0,4.4],target:[.2,0,4.4],tolerance:.36,time:400,tool:'auger',drill:true},
 {id:'terrace1',title:'Paleta na terasu — 1. sprat',type:'NALOG 11',difficulty:'Srednje',description:'Podigni paletu sa zemlje na označenu zonu terase prvog sprata.',task:'Paleta → terasa na 3 m.',cargo:'paleta',mass:320,height:.75,size:[1.15,.95],start:[1.5,0,-4.0],target:[0,3,6.15],floor:1,tolerance:.55,time:520,tool:'hook'},
 {id:'floor3',title:'Teret na 3. sprat — džib',type:'NALOG 12',difficulty:'Teško',description:'Montiraj džib, prihvati paletu i podigni je na treći sprat.',task:'Paleta → treći sprat (9 m).',cargo:'paleta',mass:250,height:.75,size:[1.15,.95],start:[1.5,0,-4.1],target:[0,9,6.2],floor:3,jib:true,tolerance:.55,time:650,tool:'hook'},
 {id:'floor5',title:'Teret na 5. sprat — džib',type:'NALOG 13',difficulty:'Teško',description:'Koristi dodatnu polugu i njene teleskope za podizanje tereta na peti sprat.',task:'Paleta → peti sprat (15 m).',cargo:'paleta',mass:220,height:.75,size:[1.15,.95],start:[1.6,0,-4.1],target:[0,15,6.2],floor:5,jib:true,tolerance:.55,time:780,tool:'hook'},
 {id:'rebar3',title:'Armatura — 3. sprat, dva snopa',type:'NALOG 14',difficulty:'Teško',description:'Prevezi dva odvojena snopa armature do njihovih mesta na trećem spratu.',task:'2 snopa → 2 zone na 9 m.',cargo:'armatura',mass:260,height:.40,size:[2.35,.58],start:[.4,0,-4.3],target:[-1.55,9,6.3],loads:[
  {start:[.4,0,-4.3],target:[-1.55,9,6.3]},{start:[3.1,0,-4.3],target:[1.55,9,6.3]}],floor:3,jib:true,tolerance:.50,time:1050,tool:'hook'},
 {id:'unload4',title:'Istovar blokova — 4 palete',type:'NALOG 15',difficulty:'Srednje',description:'Sa drugog kamiona istovari četiri palete betonskih blokova, svaku na označeno mesto.',task:'4 palete blokova → skladišne zone.',cargo:'blokovi',mass:330,height:.78,size:[1.02,.96],start:[.1,BED_Y,CARGO_TRUCK_Z],target:[-1.4,0,4.2],loads:[
  {start:[.1,BED_Y,CARGO_TRUCK_Z],target:[-1.4,0,4.2]},{start:[1.4,BED_Y,CARGO_TRUCK_Z],target:[.1,0,4.2]},
  {start:[2.7,BED_Y,CARGO_TRUCK_Z],target:[1.6,0,4.2]},{start:[4.0,BED_Y,CARGO_TRUCK_Z],target:[3.1,0,4.2]}],fromTruck:true,tolerance:.43,time:1050,tool:'hook'},
 {id:'blocks7',title:'Blokovi na 7. sprat — džib',type:'NALOG 16',difficulty:'Ekspert',description:'Podigni dve palete blokova sa drugog kamiona na sedmi sprat zgrade.',task:'2 palete blokova → dve zone na 21 m.',cargo:'blokovi',mass:190,height:.78,size:[1.02,.96],start:[.5,BED_Y,CARGO_TRUCK_Z],target:[-1.1,21,5.98],loads:[
  {start:[.5,BED_Y,CARGO_TRUCK_Z],target:[-1.1,21,5.98]},{start:[2.8,BED_Y,CARGO_TRUCK_Z],target:[1.1,21,5.98]}],floor:7,fromTruck:true,jib:true,tolerance:.42,time:1200,tool:'hook'},
 {id:'excavator',title:'Utovar mini-bagera',type:'NALOG 17',difficulty:'Teško',description:'Podigni kompaktni mini-bager i smesti ga na sanduk.',task:'Mini-bager → sanduk.',cargo:'bager',mass:720,height:1.40,size:[2.6,1.20],start:[.5,0,4.2],target:[2.15,BED_Y,0],tolerance:.60,time:540,tool:'hook',site:'construction'},
 {id:'beam',title:'Montaža čelične grede',type:'NALOG 18',difficulty:'Teško',description:'Prenesi čeličnu I-gredu na označeno mesto konstrukcije prvog sprata.',task:'Greda → konstrukcija na 3 m.',cargo:'greda',mass:510,height:.42,size:[3.15,.52],start:[1.0,0,-4.3],target:[0,3,6.10],floor:1,tolerance:.48,time:620,tool:'hook',site:'construction'},
 {id:'hvac',title:'Klima-uređaj na krovu',type:'NALOG 19',difficulty:'Teško',description:'Uz džib pažljivo postavi industrijski klima-uređaj na krov.',task:'Klima-uređaj → krov na 9 m.',cargo:'klima',mass:230,height:.85,size:[1.25,1.02],start:[1.5,0,-4.0],target:[0,9,6.15],floor:3,jib:true,tolerance:.48,time:670,tool:'hook',site:'roof'},
 {id:'concretepipes',title:'Utovar betonskih cevi',type:'NALOG 20',difficulty:'Srednje',description:'Utovari dve betonske cevi, jednu po jednu, na označena mesta.',task:'2 cevi → sanduk.',cargo:'betonska cev',mass:390,height:.92,size:[1.45,.92],start:[.2,0,4.2],target:[.8,BED_Y,0],loads:[
  {start:[.2,0,4.2],target:[.8,BED_Y,0]},{start:[2.4,0,4.3],target:[2.80,BED_Y,0]}],tolerance:.55,time:730,tool:'hook',site:'construction'},
 {id:'wall',title:'Teret preko visokog zida',type:'NALOG 21',difficulty:'Teško',description:'Podigni paletu tako da zaobiđe zid i spusti je u zonu iza njega.',task:'Paleta → prostor iza zida.',cargo:'paleta',mass:360,height:.75,size:[1.15,.95],start:[2.82,BED_Y,0],target:[.2,0,4.9],tolerance:.55,time:620,tool:'hook',wall:true,site:'wall'},
 {id:'stone',title:'Precizno postavljanje kamena',type:'NALOG 22',difficulty:'Ekspert',description:'Postavi dve kamene kocke na precizno obeležene zone.',task:'2 kamena bloka → montažne zone.',cargo:'kamen',mass:530,height:.70,size:[1.10,.90],start:[.2,0,-4.3],target:[-.9,0,4.5],loads:[
  {start:[.2,0,-4.3],target:[-.9,0,4.5]},{start:[2.0,0,-4.4],target:[.9,0,4.5]}],tolerance:.36,time:820,tool:'hook',site:'quarry'},
 {id:'pauk1',title:'Pauk — nepropisno parkiran auto',type:'NALOG 23',difficulty:'Lako',description:'Ukloni mali automobil iz označenog parking mesta pomoću H-priveznice.',task:'Automobil → platforma pauka.',cargo:'automobil',mass:870,height:1.10,size:[3.25,1.48],start:[.5,0,4.25],target:[2.15,BED_Y,0],tolerance:.60,time:550,tool:'recovery',recovery:true,site:'street',carColor:0x416d9a},
 {id:'pauk2',title:'Pauk — vozilo između dva automobila',type:'NALOG 24',difficulty:'Teško',description:'Izvuci automobil iz uskog parking mesta između drugih vozila i utovari ga.',task:'Automobil → platforma, bez dodirivanja suseda.',cargo:'automobil',mass:900,height:1.10,size:[3.25,1.48],start:[.3,0,-4.2],target:[2.15,BED_Y,0],tolerance:.52,time:650,tool:'recovery',recovery:true,site:'tight',carColor:0xb43839},
 {id:'pauk3',title:'Pauk — neispravan gradski automobil',type:'NALOG 25',difficulty:'Srednje',description:'Podigni vozilo iz gradske ulice i bezbedno ga postavi na platformu.',task:'Vozilo u kvaru → platforma.',cargo:'automobil',mass:940,height:1.16,size:[3.42,1.50],start:[1.6,0,4.2],target:[2.10,BED_Y,0],tolerance:.50,time:650,tool:'recovery',recovery:true,site:'breakdown',carColor:0x8b999b},

 {id:'poles',title:'Utovar betonskih stubova',type:'NALOG 26',difficulty:'Srednje',description:'Prenesi dva betonska stuba iz skladišta na označena mesta sanduka.',task:'2 stuba → sanduk.',cargo:'stub',mass:410,height:.40,size:[2.9,.42],start:[.3,0,-4.4],target:[2.1,BED_Y,-.51],loads:[{start:[.3,0,-4.4],target:[2.1,BED_Y,-.51]},{start:[.3,0,-5.8],target:[2.1,BED_Y,.51]}],tolerance:.50,time:780,tool:'hook',worksite:'industrial'},
 {id:'scaffold',title:'Doprema građevinske skele',type:'NALOG 27',difficulty:'Srednje',description:'Istovari složene ramove skele na obeleženu zonu pored gradilišta.',task:'Skela → montažna zona.',cargo:'skela',mass:280,height:.65,size:[2.15,1.05],start:[2.4,BED_Y,0],target:[-.6,0,4.9],tolerance:.56,time:410,tool:'hook',worksite:'city'},
 {id:'tractor',title:'Utovar traktora',type:'NALOG 28',difficulty:'Teško',description:'Podigni mali traktor i postavi ga na ravnu platformu kamiona.',task:'Traktor → sanduk.',cargo:'traktor',mass:720,height:1.45,size:[2.80,1.45],start:[.3,0,4.2],target:[2.15,BED_Y,0],tolerance:.58,time:550,tool:'hook',worksite:'rural'},
 {id:'forklift',title:'Utovar viljuškara',type:'NALOG 29',difficulty:'Teško',description:'Premesti kompaktni viljuškar iz industrijskog dvorišta na kamion.',task:'Viljuškar → sanduk.',cargo:'viljuskar',mass:760,height:1.65,size:[2.7,1.25],start:[.3,0,-4.2],target:[2.15,BED_Y,0],tolerance:.55,time:570,tool:'hook',worksite:'industrial'},
 {id:'trench',title:'Polaganje cevi u kanal',type:'NALOG 30',difficulty:'Teško',description:'Spusti dve betonske cevi na dno pripremljenog kanala.',task:'2 cevi → dno kanala.',cargo:'betonska cev',mass:320,height:.92,size:[1.55,.92],start:[.1,0,-4.2],target:[-.9,-.62,4.75],loads:[{start:[.1,0,-4.2],target:[-.9,-.62,4.75]},{start:[2.1,0,-4.2],target:[.9,-.62,4.75]}],tolerance:.42,time:850,tool:'hook',worksite:'rural',trench:true},
 {id:'wreck',title:'Pauk — havarisano vozilo',type:'NALOG 31',difficulty:'Teško',description:'Podigni oštećeni automobil H-priveznicom i odloži ga na platformu pauka.',task:'Havarisani auto → platforma.',cargo:'automobil',mass:910,height:1.10,size:[3.25,1.48],start:[.5,0,4.25],target:[2.15,BED_Y,0],tolerance:.53,time:650,tool:'recovery',recovery:true,worksite:'parking',site:'wreck',carColor:0x6e7981},
 {id:'boat',title:'Vađenje čamca iz vode',type:'NALOG 32',difficulty:'Teško',description:'Podigni mali čamac pored keja i smesti ga na sanduk kamiona.',task:'Čamac → sanduk.',cargo:'camac',mass:380,height:.85,size:[2.95,1.30],start:[.3,-.30,4.8],target:[2.15,BED_Y,0],tolerance:.58,time:580,tool:'hook',worksite:'harbor',harbor:'boat'},
 {id:'streetlight',title:'Doprema ulične rasvete',type:'NALOG 33',difficulty:'Srednje',description:'Istovari stub sa svetiljkom na obeleženo mesto za montažu.',task:'Stub rasvete → zona uz ulicu.',cargo:'rasveta',mass:230,height:.42,size:[3.25,.62],start:[2.1,BED_Y,0],target:[.0,0,4.8],tolerance:.55,time:460,tool:'hook',worksite:'city'},
 {id:'farwall',title:'Teret iza udaljenog zida',type:'NALOG 34',difficulty:'Ekspert',description:'Prenesi paletu preko zida na udaljeniju zonu iza njega.',task:'Paleta → daleka zona iza zida.',cargo:'paleta',mass:270,height:.75,size:[1.15,.95],start:[2.82,BED_Y,0],target:[.2,0,6.1],tolerance:.55,time:680,tool:'hook',wall:true,site:'wall',worksite:'city'},
 {id:'shipload',title:'Luka — utovar broda',type:'NALOG 35',difficulty:'Teško',description:'Utovari dva sanduka sa kopna na palubu teretnog broda.',task:'2 sanduka → paluba.',cargo:'sanduk',mass:330,height:.88,size:[1.25,1.05],start:[2.55,BED_Y,0],target:[-.85,.64,5.25],loads:[{start:[2.55,BED_Y,0],target:[-.85,.64,5.25]},{start:[.4,0,-4.2],target:[.85,.64,5.25]}],tolerance:.53,time:870,tool:'hook',worksite:'harbor',harbor:'ship'},
 {id:'shipunload',title:'Luka — istovar broda',type:'NALOG 36',difficulty:'Teško',description:'Prebaci dve palete sa brodske palube na označeni prostor na kopnu.',task:'2 palete → skladište na keju.',cargo:'paleta',mass:350,height:.75,size:[1.15,.95],start:[-.85,.64,5.25],target:[.8,0,-4.2],loads:[{start:[-.85,.64,5.25],target:[.8,0,-4.2]},{start:[.85,.64,5.25],target:[2.4,0,-4.2]}],tolerance:.48,time:870,tool:'hook',worksite:'harbor',harbor:'ship'},
 {id:'sawmill',title:'Pilana — otprema trupaca',type:'NALOG 37',difficulty:'Srednje',description:'Prebaci dva snopa trupaca iz pilane na kamion, koristeći rotator i hvataljku.',task:'2 snopa → sanduk.',cargo:'trupci',mass:340,height:.68,size:[1.9,.86],start:[.1,0,-4.4],target:[.7,BED_Y,0],loads:[{start:[.1,0,-4.4],target:[.7,BED_Y,0]},{start:[2.3,0,-4.4],target:[2.8,BED_Y,0]}],tolerance:.48,time:760,tool:'grapple',worksite:'sawmill'},

]
export const WORKSITES=[
 ['city','Grad'],['forest','Šuma'],['sawmill','Pilana'],['industrial','Industrijska hala'],['parking','Parking servis'],['rural','Seosko radilište'],['quarry','Kamenolom'],['harbor','Rečna luka']
]
export const siteForMission=m=>m.worksite||(m.recovery?'parking':m.floor||['barrier','car','wall','excavator'].includes(m.id)?'city':m.tool==='grapple'?'forest':m.id==='stone'?'quarry':['drill','concretepipes','pipe'].includes(m.id)?'rural':'industrial')
export const siteName=m=>WORKSITES.find(([id])=>id===siteForMission(m))?.[1]||'Radilište'
export const TRENCH={xMin:-2.7,xMax:2.7,zMin:3.65,zMax:6.0,bottom:-.62}
export const HARBOR={edge:3.55,water:-.30,deck:.64,xMin:-3.7,xMax:3.7,zMin:4.5,zMax:8.0}
const inRect=(x,z,b)=>x>=b.xMin&&x<=b.xMax&&z>=b.zMin&&z<=b.zMax
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const distXZ=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const allSupported=s=>s.supports.every(v=>v>=.92)
// Virtual LegBox readiness indicator; deliberately not an actual manufacturer sensor system.
export const legBoxReady=s=>s.pto&&!s.estop&&!s.tipped&&s.supports.every(v=>v>=1-1e-5)
// Hook loop's lowest visual point is 0.187 m below its reference. The
// suspension allowance leaves at least 0.40 m of vertical space below it.
export const SLING_DROP=.64
export const HOOK_BOTTOM=.187
export const anchor=(m,tool='hook')=>tool==='grapple'?m.height*.73:tool==='recovery'?m.height+1.10:m.height+SLING_DROP
export const toolOffset=tool=>tool==='grapple'?.57:tool==='auger'?1.65:.31
export const degNorm=a=>((a+540)%360)-180
export function getPose(s){
 if(s.mission?.recovery){
  const len=RECOVERY_LEN+s.extension,a0=s.main*DEG
  const flex=s.attached?clamp(s.mission.mass/1000*len*Math.abs(Math.cos(a0))*.30,0,2.2):0
  const mainAngle=s.main-flex,a=mainAngle*DEG,yaw=s.yaw*DEG
  const tip={x:PIVOT.x+len*Math.cos(a)*Math.cos(yaw),y:PIVOT.y+len*Math.sin(a),z:PIVOT.z-len*Math.cos(a)*Math.sin(yaw)}
  const hook={...tip,y:tip.y-toolOffset(s.tool)}
  return {elbow:tip,jibRoot:PIVOT,boomTip:tip,tip,hook,reach:Math.hypot(tip.x-PIVOT.x,tip.z-PIVOT.z),mainAngle,elbowAngle:0,flex}
 }
 const nominalReach=L1*Math.cos(s.main*DEG)+(L2+s.extension)*Math.cos((s.main+s.elbow)*DEG)+(s.flyMounted?(FLY_LEN+s.flyExt)*Math.cos((s.main+s.elbow+s.flyAngle)*DEG):0)
 // Elastic deflection is a stylized game effect, applied to the same joints that render.
 const flex=s.attached?clamp((s.mission.mass/1000)*Math.hypot(nominalReach,JIB_OFFSET)/4.8*2.05,0,3.6):0
 const mainAngle=s.main-flex*.33, elbowAngle=s.elbow-flex*.67
 const a=mainAngle*DEG,b=(mainAngle+elbowAngle)*DEG,yaw=s.yaw*DEG
 const reach1=L1*Math.cos(a),reach2=(L2+s.extension)*Math.cos(b)
 const point=(r,y,side=0)=>({x:PIVOT.x+Math.cos(yaw)*r+Math.sin(yaw)*side,y,z:PIVOT.z-Math.sin(yaw)*r+Math.cos(yaw)*side})
 const elbow=point(reach1,PIVOT.y+L1*Math.sin(a))
 const jibRoot=point(reach1,elbow.y,JIB_OFFSET)
 const boomTip=point(reach1+reach2,elbow.y+(L2+s.extension)*Math.sin(b),JIB_OFFSET)
 const flyRadians=b+(s.flyAngle||0)*DEG
 const flyLength=s.flyMounted?FLY_LEN+s.flyExt:0
 const tip=point(reach1+reach2+flyLength*Math.cos(flyRadians),boomTip.y+flyLength*Math.sin(flyRadians),JIB_OFFSET)
 const hook={...tip,y:tip.y-toolOffset(s.tool)}
 return {elbow,jibRoot,boomTip,tip,hook,reach:Math.hypot(tip.x-PIVOT.x,tip.z-PIVOT.z),mainAngle,elbowAngle,flex}
}
export function surfaceAt(x,z,s=null,atY=Infinity){
 if(s?.mission?.floor&&x>=BUILDING.xMin&&x<=BUILDING.xMax&&z>=BUILDING.zMin&&z<=BUILDING.zMax){
  return clamp(Math.floor((atY+.13)/BUILDING.story),0,s.mission.floor)*BUILDING.story
 }
 if(s?.mission?.fromTruck&&x>=-.6&&x<=4.65&&Math.abs(z-CARGO_TRUCK_Z)<=1.16)return BED_Y
 if(x>=-.6&&x<=4.65&&Math.abs(z)<=1.16)return BED_Y
 if(x>=-4.6&&x<=-2.17&&Math.abs(z)<=1.15)return 3.10
 if(s?.mission?.trench&&inRect(x,z,TRENCH))return TRENCH.bottom
 if(s?.mission?.harbor){if(s.mission.harbor==='ship'&&inRect(x,z,HARBOR))return HARBOR.deck;if(z>HARBOR.edge)return HARBOR.water}
 return 0
}
// Swept capsule-style proxies for the 3D crane and truck. These are approximate game
// collision shapes, not real lifting/clearance calculations.
const CAB={name:'kabina',min:{x:-4.72,y:.98,z:-1.17},max:{x:-2.17,y:3.10,z:1.17}}
const BED={name:'sanduk',min:{x:-.63,y:1.00,z:-1.26},max:{x:4.77,y:1.30,z:1.26}}
const FRAME={name:'šasija',min:{x:-4.65,y:.10,z:-1.05},max:{x:4.8,y:1.05,z:1.05}}
const BASE={name:'postolje',min:{x:PIVOT.x-.72,y:1.10,z:-1.17},max:{x:PIVOT.x+.72,y:1.51,z:1.17}}
const GROUND={name:'tlo',min:{x:-100,y:-10,z:-100},max:{x:100,y:0,z:100}}
const MIRRORS=[-1,1].map(side=>({name:'retrovizor',min:{x:-4.24,y:2.15,z:side<0?-1.67:1.10},max:{x:-3.83,y:2.83,z:side<0?-1.10:1.67}}))
const lerpV=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
function sphereBoxDepth(q,r,box){
 const dx=Math.max(box.min.x-q.x,0,q.x-box.max.x)
 const dy=Math.max(box.min.y-q.y,0,q.y-box.max.y)
 const dz=Math.max(box.min.z-q.z,0,q.z-box.max.z)
 return Math.max(0,r-Math.hypot(dx,dy,dz))
}
function segmentBoxDepth(a,b,r,box){
 for(const k of ['x','y','z'])if(Math.min(a[k],b[k])-r>box.max[k]||Math.max(a[k],b[k])+r<box.min[k])return 0
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.095))
 let depth=0
 for(let i=0;i<=n;i++){depth=Math.max(depth,sphereBoxDepth(lerpV(a,b,i/n),r,box));if(depth>=r-.001)break}
 return depth
}
// Exact planar four-bar joints: the intersection gives a constant-length rocker
// and coupler, even when the jib is folded. A transverse pin bridges the offset jib.
export function elbowLinkage(angle){
 const a=angle*DEG,c=Math.cos(a),n=Math.sin(a)
 const q={x:L1+c*LINK_JIB.x-n*LINK_JIB.y,y:n*LINK_JIB.x+c*LINK_JIB.y,z:JIB_OFFSET}
 const dx=q.x-LINK_PIVOT.x,dy=q.y-LINK_PIVOT.y,d=Math.max(.000001,Math.hypot(dx,dy))
 const t=(LINK_ARM*LINK_ARM-LINK_COUPLER*LINK_COUPLER+d*d)/(2*d)
 const h=Math.sqrt(Math.max(0,LINK_ARM*LINK_ARM-t*t))
 return {pivot:LINK_PIVOT,point:{x:LINK_PIVOT.x+(t*dx+h*dy)/d,y:LINK_PIVOT.y+(t*dy-h*dx)/d,z:0},jib:q}
}
// The fly-jib has a compact four-bar joint; it uses the same planar linkage
// relation as the main elbow, scaled and re-indexed to its own angle range.
export const FLY_LINK_SCALE=.50
export const FLY_LIFT_BARREL=ELBOW_CYL_BARREL*FLY_LINK_SCALE
export function flyArticulation(angle){
 const j=elbowLinkage(angle-50),k=FLY_LINK_SCALE
 const transform=p=>({x:(p.x-L1)*k,y:p.y*k,z:0})
 const a=-50*DEG
 return {
  base:{x:(ELBOW_CYL_BASE.x-L1)*k,y:ELBOW_CYL_BASE.y*k,z:0},
  pivot:transform(j.pivot),rocker:transform(j.point),coupler:transform(j.jib),
  local:{x:(LINK_JIB.x*Math.cos(a)-LINK_JIB.y*Math.sin(a))*k,y:(LINK_JIB.x*Math.sin(a)+LINK_JIB.y*Math.cos(a))*k,z:0}
 }
}
// All extension cylinders are parallel to the fly boom: three on each flank,
// arranged in evenly spaced levels with pinned parent and child brackets.
export const FLY_STAGE_LEN=2.50, FLY_STAGE_STEP=.035, FLY_TELE_BARREL=2.30
// The outermost/largest moving section extends first; each later section
// travels with its parent until its own hydraulic stroke begins. Retraction
// runs in reverse order. The scalar total reach and controls are preserved.
export function sequentialStrokes(extension,max,count){
 const stageMax=max/count,total=clamp(extension,0,max)
 let travel=0
 return Array.from({length:count},(_,i)=>{
  const parentTravel=travel,stroke=clamp(total-i*stageMax,0,stageMax)
  travel+=stroke
  return {stroke,parentTravel,childTravel:travel}
 })
}
export function flyTelescopeLayout(extension){
 const strokes=sequentialStrokes(extension,FLY_MAX,FLY_COUNT)
 return Array.from({length:FLY_COUNT},(_,i)=>{
  const level=Math.floor(i/2),side=i%2===0?-1:1
  const {stroke,parentTravel,childTravel}=strokes[i]
  const parentEnd=i===0?FLY_LEN:FLY_LEN-(FLY_COUNT-i)*FLY_STAGE_STEP+parentTravel
  const childEnd=FLY_LEN-(FLY_COUNT-1-i)*FLY_STAGE_STEP+childTravel
  const childStart=childEnd-FLY_STAGE_LEN
  // Keep the barrel length constant, with a slightly longer exposed rod at
  // each subsequent stroke; the parent end bracket remains fixed to its stage.
  const parentStart=FLY_LEN-FLY_STAGE_LEN-(FLY_COUNT-1-i)*FLY_STAGE_STEP+parentTravel
  const y=.13+level*.115, z=side*.216
  return {i,side,level,stroke,childStart,childEnd,parentEnd,
   a:{x:parentStart+.04,y,z},b:{x:childEnd-.065,y,z}}
 })
}
export function telescopeLayout(extension){
 const strokes=sequentialStrokes(extension,MAX_EXT,TELE_COUNT)
 return Array.from({length:TELE_COUNT},(_,i)=>{
  const {stroke,parentTravel,childTravel}=strokes[i]
  const parent=TELE_START+parentTravel,child=TELE_START+childTravel
  const z=(i-1)*.115,y=.268+i*.035
  return {parent,child,stroke,a:{x:parent+.035,y,z},b:{x:child+TELE_LEN-.09,y,z},
   chain:{x0:parent+.045,x1:child+.045,turn:parent+.045+CHAIN_RUN+stroke/2,y:-.145+i*.175,z:CHAIN_SIDE}}
 })
}
// Continuous, constant-length U carrier: two straight runs and a moving semicircle.
export function chainSample(chain,distance){
 const r=CHAIN_RADIUS,l1=chain.turn-chain.x0,l2=Math.PI*r,l3=chain.turn-chain.x1
 const d=clamp(distance,0,l1+l2+l3)
 if(d<=l1)return {x:chain.x0+d,y:chain.y,z:chain.z,angle:0}
 if(d<=l1+l2){const a=(d-l1)/r;return {x:chain.turn+r*Math.sin(a),y:chain.y+r*(1-Math.cos(a)),z:chain.z,angle:a}}
 return {x:chain.turn-(d-l1-l2),y:chain.y+2*r,z:chain.z,angle:Math.PI}
}
export const chainLength=chain=>2*CHAIN_RUN+Math.PI*CHAIN_RADIUS
function yawPoint(s,x,y,z=0){
 const a=s.yaw*DEG
 return {x:PIVOT.x+x*Math.cos(a)+z*Math.sin(a),y:PIVOT.y+y,z:PIVOT.z-x*Math.sin(a)+z*Math.cos(a)}
}
function mainPoint(s,p,q){
 const a=p.mainAngle*DEG
 return yawPoint(s,q.x*Math.cos(a)-q.y*Math.sin(a),q.x*Math.sin(a)+q.y*Math.cos(a),q.z)
}
export function actuatorSegments(s,p=getPose(s)){
 const joint=elbowLinkage(p.elbowAngle),A=MAIN_CYL_BASE
 const a=yawPoint(s,A.x,A.y,A.z)
 const result=[
  [a,mainPoint(s,p,MAIN_CYL_HEAD),.138],
  [mainPoint(s,p,ELBOW_CYL_BASE),mainPoint(s,p,joint.point),.138],
  [mainPoint(s,p,joint.pivot),mainPoint(s,p,joint.point),.095],
  [mainPoint(s,p,{...joint.point,z:JIB_OFFSET}),mainPoint(s,p,joint.jib),.068],
 ]
 for(const t of telescopeLayout(s.extension)){
  result.push([jibPoint(s,p,t.a.x,t.a.y,t.a.z),jibPoint(s,p,t.b.x,t.b.y,t.b.z),.062])
  const c=t.chain,r=CHAIN_RADIUS
  result.push([jibPoint(s,p,c.x0,c.y+r,c.z),jibPoint(s,p,c.turn+r,c.y+r,c.z),.083])
 }
 return result
}
function jibPoint(s,p,u,v,side=0){
 const yaw=s.yaw*DEG,b=(p.mainAngle+p.elbowAngle)*DEG
 const localX=Math.cos(b)*u-Math.sin(b)*v
 return {x:p.jibRoot.x+Math.cos(yaw)*localX+Math.sin(yaw)*side,y:p.jibRoot.y+Math.sin(b)*u+Math.cos(b)*v,z:p.jibRoot.z-Math.sin(yaw)*localX+Math.cos(yaw)*side}
}
// Parking fork is attached to the fixed outer-boom nose at the retracted length.
export function parkingSocket(s,p=getPose(s)){
 if(s.mission?.recovery)return p.tip
 return jibPoint(s,p,PARK_LOCAL.u+s.extension,PARK_LOCAL.v,PARK_LOCAL.side)
}
export function parkingPin(s,p=getPose(s)){
 return s.mission?.recovery?p.tip:mainPoint(s,p,PARK_SUPPORT_LOCAL)
}
export const slewCentered=s=>Math.abs(degNorm(s.yaw-(s.mission?.recovery?RECOVERY_STOW.yaw:STOW.yaw)))<=1.5
export function parkingState(s,p=getPose(s)){
 if(s.mission?.recovery){
  const socket=p.tip,centered=slewCentered(s)
  const seated=centered&&s.extension<.035&&Math.abs(s.main-RECOVERY_STOW.main)<.75
  return {socket,centered,seated,distance:Math.abs(s.main-RECOVERY_STOW.main)+s.extension}
 }
 const socket=parkingSocket(s,p),pin=parkingPin(s,p),distance=Math.hypot(socket.x-pin.x,socket.y-pin.y,socket.z-pin.z)
 const centered=slewCentered(s)
 return {socket,pin,distance,centered,seated:centered&&distance<=.035&&s.extension<=.035&&Math.abs(s.main-STOW.main)<=.7&&Math.abs(s.elbow-STOW.elbow)<=1.5}
}
const shiftedBox=(box,z)=>({name:'drugi kamion',min:{...box.min,z:box.min.z+z},max:{...box.max,z:box.max.z+z}})
export function missionObstacles(m){
 const boxes=[]
 if(m.fromTruck)for(const b of [CAB,BED,FRAME,...MIRRORS])boxes.push(shiftedBox(b,CARGO_TRUCK_Z))
 if(m.harbor==='ship'){const b=HARBOR;boxes.push({name:'paluba broda',min:{x:b.xMin,y:b.water-.4,z:b.zMin},max:{x:b.xMax,y:b.deck,z:b.zMax}});boxes.push({name:'kabina broda',min:{x:1.85,y:b.deck,z:6.82},max:{x:3.24,y:1.95,z:7.96}})}
 if(m.wall){const w=EXTRA_WALL;boxes.push({name:'zid',min:{x:w.xMin,y:0,z:w.zMin},max:{x:w.xMax,y:w.height,z:w.zMax}})}
 if(m.site==='tight')for(const x of [-3.40,4.0])boxes.push({name:'parkirano vozilo',min:{x:x-1.50,y:0,z:-4.95},max:{x:x+1.50,y:1.10,z:-3.45}})
 if(m.floor){
  const b=BUILDING,h=m.floor*b.story
  for(let i=1;i<=m.floor;i++)boxes.push({name:'ploča zgrade',min:{x:b.xMin,y:i*b.story-b.slab,z:b.zMin},max:{x:b.xMax,y:i*b.story,z:b.zMax}})
  for(const x of [b.xMin+.23,b.xMax-.23])for(const z of [b.zMin+.23,b.zMax-.23])boxes.push({name:'stub zgrade',min:{x:x-.21,y:0,z:z-.21},max:{x:x+.21,y:h,z:z+.21}})
 }
 return boxes
}
const obstacleCache=new WeakMap()
function obstacles(m){if(!obstacleCache.has(m))obstacleCache.set(m,missionObstacles(m));return obstacleCache.get(m)}
export function truckContact(s,p=getPose(s)){
 const boxes=[CAB,BED,FRAME,BASE,GROUND,...MIRRORS,...obstacles(s.mission)]
 for(let i=0;i<4;i++){
  const v=s.supports[i],hv=Math.min(v/.52,1),side=i%2===0?1:-1
  if(hv>.05){
   const x=i<2?PIVOT.x+.07:3.75,z=side*(.54+.74+hv*1.62)
   boxes.push({name:'stabilizator',min:{x:x-.35,y:0,z:z-.32},max:{x:x+.35,y:1.26,z:z+.32}})
  }
 }
 const arms=s.mission.recovery?[
  [PIVOT,p.tip,.17],
  [p.tip,p.hook,.10],
  [yawPoint(s,RECOVERY_CYL_BASE.x,RECOVERY_CYL_BASE.y,0),mainPoint(s,p,RECOVERY_CYL_HEAD),.095],
 ]:[
  [PIVOT,p.elbow,.23],
  [p.jibRoot,p.boomTip,.205],
  ...(s.flyMounted?[[p.boomTip,p.tip,.14]]:[]),
  [p.tip,p.hook,s.tool==='grapple'?.19:s.tool==='auger'?.045:.10],
  ...actuatorSegments(s,p),
  [mainPoint(s,p,PARK_SUPPORT_ROOT),parkingPin(s,p),.067],
 ]
 // The saddle travels with the main boom. Truck/obstacle collisions include
 // the saddle, while seating itself is evaluated against its moving pin.
 let result={depth:0,name:''}
 for(const box of boxes)for(const [a,b,r] of arms){
  const depth=segmentBoxDepth(a,b,r,box)
  if(depth>result.depth)result={depth,name:box.name}
 }
 return result
}
function cargoBuildingContact(s,p){
 if(!s.attached||!(s.mission.floor||s.mission.wall||s.mission.site==='tight'))return false
 const y=p.hook.y-anchor(s.mission,s.tool),x=p.hook.x,z=p.hook.z
 const [w,d]=s.mission.size
 const rx=w/2*.85,rz=d/2*.85
 return obstacles(s.mission).some(b=>b.name!=='drugi kamion'&&
  x+rx>b.min.x+.04&&x-rx<b.max.x-.04&&z+rz>b.min.z+.04&&z-rz<b.max.z-.04&&
  y+s.mission.height>b.min.y+.035&&y<b.max.y-.075)
}
function canMove(s,previousContact){
 const next=truckContact(s)
 // Preserve a small numerical margin; if overlap exists, only improving movement is allowed.
 if(next.depth>.006&&next.depth>previousContact.depth+.00001)return {ok:false,name:next.name}
 return {ok:true,name:''}
}
// Smooth, fictional sector capacities; calculated by the load's position, not
// by the column heading alone (the folded outer boom may point backwards).
export function workZone(s,p=getPose(s)){
 const forward=clamp((PIVOT.x-p.hook.x)/Math.max(.01,p.reach),-1,1)
 const factor=1-.42*Math.max(0,forward)**3-.13*Math.max(0,-forward)**3
 return {factor,limit:5500*factor,label:forward>.707?'Ispred kabine':forward<-.707?'Iza kamiona':'Bočna zona'}
}
export function capacityUsage(s,p=getPose(s)){
 const mass=s.attached?s.mission.mass:70
 const moment=(mass*Math.max(1,p.reach)+(s.flyMounted?140*Math.max(1,p.reach)*.55:0))/workZone(s,p).limit*100
 return s.flyMounted&&s.attached?Math.max(moment,mass/(680-260*s.flyExt/FLY_MAX)*100):moment
}
export function newGame(mission=MISSIONS[1],options={}){
 const vector=a=>({x:a[0],y:a[1],z:a[2]})
 const items=(mission.drill?[]:mission.loads||[{start:mission.start,target:mission.target}]).map(l=>({pos:vector(l.start),target:vector(l.target),rotation:0,delivered:false}))
 return {mission,...(mission.recovery?RECOVERY_STOW:STOW),items,activeIndex:0,delivered:0,totalError:0,flyMounted:false,flyAngle:0,flyExt:0,drillDepth:0,drillSpin:0,drillActive:false,tool:mission.tool,fold:'folded',foldStage:0,
 supports:[0,0,0,0],pto:false,estop:false,slow:false,attached:false,
 cargo:{x:mission.start[0],y:mission.start[1],z:mission.start[2]},cargoRotation:0,
 target:{x:mission.target[0],y:mission.target[1],z:mission.target[2]},
 elapsed:0,started:false,lifts:0,errors:0,complete:false,score:0,
 pressure:0,active:false,notice:'Kran sklopljen. PTO isključen.',tone:'info',noticeTime:0,
 lockReason:'',lastLock:'',lastLockAt:-99,supportSelection:'all',swayX:0,swayZ:0,swayVX:0,swayVZ:0,lastVX:0,lastVZ:0,
 phase:0,protection:options.protection!==false,tilt:0,tiltDirX:0,tiltDirZ:1,tipped:false,overloadTime:0
 }
}
export function notify(s,message,tone='info'){s.notice=message;s.tone=tone;s.noticeTime=s.elapsed}
export function togglePTO(s){
 if(s.tipped)return notify(s,'Kran je prevrnut. Resetuj nalog.','warn')
 if(s.estop)return notify(s,'Prvo deaktiviraj STOP.','warn')
 s.pto=!s.pto
 if(s.pto){s.started=true;notify(s,'PTO aktiviran.','good')}
 else notify(s,'PTO isključen. Hidraulika zaustavljena.')
}
export function emergency(s){
 if(s.tipped)return
 s.estop=!s.estop
 if(s.estop){s.pto=false;notify(s,'STOP aktiviran — sve komande blokirane.','warn')}
 else notify(s,'STOP deaktiviran. Ponovo uključi PTO.')
}
export function setSupports(s,selection){s.supportSelection=selection}
export function setTool(s,tool){
 if(!['hook','grapple'].includes(tool)||s.attached||s.fold!=='folded'){notify(s,'Priključak menjaj samo dok je kran sklopljen.','warn');return}
 if(s.mission.id!=='practice'&&tool!==s.mission.tool){notify(s,'Za ovaj nalog potreban je '+(s.mission.tool==='grapple'?'rotator sa hvataljkom.':s.mission.tool==='auger'?'bušačka garnitura.':'priključak sa kukom.'),'warn');return}
 s.tool=tool;notify(s,'Montiran priključak: '+(tool==='hook'?'kuka.':'hvataljka sa rotatorom.'),'good')
}
function stopReason(s,msg){
 s.lockReason=msg
 if(s.lastLock!==msg||s.elapsed-s.lastLockAt>4){s.lastLock=msg;s.lastLockAt=s.elapsed;s.errors++;notify(s,msg,'warn')}
}
// No scripted movement: the transport latch permits only the second cylinder until
// a small player-driven retraction clears it. Afterwards all axes are available together.
export function foldGuide(s){
 return {label:s.fold==='folded'?'Kran sklopljen':s.fold==='unfolding'?'Rasklapanje':s.fold==='folding'?'Sklapanje':'Kran rasklopljen',keys:[],stage:''}
}
export function foldAction(s){
 if(s.tipped||s.estop||!s.pto||!allSupported(s))return notify(s,'PTO ili stabilizatori nisu aktivni.','warn')
 if(s.attached)return notify(s,'Teret je zakačen.','warn')
 if(s.flyMounted)return notify(s,'Prvo uvuci i demontiraj džib.','warn')
 if(s.fold==='ready'){s.fold='folding';s.foldStage=1;notify(s,'Ručno sklapanje.')}
 else if(s.fold==='folding'){s.fold='ready';s.foldStage=0;notify(s,'Sklapanje prekinuto.','info')}
}

export function toggleFlyJib(s){
 if(s.mission.recovery)return notify(s,'Pauk ima samo teleskopsku polugu.','warn')
 if(s.tipped||s.estop||!s.pto||!allSupported(s)||s.fold!=='ready'||s.attached||s.tool==='auger')return notify(s,'Džib: rasklopi kran, postavi stabilizatore, aktiviraj PTO i oslobodi priključak.','warn')
 if(s.flyMounted){
  if(s.flyExt>.03)return notify(s,'Uvuci teleskope džiba pre demontaže.','warn')
  s.flyMounted=false;s.flyAngle=0;s.flyExt=0;return notify(s,'Džib demontiran.','good')
 }
 s.flyMounted=true;s.flyAngle=0;s.flyExt=0
 if(truckContact(s).depth>.006){s.flyMounted=false;return notify(s,'Nema prostora za džib — podigni i usmeri kran u slobodnu zonu.','warn')}
 notify(s,'Hidraulični džib montiran.','good')
}
const axisEnabled=(s,prop)=>(prop!=='rotation'||['grapple','recovery'].includes(s.tool))&&(!prop.startsWith('fly')||s.flyMounted)&&(!s.mission.recovery||prop!=='elbow'&&!prop.startsWith('fly'))
const axisLimits=(s,prop)=>s.mission.recovery&&RECOVERY_LIMITS[prop]?RECOVERY_LIMITS[prop]:LIMITS[prop]
const motionPose=s=>({yaw:s.yaw,main:s.main,elbow:s.elbow,extension:s.extension,rotation:s.rotation,flyAngle:s.flyAngle,flyExt:s.flyExt})
function applyAxis(s,prop,channel,speed,inputs,dt,factor){
 const value=inputs[channel]||0
 if(!value||!axisEnabled(s,prop))return false
 s[prop]+=value*speed*dt*factor
 if(prop==='yaw')s[prop]=clamp(s[prop],...SLEW_LIMITS)
 else if(prop==='rotation')s[prop]=degNorm(s[prop])
 else s[prop]=clamp(s[prop],...axisLimits(s,prop))
 return true
}
function manualSetup(s,inputs,dt){
 if(!axes.some(([,channel])=>inputs[channel]))return
 const factor=s.slow?.25:1
 if(s.mission.recovery){
  // Retracted boom is parked lengthwise above the platform. First-cylinder
  // input manually raises it; the knuckle release does not exist on a pauk.
  const old=motionPose(s),before=truckContact(s)
  if(s.fold==='folded'){
   if(!(inputs.main>0))return
   applyAxis(s,'main','main',19,inputs,dt,factor);s.fold='unfolding'
  }else for(const [prop,channel,speed] of axes)applyAxis(s,prop,channel,speed,inputs,dt,factor)
  const allowed=canMove(s,before)
  if(!allowed.ok){Object.assign(s,old);stopReason(s,'Blokada sudara: '+allowed.name+'.');return}
  s.active=true
  if(s.fold==='unfolding'&&s.main>=12){s.fold='ready';notify(s,'Teleskopska poluga podignuta.','good')}
  else if(s.fold==='folding'&&parkingState(s).seated){s.fold='folded';notify(s,'Pauk u transportnom položaju.','good')}
  return
 }
 if(s.fold==='folded'||(s.fold==='unfolding'&&s.foldStage===0)){
   if(!(inputs.elbow<0)){
    if(inputs.main>0||inputs.slew||inputs.extension||inputs.elbow>0)stopReason(s,'Transportna blokada 2. cilindra.')
    return
   }
   const old=motionPose(s),before=truckContact(s)
   s.elbow=Math.max(RETRACT_ELBOW,s.elbow+inputs.elbow*26*dt*factor)
   const allowed=canMove(s,before)
   if(!allowed.ok){Object.assign(s,old);stopReason(s,'Blokada sudara: '+allowed.name+'.');return}
   s.active=true;s.fold='unfolding'
   if(s.elbow<=RELEASE_ELBOW&&parkingState(s).distance>.15){s.foldStage=1;notify(s,'Transportna blokada otpuštena.','good')}
   return
 }
 // Evaluate the simultaneous candidate first so a combined safe maneuver is not
 // unfairly prevented by an individual-axis test. Fall back to individually clear axes.
 const old=motionPose(s),before=truckContact(s)
 for(const [prop,channel,speed] of axes)applyAxis(s,prop,channel,speed,inputs,dt,factor)
 const combined=canMove(s,before)
 if(combined.ok)s.active=true
 else{
  Object.assign(s,old)
  for(const [prop,channel,speed] of axes){
   const prev=motionPose(s),prevContact=truckContact(s)
   if(!applyAxis(s,prop,channel,speed,inputs,dt,factor))continue
   const allowed=canMove(s,prevContact)
   if(!allowed.ok){Object.assign(s,prev);stopReason(s,'Blokada sudara: '+allowed.name+'.')}
   else s.active=true
  }
 }
 // Status follows the actual geometry; no axis is ever automatically repositioned.
 if(s.fold==='unfolding'&&s.main>-40&&getPose(s).reach>1.75&&truckContact(s).depth<=.008){
   s.fold='ready';s.foldStage=0;notify(s,'Kran rasklopljen.','good')
 }else if(s.fold==='folding'&&inputs.main<0&&parkingState(s).seated&&truckContact(s).depth<=.008){
   s.fold='folded';s.foldStage=0;notify(s,'Kran oslonjen na transportni klin.','good')
 }
}
export function hookAction(s){
 if(s.complete||s.tipped)return
 if(s.mission.drill)return notify(s,'Za bušenje koristi komandu rotacije bušača.','info')
 if(s.mission.jib&&!s.flyMounted)return notify(s,'Za ovaj nalog montiraj džib.','warn')
 if(s.estop||!s.pto||!allSupported(s)||s.fold!=='ready')return notify(s,'PTO, stabilizatori i rasklopljen kran su obavezni.','warn')
 const p=getPose(s),a=anchor(s.mission,s.tool)
 if(!s.attached){
   if(distXZ(p.hook,s.cargo)>.68||Math.abs(p.hook.y-(s.cargo.y+a))>.45){s.errors++;return notify(s,'Približi priključak mestu kačenja tereta.','warn')}
   if(s.protection&&capacityUsage({...s,attached:true})>100){s.errors++;return notify(s,'Ograničenje nosivosti radne zone.','warn')}
   if(s.mission.recovery)s.rotation=degNorm(s.cargoRotation-s.yaw)
   s.attached=true;s.lifts++;s.swayX=s.swayZ=s.swayVX=s.swayVZ=s.lastVX=s.lastVZ=0
   notify(s,s.tool==='grapple'?'Drva prihvaćena hvataljkom.':s.mission.recovery?'H-priveznica prihvatila četiri točka.':'Teret zakačen. Podigni ga od podloge.','good')
 }else{
   const floor=surfaceAt(s.cargo.x,s.cargo.z,s,s.cargo.y)
   if(s.cargo.y>floor+.26)return notify(s,'Spusti teret na podlogu pomoću cilindara.','warn')
   if(s.tool==='hook'&&Math.hypot(s.swayVX,s.swayVZ)>.65)return notify(s,'Sačekaj da se njihanje tereta smiri.','warn')
   if(s.mission.recovery&&Math.abs(Math.sin(s.cargoRotation*DEG))>.25&&distXZ(s.cargo,s.target)<1.2)return notify(s,'Poravnaj automobil sa platformom rotatorom.','warn')
   s.cargo.y=floor;s.attached=false
   if(s.items[s.activeIndex])Object.assign(s.items[s.activeIndex],{pos:{...s.cargo},rotation:s.cargoRotation})
   const error=distXZ(s.cargo,s.target)
   if(error<=s.mission.tolerance&&Math.abs(floor-s.target.y)<.1){
    if(s.mission.id==='practice'){notify(s,'Odlično pozicioniranje! Nastavi vežbu.','good');return}
    s.items[s.activeIndex].delivered=true;s.delivered++;s.totalError+=error
    if(s.delivered<s.items.length){
     s.activeIndex=s.items.findIndex(i=>!i.delivered)
     const next=s.items[s.activeIndex];s.cargo={...next.pos};s.target={...next.target};s.cargoRotation=next.rotation
     notify(s,'Teret '+s.delivered+'/'+s.items.length+' odložen. Sledeći teret je označen.','good')
    }else finish(s,s.totalError/s.delivered)
   }else notify(s,'Teret van cilja. Ponovo ga prihvati.')
 }
}
const axes=[['yaw','slew',29],['main','main',19],['elbow','elbow',26],['extension','extension',.82],['rotation','rotator',70],['flyAngle','flyAngle',21],['flyExt','flyExt',1.25]]
function finish(s,error){
 s.complete=true;s.score=Math.round(clamp(100-error*22-s.errors*4-Math.max(0,s.elapsed-s.mission.time)*.17,0,100));notify(s,'Radni nalog uspešno završen!','good')
}
function updateDrill(s,inputs,dt,p){
 s.drillActive=false
 if(!s.mission.drill||s.complete||!inputs.drill||!allSupported(s)||s.fold!=='ready')return
 s.active=true;s.drillActive=true;s.drillSpin=(s.drillSpin+dt*10)%(Math.PI*2)
 // The virtual feed cylinder bores vertically; player must first position the tool.
 if(distXZ(p.hook,s.target)<=s.mission.tolerance&&p.hook.y<=.22&&p.hook.y>=.0){
  s.drillDepth=clamp(s.drillDepth+dt*(s.slow?.09:.23),0,DRILL_DEPTH)
  if(s.drillDepth>=DRILL_DEPTH){s.drillActive=false;finish(s,distXZ(p.hook,s.target))}
 }else if(s.drillDepth>0)stopReason(s,'Zadrži bušač iznad započete rupe.')
}
function updateStability(s,dt){
 const usage=capacityUsage(s)
 const p=getPose(s)
 const rise=usage>112&&!s.protection&&s.attached
 if(rise){
   s.overloadTime+=dt
   const d=Math.max(.01,Math.hypot(p.hook.x-PIVOT.x,p.hook.z))
   s.tiltDirX=(p.hook.x-PIVOT.x)/d;s.tiltDirZ=p.hook.z/d
   s.tilt+=dt*(9+(usage-112)*.5)
   if(s.overloadTime>.22&&s.tilt<7&&s.lastLock!=='Stabilnost ugrožena — smanji radijus!')stopReason(s,'Stabilnost ugrožena — smanji radijus!')
   if(s.tilt>=30){s.tipped=true;s.pto=false;s.estop=true;s.errors++;notify(s,'PREVRTANJE! Radni nalog neuspešan. Resetuj nalog.','warn')}
 }else{
   s.overloadTime=0;s.tilt=Math.max(0,s.tilt-dt*13)
 }
}
export function step(s,inputs,dt){
 dt=clamp(dt,0,.05);s.phase+=dt;s.lockReason='';s.active=false;s.drillActive=false
 if(s.started&&!s.complete&&!s.tipped)s.elapsed+=dt
 if(s.tipped){s.tilt=Math.min(68,s.tilt+dt*30);s.pressure+=(0-s.pressure)*Math.min(1,dt*5);return}
 if(s.estop||!s.pto){s.pressure+=(0-s.pressure)*Math.min(1,dt*5);return}
 if(inputs.support){
  s.active=true
  if(inputs.support<0&&s.fold!=='folded')stopReason(s,'Sklopi kran pre uvlačenja stabilizatora.')
  else{
   s.supports=s.supports.map((v,i)=>s.supportSelection==='all'||+s.supportSelection===i?clamp(v+inputs.support*dt*.48,0,1):v)
   if(allSupported(s)&&inputs.support>0&&s.fold==='folded'&&s.notice!=='Stabilizatori postavljeni.')notify(s,'Stabilizatori postavljeni.','good')
  }
 }
 if(s.fold!=='ready'){
   if(allSupported(s))manualSetup(s,inputs,dt)
   else if(axes.some(([,channel])=>inputs[channel]))stopReason(s,'Blokada: prvo postavi stabilizatore.')
   s.pressure+=((s.active?96:26)-s.pressure)*Math.min(1,dt*5);return
 }
 const moving=axes.some(([prop,channel])=>inputs[channel]&&axisEnabled(s,prop))
 if(moving&&(!allSupported(s)||s.fold!=='ready'))stopReason(s,'Blokada: prvo postavi stabilizatore i rasklopi kran.')
 const previous=getPose(s)
 if(moving&&allSupported(s)&&s.fold==='ready'&&!(s.mission.drill&&inputs.drill)){
  s.active=true
  for(const [prop,channel,speed] of axes){
   const val=inputs[channel]||0;if(!val)continue
   if(!axisEnabled(s,prop))continue
   const old=s[prop],oldUsage=capacityUsage(s),oldPose=getPose(s),oldContact=truckContact(s,oldPose)
   const factor=(s.slow?.25:1)*(s.attached?Math.max(.63,1-capacityUsage(s)/330):1)
   s[prop]=old+val*speed*dt*factor
   if(prop==='yaw')s[prop]=clamp(s[prop],...SLEW_LIMITS)
   else if(prop==='rotation')s[prop]=degNorm(s[prop])
   else s[prop]=clamp(s[prop],...axisLimits(s,prop))
   if(prop==='rotation')continue
   const pose=getPose(s),usage=capacityUsage(s,pose)
   const height=pose.hook.y-(s.attached?anchor(s.mission,s.tool):.04)
   const prevHeight=oldPose.hook.y-(s.attached?anchor(s.mission,s.tool):.04)
   const floor=surfaceAt(pose.hook.x,pose.hook.z,s,Math.max(height,prevHeight))
   const prevFloor=surfaceAt(oldPose.hook.x,oldPose.hook.z,s,prevHeight)
   // Stop risk-increasing motion when the *optional game* moment limiter is engaged.
   const allowed=canMove(s,oldContact)
   if(!allowed.ok){s[prop]=old;stopReason(s,'Blokada sudara: '+allowed.name+'.')}
   else if(s.protection&&usage>100&&usage>oldUsage+.005){s[prop]=old;stopReason(s,'Ograničenje nosivosti: '+workZone(s,pose).label+'.')}
   else if(cargoBuildingContact(s,pose)&&!cargoBuildingContact(s,oldPose)){s[prop]=old;stopReason(s,'Teret dodiruje konstrukciju zgrade.')}
   else if(height<floor-.065&&(height<prevHeight-.001||floor>prevFloor)){s[prop]=old;if(floor>prevFloor)stopReason(s,'Prepreka ispod priključka/tereta — podigni granu.')}
   else if(pose.tip.y<.38){s[prop]=old;stopReason(s,'Granica visine grane.')}
  }
 }
 const p=getPose(s)
 updateDrill(s,inputs,dt,p)
 if(s.attached){
   const vx=(p.hook.x-previous.hook.x)/Math.max(dt,.001),vz=(p.hook.z-previous.hook.z)/Math.max(dt,.001)
   if(s.tool==='hook'){
    // Damped pendulum response under changes in movement. Bounded for playable physics.
    const ax=clamp((vx-s.lastVX)/Math.max(dt,.001),-12,12),az=clamp((vz-s.lastVZ)/Math.max(dt,.001),-12,12)
    s.swayVX+=(-s.swayX*8-s.swayVX*2.0-ax*.38)*dt;s.swayVZ+=(-s.swayZ*8-s.swayVZ*2.0-az*.38)*dt
    s.swayX=clamp(s.swayX+s.swayVX*dt,-.46,.46);s.swayZ=clamp(s.swayZ+s.swayVZ*dt,-.46,.46)
   }else{s.swayX=s.swayZ=s.swayVX=s.swayVZ=0;s.cargoRotation=s.rotation+s.yaw}
   s.lastVX=vx;s.lastVZ=vz
   const x=p.hook.x+s.swayX,z=p.hook.z+s.swayZ
   const bottom=p.hook.y-anchor(s.mission,s.tool)+.12*(s.swayX*s.swayX+s.swayZ*s.swayZ)
   s.cargo={x,y:Math.max(surfaceAt(x,z,s,Math.max(bottom,s.cargo.y)),bottom),z}
   if(s.items[s.activeIndex])Object.assign(s.items[s.activeIndex],{pos:{...s.cargo},rotation:s.cargoRotation})
 }
 updateStability(s,dt)
 const targetPressure=s.active?Math.min(245,55+capacityUsage(s)*1.55):26
 s.pressure+=(targetPressure-s.pressure)*Math.min(1,dt*5)
}
export function snapshot(s){
 const pose=getPose(s)
 return {...s,items:s.items.map(i=>({...i,pos:{...i.pos},target:{...i.target}})),supports:[...s.supports],cargo:{...s.cargo},target:{...s.target},pose,parking:parkingState(s,pose),zone:workZone(s,pose),usage:capacityUsage(s,pose),
 hookDistance:distXZ(pose.hook,s.cargo),hookHeightError:Math.abs(pose.hook.y-s.cargo.y-anchor(s.mission,s.tool)),targetDistance:s.mission.drill?distXZ(pose.hook,s.target):distXZ(s.cargo,s.target)}
}
export const formatTime=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`
