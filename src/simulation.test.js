import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,step,togglePTO,getPose,hookAction,allSupported,emergency,capacityUsage,MISSIONS,anchor,foldAction,STOW,WORK,setTool,truckContact,PIVOT,parkingState,parkingPin,parkingSocket,slewCentered,workZone,SLEW_LIMITS,elbowLinkage,LINK_ARM,LINK_COUPLER,ELBOW_CYL_BASE,MAIN_CYL_BARREL,ELBOW_CYL_BARREL,actuatorSegments,telescopeLayout,sequentialStrokes,legBoxReady,TELE_COUNT,MAX_EXT,TELE_CYL_BARREL,chainLength,chainSample,CHAIN_RADIUS,toggleFlyJib,FLY_LEN,FLY_MAX,toolOffset,DEG,L1,L2,JIB_OFFSET,LIMITS,degNorm,surfaceAt,DRILL_DEPTH,SLING_DROP,HOOK_BOTTOM,FLY_COUNT,FLY_STAGE_LEN,FLY_TELE_BARREL,FLY_LINK_SCALE,FLY_LIFT_BARREL,flyTelescopeLayout,flyArticulation} from './simulation.js'
import {DEFAULT_KEYS,remapKey,normalizeKeys,getKeyActions,KEY_LAYOUT_VERSION,loadSettingsKeys,BINDINGS} from './controls.js'
const hold=(s,inputs,secs)=>{for(let i=0;i<Math.round(secs/.02);i++)step(s,inputs,.02)}
function move(s,prop,channel,target){
 const tol=prop==='extension'?.02:.33
 for(let i=0;i<1500;i++){
  if(Math.abs(s[prop]-target)<tol)return
  step(s,{[channel]:Math.sign(target-s[prop])},.02)
 }
 assert.fail('Cannot move '+prop+' to '+target+'; '+s[prop]+' '+s.notice)
}
const until=(s,input,condition)=>{for(let i=0;i<1500&&!condition();i++)step(s,input,.02);assert.ok(condition(),'Setup stage did not finish: '+s.notice)}
const manualOpen=s=>{
 until(s,{elbow:-1},()=>s.foldStage===1)
 // No ordered steps once the transport latch is released. Raise and slew together.
 hold(s,{main:1,slew:-1},3.5)
 until(s,{main:1,elbow:1},()=>s.fold==='ready')
}
const setup=(m=MISSIONS[1],options={})=>{
 const s=newGame(m,options);togglePTO(s);hold(s,{support:1},2.2);manualOpen(s)
 // Move through a clear, elevated posture, then lower to the working test pose.
 move(s,'elbow','elbow',WORK.elbow);move(s,'yaw','slew',WORK.yaw);move(s,'main','main',WORK.main)
 return s
}
test('transport latch requires only a little player-driven second cylinder retraction',()=>{
 const s=newGame();assert.equal(s.fold,'folded');assert.equal(s.yaw,90);assert.equal(s.elbow,STOW.elbow)
 const p=getPose(s);assert.ok(p.elbow.y<3&&p.tip.y>p.elbow.y+1);assert.ok(p.tip.x<p.elbow.x)
 assert.equal(truckContact(s).depth,0)
 hold(s,{main:1},.5);assert.equal(s.main,STOW.main)
 togglePTO(s);hold(s,{support:1},2.2);assert.ok(allSupported(s));hold(s,{main:1,slew:1},.5);assert.equal(s.main,STOW.main);assert.equal(s.yaw,STOW.yaw)
 hold(s,{elbow:-1},.2);const first=s.elbow;assert.ok(first<STOW.elbow);hold(s,{},2);assert.equal(s.elbow,first)
 hold(s,{main:1,slew:1},.5);assert.equal(s.main,STOW.main)
 until(s,{elbow:-1},()=>s.foldStage===1);assert.ok(s.elbow>-173)
 const prev={main:s.main,yaw:s.yaw,elbow:s.elbow}
 hold(s,{main:1,slew:-1,elbow:1},.22)
 assert.ok(s.main>prev.main);assert.ok(s.yaw<prev.yaw);assert.ok(s.elbow>prev.elbow)
})
test('unsafe combined unfolding stops at a truck collision instead of penetrating',()=>{
 const s=newGame();togglePTO(s);hold(s,{support:1},2.2);until(s,{elbow:-1},()=>s.foldStage===1)
 hold(s,{main:1,slew:-1,elbow:1},3.6);assert.ok(truckContact(s).depth<=.0061);assert.ok(s.errors>0)
})
test('both cylinders and slew can move simultaneously',()=>{
 const s=setup(),prev={yaw:s.yaw,main:s.main,elbow:s.elbow}
 hold(s,{main:1,elbow:1,slew:-1},.4);assert.ok(s.main>prev.main);assert.ok(s.elbow>prev.elbow);assert.ok(s.yaw<prev.yaw)
})
test('fixed tool: hook height changes with cylinders, no winch state',()=>{
 const s=setup();assert.equal(s.rope,undefined);let p=getPose(s);hold(s,{main:1},.4);assert.ok(getPose(s).hook.y>p.hook.y)
})
test('first job completes using normal controls with fixed hook',()=>{
 const s=setup();hookAction(s);assert.ok(s.attached);hold(s,{},.2)
 move(s,'main','main',35);move(s,'yaw','slew',-88.8);move(s,'extension','extension',.90);move(s,'elbow','elbow',-15);move(s,'main','main',-12.8);hold(s,{},2)
 hookAction(s);assert.ok(s.complete,s.notice);assert.ok(s.score>85)
})
test('stabilizers cannot retract while crane is open; manual folding can still return to park',()=>{
 const s=setup();hold(s,{support:-1},.5);assert.ok(allSupported(s));foldAction(s);const start=s.main;hold(s,{},6.2);assert.equal(s.main,start);assert.equal(s.fold,'folding')
 move(s,'main','main',24);move(s,'elbow','elbow',-164);move(s,'yaw','slew',90);move(s,'main','main',-57);move(s,'elbow','elbow',STOW.elbow);assert.equal(s.fold,'folding');until(s,{main:-1},()=>s.fold==='folded')
 assert.equal(s.fold,'folded');hold(s,{support:-1},.8);assert.ok(!allSupported(s))
})
test('grapple rotator is active only for its tool',()=>{
 const s=setup(MISSIONS.find(m=>m.id==='logs'));assert.equal(s.tool,'grapple');hold(s,{rotator:1},.5);assert.ok(s.rotation>0)
 const other=setup();hold(other,{rotator:1},.5);assert.equal(other.rotation,0)
})
test('tool choice is allowed in free practice only while folded',()=>{
 const s=newGame(MISSIONS[0]);setTool(s,'grapple');assert.equal(s.tool,'grapple')
 const m=newGame(MISSIONS[1]);setTool(m,'grapple');assert.equal(m.tool,'hook')
})
test('excess load can tip the truck only with optional game limiter off',()=>{
 const s=setup(MISSIONS.find(m=>m.id==='barrier'),{protection:false})
 s.attached=true;s.main=20;s.elbow=-12;s.extension=3.15
 assert.ok(capacityUsage(s)>112)
 hold(s,{},6);assert.equal(s.tipped,true);assert.equal(s.pto,false)
})
test('load limit and elastic deflection',()=>{
 const s=setup(MISSIONS.find(m=>m.id==='barrier'));s.attached=true;s.yaw=-90;s.main=10;s.elbow=-20;s.extension=.2
 const p=getPose(s);assert.ok(p.flex>0);hold(s,{extension:1},8);assert.ok(capacityUsage(s)<=101)
})
test('emergency stop freezes motion and requires PTO again',()=>{
 const s=setup();emergency(s);const old=s.main;hold(s,{main:1},.5);assert.equal(s.main,old);emergency(s);assert.equal(s.pto,false)
})
test('keyboard reassignment swaps conflicting letters and remains unique',()=>{
 const keys=remapKey(DEFAULT_KEYS,'mainUp','Q');assert.equal(keys.mainUp,'Q');assert.equal(keys.slewLeft,'W')
 assert.equal(new Set(Object.values(keys)).size,Object.keys(keys).length)
 assert.deepEqual(normalizeKeys(keys),keys);assert.deepEqual(getKeyActions(keys).q,{channel:'main',value:1})
})
test('all thirty-seven work orders and practice use finite geometry',()=>{
 assert.equal(MISSIONS.length,38);for(const m of MISSIONS){const s=newGame(m);assert.ok(Number.isFinite(getPose(s).hook.y));assert.ok(m.size[0]>0);assert.equal(truckContact(s).depth,0);assert.ok(parkingState(s).seated)}
})

test('parking requires centre, retracted extension and physical fork at the pin',()=>{
 const s=newGame()
 assert.ok(parkingState(s).seated);assert.ok(slewCentered(s))
 for(const change of [{yaw:85},{main:-57},{elbow:-162},{extension:.23}]){
  assert.ok(!parkingState({...s,...change}).seated)
 }
 // Confirm the actual slot is clear, then confirm the main-cylinder seating input.
 togglePTO(s);hold(s,{support:1},2.2);manualOpen(s);foldAction(s)
 move(s,'main','main',24);move(s,'elbow','elbow',-164);move(s,'yaw','slew',90)
 move(s,'main','main',-57);move(s,'elbow','elbow',STOW.elbow)
 assert.equal(s.fold,'folding');assert.ok(!parkingState(s).seated)
 until(s,{main:-1},()=>s.fold==='folded')
 assert.ok(parkingState(s).seated);assert.ok(parkingState(s).distance<.035)
 until(s,{elbow:-1},()=>s.foldStage===1)
 assert.ok(!parkingState(s).seated)
})
test('front zone has less capacity than sides; protection prevents increasing unsafe moment',()=>{
 const s=setup(MISSIONS.find(m=>m.id==='barrier'))
 const pose={reach:5,hook:{x:PIVOT.x,y:5,z:5}}
 const front={...pose,hook:{x:PIVOT.x-5,y:5,z:0}}
 const rear={...pose,hook:{x:PIVOT.x+5,y:5,z:0}}
 assert.ok(workZone(s,front).limit<workZone(s,rear).limit)
 assert.ok(workZone(s,rear).limit<workZone(s,pose).limit)
 s.attached=true;s.yaw=-90;s.main=25;s.elbow=-25;s.extension=0
 assert.ok(capacityUsage(s)<100)
 hold(s,{slew:-1},6);assert.ok(capacityUsage(s)<100.1)
 assert.ok(s.yaw>SLEW_LIMITS[0]);assert.match(s.notice,/Ograničenje nosivosti/)
})
test('rack slew has finite travel without angle wrap',()=>{
 const s=setup();s.main=65;s.elbow=20;s.yaw=199
 hold(s,{slew:1},1)
 assert.equal(s.yaw,SLEW_LIMITS[1])
})

test('elbow rocker and coupler hold their physical link lengths throughout the game angle range',()=>{
 let previous=0
 for(let angle=-176;angle<=26;angle++){
  const j=elbowLinkage(angle)
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  assert.ok(Math.abs(dist(j.pivot,j.point)-LINK_ARM)<1e-8)
  assert.ok(Math.abs(dist(j.jib,j.point)-LINK_COUPLER)<1e-8)
  const length=dist(ELBOW_CYL_BASE,j.point)
  assert.ok(length>ELBOW_CYL_BARREL+.02)
  assert.ok(length>=previous-.001);previous=length
 }
})
test('three separate telescope pistons have fixed barrel lengths and matching stage travel',()=>{
 const initial=telescopeLayout(0)
 for(const e of [0,.19,1.05,2.10,MAX_EXT]){
  const stages=telescopeLayout(e)
  assert.equal(stages.length,TELE_COUNT)
  for(let i=0;i<stages.length;i++){
   const t=stages[i],l=t.b.x-t.a.x,initialLength=initial[i].b.x-initial[i].a.x
   const stageMax=MAX_EXT/TELE_COUNT,stroke=Math.max(0,Math.min(stageMax,e-i*stageMax))
   assert.ok(Math.abs(t.child-t.parent-stroke)<1e-9)
   assert.ok(Math.abs(l-initialLength-stroke)<1e-9)
   assert.ok(l>TELE_CYL_BARREL)
   assert.ok(Math.abs(t.child-initial[i].child-Math.min(e,MAX_EXT/TELE_COUNT*(i+1)))<1e-9)
  }
 }
})
test('each articulated hose chain preserves length, endpoints and rolling bend',()=>{
 const length=chainLength(telescopeLayout(0)[0].chain)
 for(const e of [0,.12,1.7,MAX_EXT]){
  for(const t of telescopeLayout(e)){
   const c=t.chain
   assert.ok(c.turn>=c.x1)
   assert.ok(Math.abs(chainLength(c)-length)<1e-10)
   const start=chainSample(c,0),end=chainSample(c,length)
   assert.ok(Math.abs(start.x-c.x0)<1e-8)
   assert.ok(Math.abs(end.x-c.x1)<1e-8)
   assert.ok(Math.abs(end.y-c.y-2*CHAIN_RADIUS)<1e-8)
   assert.equal(start.angle,0);assert.ok(Math.abs(end.angle-Math.PI)<1e-10)
  }
 }
})
test('all five cylinders remain finite and articulated during full movement and folding',()=>{
 const s=setup()
 for(const a of [-62,-30,0,30,78])for(const b of [-173,-154,-90,0,25]){
  for(const ext of [0,MAX_EXT]){
   const g=actuatorSegments({...s,main:a,elbow:b,extension:ext})
   assert.equal(g.length,10)
   for(const [a,b] of g)assert.ok([a.x,a.y,a.z,b.x,b.y,b.z].every(Number.isFinite))
   assert.ok(Math.hypot(g[0][0].x-g[0][1].x,g[0][0].y-g[0][1].y,g[0][0].z-g[0][1].z)>MAIN_CYL_BARREL)
  }
 }
})

// Inverse geometric search of collision-free final poses; not a real crane calculator.
function solve(s,point,attached=false,reference=null){
 const x=point.x-PIVOT.x,z=point.z-PIVOT.z,rad=Math.hypot(x,z)
 const r=Math.sqrt(rad*rad-JIB_OFFSET*JIB_OFFSET),yaw=degNorm((Math.atan2(JIB_OFFSET,r)-Math.atan2(z,x))/DEG)
 const y=point.y-PIVOT.y+toolOffset(s.tool)
 const candidates=[]
 for(let main=-60;main<=78;main+=3){
  let rx=r-L1*Math.cos(main*DEG),ry=y-L1*Math.sin(main*DEG)
  if(!s.flyMounted){
   const ext=Math.hypot(rx,ry)-L2,elbow=Math.atan2(ry,rx)/DEG-main
   candidates.push({yaw,main,elbow,extension:ext,flyAngle:0,flyExt:0})
  }else for(let elbow=-171;elbow<=25;elbow+=5)for(let ext=0;ext<=MAX_EXT+.001;ext+=.45){
   const b=(main+elbow)*DEG,fx=rx-(L2+ext)*Math.cos(b),fy=ry-(L2+ext)*Math.sin(b)
   const flyExt=Math.hypot(fx,fy)-FLY_LEN,flyAngle=degNorm(Math.atan2(fy,fx)/DEG-main-elbow)
   if(flyExt<-.001||flyExt>FLY_MAX||flyAngle<LIMITS.flyAngle[0]||flyAngle>LIMITS.flyAngle[1])continue
   candidates.push({yaw,main,elbow,extension:ext,flyAngle,flyExt})
  }
 }
 const ref=reference||{main:50,elbow:-40,extension:0,flyAngle:-30,flyExt:0}
 const cost=q=>Math.abs(q.main-ref.main)/35+Math.abs(q.elbow-ref.elbow)/35+Math.abs(q.extension-ref.extension)*.5+Math.abs(q.flyAngle-ref.flyAngle)/35+Math.abs(q.flyExt-ref.flyExt)*.4
 candidates.sort((a,b)=>cost(a)-cost(b))
 for(const c of candidates){
  let q={...s,...c,attached}
  if(attached){for(let n=0;n<3;n++){const f=getPose(q).flex;q.main=c.main+f*.33;q.elbow=c.elbow+f*.67}}
  if(q.main<LIMITS.main[0]||q.main>LIMITS.main[1]||q.elbow<LIMITS.elbow[0]||q.elbow>LIMITS.elbow[1]||q.extension<0||q.extension>MAX_EXT||q.flyExt<0||q.flyExt>FLY_MAX)continue
  const p=getPose(q);if(Math.hypot(p.hook.x-point.x,p.hook.y-point.y,p.hook.z-point.z)>.035)continue
  if(truckContact(q).depth>.005||capacityUsage(q)>99)continue
  // cargo geometry may not descend through slabs; check bottom is at or above floor.
  if(s.mission.floor&&attached){
   const bottom=p.hook.y-anchor(s.mission,s.tool)
   if(bottom<point.y-anchor(s.mission,s.tool)-.01)continue
  }
  return Object.fromEntries(['yaw','main','elbow','extension','flyAngle','flyExt'].map(k=>[k,q[k]]))
 }
 return null
}

test('fly-jib mounts only in safe working position, moves independently, and blocks folding',()=>{
 const s=setup();toggleFlyJib(newGame());assert.equal(newGame().flyMounted,false)
 s.main=65;s.elbow=0;s.yaw=0
 toggleFlyJib(s);assert.ok(s.flyMounted,s.notice)
 const p=getPose(s),oldMain=s.main,oldElbow=s.elbow
 hold(s,{flyExt:1,flyAngle:1},.8)
 assert.ok(s.flyExt>.9);assert.ok(s.flyAngle>10);assert.equal(s.main,oldMain);assert.equal(s.elbow,oldElbow)
 assert.equal(getPose(s).boomTip.y,p.boomTip.y)
 foldAction(s);assert.equal(s.fold,'ready');toggleFlyJib(s);assert.ok(s.flyMounted)
 hold(s,{flyExt:-1},1.2);toggleFlyJib(s);assert.ok(!s.flyMounted)
})
test('new controls are remappable and legacy custom bindings remain collision-free',()=>{
 const old={slewLeft:'M',slewRight:'E',mainDown:'S',mainUp:'W'}
 const keys=normalizeKeys(old)
 assert.equal(keys.slewLeft,'M');assert.equal(new Set(Object.values(keys)).size,Object.keys(keys).length)
 assert.deepEqual(getKeyActions(keys)[keys.flyUp.toLowerCase()],{channel:'flyAngle',value:1})
 assert.deepEqual(getKeyActions(keys)[keys.drill.toLowerCase()],{channel:'drill',value:1})
})
test('all lift tasks have collision-free, capacity-safe pickup and drop poses for every load',()=>{
 for(const m of MISSIONS.filter(m=>!m.drill&&!m.recovery)){
  const s=newGame(m);s.supports=[1,1,1,1];s.flyMounted=!!m.jib;s.fold='ready';s.pto=true
  for(const item of s.items){
   const a=anchor(m,s.tool)
   const start=solve(s,{...item.pos,y:item.pos.y+a})
   const drop=solve(s,{...item.target,y:item.target.y+a+.035},true)
   assert.ok(start,m.id+' pickup unreachable');assert.ok(drop,m.id+' drop unreachable')
  }
 }
})
test('multi-load jobs advance one load at a time, preserve delivered positions and finish only after last',()=>{
 for(const m of MISSIONS.filter(m=>m.loads)){
  const s=newGame(m);s.supports=[1,1,1,1];s.flyMounted=!!m.jib;s.fold='ready';s.pto=true
  const total=s.items.length
  for(let i=0;i<total;i++){
   const a=anchor(m,s.tool)
   const start=solve(s,{...s.cargo,y:s.cargo.y+a})
   assert.ok(start,m.id);Object.assign(s,start);hookAction(s);assert.ok(s.attached,s.notice)
   const drop=solve(s,{...s.target,y:s.target.y+a+.035},true)
   assert.ok(drop,m.id);Object.assign(s,drop);hold(s,{},.2)
   hookAction(s);assert.ok(!s.attached,s.notice);assert.equal(s.delivered,i+1,s.notice)
   assert.equal(s.complete,i===total-1);assert.equal(s.items[i].delivered,true)
   assert.ok(Math.abs(s.items[i].pos.y-s.items[i].target.y)<.1)
  }
 }
})
test('building surfaces are height-aware and truck load floor is distinct from ground',()=>{
 const s=newGame(MISSIONS.find(m=>m.id==="blocks7"))
 assert.equal(surfaceAt(0,6,s,21),21);assert.equal(surfaceAt(0,6,s,9),9);assert.equal(surfaceAt(0,6,s,2.5),0)
 assert.equal(surfaceAt(.5,-5.35,s,1.3),1.3);assert.equal(surfaceAt(.5,-5.35,newGame()),0)
})
test('drill spins but does not bore away from target; aligned controlled feed produces a 1m hole',()=>{
 const s=newGame(MISSIONS.find(m=>m.drill));s.supports=[1,1,1,1];s.pto=true;s.fold='ready'
 s.main=65;s.elbow=0;hold(s,{drill:1},.8);assert.equal(s.drillDepth,0);assert.ok(s.drillSpin>0)
 const q=solve(s,{...s.target,y:.15});assert.ok(q);Object.assign(s,q)
 hold(s,{drill:1},1);assert.ok(s.drillDepth>.2);assert.equal(s.complete,false)
 emergency(s);const depth=s.drillDepth;hold(s,{drill:1},3);assert.equal(s.drillDepth,depth)
 emergency(s);togglePTO(s);hold(s,{drill:1},5);assert.equal(s.drillDepth,DRILL_DEPTH);assert.ok(s.complete)
})
test('seventh-floor lift can be transferred using hydraulic control inputs, not just final geometry',()=>{
 const s=newGame(MISSIONS.find(m=>m.id==='blocks7'))
 s.supports=[1,1,1,1];s.flyMounted=true;s.fold='ready';s.pto=true
 const pickup=solve(s,{...s.cargo,y:s.cargo.y+anchor(s.mission)})
 assert.ok(pickup);Object.assign(s,pickup);hookAction(s);assert.ok(s.attached)
 const drive=(prop,channel,target)=>{
  const tol=prop==='flyExt'||prop==='extension'?.025:.6
  for(let i=0;i<2500;i++){
   if(Math.abs(s[prop]-target)<=tol)return true
   const before=s[prop];step(s,{[channel]:Math.sign(target-before)},.025)
   if(Math.abs(s[prop]-before)<1e-6)return false
  }
  return false
 }
 for(const [prop,channel,v] of [['flyAngle','flyAngle',0],['elbow','elbow',0],['main','main',76],['flyExt','flyExt',0],['yaw','slew',-92]])assert.ok(drive(prop,channel,v),s.notice)
 const drop=solve(s,{...s.target,y:s.target.y+anchor(s.mission)+.035},true,s);assert.ok(drop)
 for(const [prop,channel] of [['main','main'],['elbow','elbow'],['extension','extension'],['flyExt','flyExt'],['flyAngle','flyAngle'],['yaw','slew']]){
  // The front slab clearance can stop the last fraction of angle travel. It
  // must still be possible to set the load down in its target from that pose.
  const moved=drive(prop,channel,drop[prop]);if(!moved)break
 }
 hold(s,{},3);hookAction(s);assert.equal(s.delivered,1,s.notice);assert.equal(s.complete,false)
})

test('remote pairs follow QA WS ED RF TG YH UJ IK and upgrade resets only legacy layout',()=>{
 const expected=['QA','WS','ED','RF','TG','YH','UJ','IK']
 const pairs=[]
 for(let i=0;i<16;i+=2)pairs.push(DEFAULT_KEYS[BINDINGS[i][0]]+DEFAULT_KEYS[BINDINGS[i+1][0]])
 assert.deepEqual(pairs,expected)
 const actions=getKeyActions(DEFAULT_KEYS)
 for(const [key,channel,value] of [['q','slew',-1],['a','slew',1],['w','main',1],['s','main',-1],['e','elbow',1],['d','elbow',-1],['r','extension',1],['f','extension',-1],['t','flyAngle',1],['g','flyAngle',-1],['y','flyExt',1],['h','flyExt',-1],['u','rotator',-1],['j','rotator',1],['i','support',1],['k','support',-1]])assert.deepEqual(actions[key],{channel,value})
 assert.equal(actions.l.action,'hook');assert.deepEqual(actions.n,{channel:'drill',value:1})
 assert.deepEqual(loadSettingsKeys({keys:{slewRight:'E',hook:'H'}}),DEFAULT_KEYS)
 const changed=remapKey(DEFAULT_KEYS,'hook','Z')
 assert.deepEqual(loadSettingsKeys({keyLayoutVersion:KEY_LAYOUT_VERSION,keys:changed}),changed)
})
test('airborne hook cargo hangs at least 0.4m below hook even at maximum simulated sway; grapple unchanged',()=>{
 assert.ok(SLING_DROP-HOOK_BOTTOM-.12*2*.46**2>=.4)
 for(const m of MISSIONS){
  if(m.tool==='grapple')assert.equal(anchor(m,m.tool),m.height*.73)
  else if(m.tool==='hook')assert.ok(anchor(m,m.tool)-m.height-HOOK_BOTTOM>=.4)
 }
 const s=setup()
 const q=solve(s,{...s.cargo,y:s.cargo.y+anchor(s.mission)})
 assert.ok(q);Object.assign(s,q);hookAction(s);assert.ok(s.attached)
 move(s,'main','main',40);hold(s,{},3)
 const p=getPose(s)
 assert.ok(p.hook.y-HOOK_BOTTOM-s.cargo.y-s.mission.height>=.4)
})
test('six fly cylinders remain parallel, in two symmetric banks, with constant barrel lengths and stage connections',()=>{
 for(const ext of [0,.12,3,6,9,FLY_MAX]){
  const stages=flyTelescopeLayout(ext)
  assert.equal(stages.length,FLY_COUNT)
  const initial=flyTelescopeLayout(0)
  for(const [i,t] of stages.entries()){
   assert.equal(t.a.y,t.b.y);assert.equal(t.a.z,t.b.z)
   assert.ok(t.b.x-t.a.x>FLY_TELE_BARREL)
   const stageMax=FLY_MAX/FLY_COUNT,stroke=Math.max(0,Math.min(stageMax,ext-i*stageMax))
   assert.ok(Math.abs((t.b.x-t.a.x)-(initial[i].b.x-initial[i].a.x)-stroke)<1e-9)
   assert.ok(Math.abs(t.childEnd-t.childStart-FLY_STAGE_LEN)<1e-9)
   assert.ok(Math.abs(t.childEnd-(initial[i].childEnd+Math.min(ext,(i+1)*FLY_MAX/FLY_COUNT)))<1e-9)
  }
  for(let i=0;i<6;i+=2){
   assert.equal(stages[i].a.y,stages[i+1].a.y);assert.equal(stages[i].a.z,-stages[i+1].a.z)
   if(i>0)assert.ok(stages[i].a.y-stages[i-2].a.y>.10)
  }
  assert.ok(Math.abs(stages.at(-1).childEnd-FLY_LEN-ext)<1e-9)
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 for(let a=-125;a<=75;a++){
  const j=flyArticulation(a)
  assert.ok(Math.abs(dist(j.pivot,j.rocker)-LINK_ARM*FLY_LINK_SCALE)<1e-8)
  assert.ok(Math.abs(dist(j.rocker,j.coupler)-LINK_COUPLER*FLY_LINK_SCALE)<1e-8)
  assert.ok(dist(j.base,j.rocker)>FLY_LIFT_BARREL)
  assert.ok(Math.abs(j.local.x*Math.cos(a*DEG)-j.local.y*Math.sin(a*DEG)-j.coupler.x)<1e-8)
  assert.ok(Math.abs(j.local.x*Math.sin(a*DEG)+j.local.y*Math.cos(a*DEG)-j.coupler.y)<1e-8)
 }
})

test('pauk uses only straight boom, three telescopic stages and manual setup',()=>{
 const s=newGame(MISSIONS.find(m=>m.id==='pauk1'))
 togglePTO(s);hold(s,{main:1},1);assert.equal(s.fold,'folded')
 hold(s,{support:1},3);hold(s,{elbow:-1},1);assert.equal(s.fold,'folded')
 hold(s,{main:1},1.2);assert.equal(s.fold,'ready')
 const a=s.elbow;hold(s,{elbow:1},.5);assert.equal(s.elbow,a)
 toggleFlyJib(s);assert.ok(!s.flyMounted)
})
function recoveryPosition(s,pos,attached=false){
 const a=anchor(s.mission,s.tool),r=Math.hypot(pos.x-PIVOT.x,pos.z-PIVOT.z)
 const dy=pos.y+a+toolOffset(s.tool)-PIVOT.y
 const nominal=Math.atan2(dy,r)/DEG,extension=Math.hypot(r,dy)-3.05
 let main=nominal
 for(let i=0;i<12;i++){const flex=attached?Math.min(2.2,s.mission.mass/1000*(3.05+extension)*Math.abs(Math.cos(main*DEG))*.30):0;main=nominal+flex}
 return {yaw:-Math.atan2(pos.z-PIVOT.z,pos.x-PIVOT.x)/DEG,main,extension}
}
test('every parking-service order supports pickup, rotation, aligned delivery and scoring',()=>{
 for(const m of MISSIONS.filter(m=>m.recovery)){
  const s=newGame(m);togglePTO(s);hold(s,{support:1},3);hold(s,{main:1},1.2)
  assert.equal(s.fold,'ready',m.id)
  Object.assign(s,recoveryPosition(s,s.cargo));assert.equal(truckContact(s).depth,0,m.id)
  hookAction(s);assert.ok(s.attached,s.notice)
  Object.assign(s,recoveryPosition(s,{...s.target,y:s.target.y+.035},true));assert.equal(truckContact(s).depth,0,m.id)
  s.rotation=90-s.yaw;hold(s,{},.15);hookAction(s);assert.ok(s.attached)
  s.rotation=-s.yaw;hold(s,{},.15);hookAction(s);assert.ok(s.complete,s.notice)
 }
})

test('parking-service load can be transported using actual player hydraulic control inputs',()=>{
 for(const m of MISSIONS.filter(m=>m.recovery)){
  const s=newGame(m);togglePTO(s);hold(s,{support:1},3);hold(s,{main:1},1.2)
  const pick=recoveryPosition(s,s.cargo)
  move(s,'main','main',30);move(s,'yaw','slew',pick.yaw);move(s,'extension','extension',pick.extension);move(s,'main','main',pick.main)
  hookAction(s);assert.ok(s.attached,s.notice)
  move(s,'main','main',35)
  const drop=recoveryPosition(s,{...s.target,y:s.target.y+.035},true)
  move(s,'extension','extension',drop.extension);move(s,'yaw','slew',drop.yaw);s.slow=true;move(s,'rotation','rotator',-drop.yaw);s.slow=false;move(s,'main','main',drop.main)
  hold(s,{},.2);hookAction(s);assert.ok(s.complete,m.id+': '+s.notice)
 }
})


test('transport saddle is physically bound to the first arm instead of the cab or body',()=>{
 const s=newGame(),a=parkingPin(s),socket=parkingSocket(s)
 assert.ok(Math.hypot(a.x-socket.x,a.y-socket.y,a.z-socket.z)<1e-8)
 const turned={...s,yaw:35,main:-25},b=parkingPin(turned)
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>.5)
 assert.ok(parkingState(turned).distance<1e-8)
 assert.equal(parkingState(turned).seated,false)
 assert.ok(parkingState({...turned,elbow:-164}).distance>.15)
})

test('all eight worksite groups have playable orders, including harbor and trench surfaces',async()=>{
 const {siteForMission,WORKSITES,TRENCH,HARBOR}=await import('./simulation.js')
 assert.deepEqual(new Set(MISSIONS.map(siteForMission)),new Set(WORKSITES.map(([id])=>id)))
 const trench=newGame(MISSIONS.find(m=>m.id==='trench'))
 for(const item of trench.items)assert.equal(surfaceAt(item.target.x,item.target.z,trench),TRENCH.bottom)
 assert.equal(surfaceAt(0,3,trench),0)
 const boat=newGame(MISSIONS.find(m=>m.id==='boat'))
 assert.equal(surfaceAt(boat.cargo.x,boat.cargo.z,boat),HARBOR.water)
 assert.equal(surfaceAt(0,0,boat),1.30)
 for(const id of ['shipload','shipunload']){
  const s=newGame(MISSIONS.find(m=>m.id===id))
  assert.equal(surfaceAt(0,5.25,s),HARBOR.deck)
  assert.equal(surfaceAt(0,4,s),HARBOR.water)
  for(const i of s.items){
   assert.equal(surfaceAt(i.pos.x,i.pos.z,s),i.pos.y)
   assert.equal(surfaceAt(i.target.x,i.target.z,s),i.target.y)
  }
 }
})

test('every new single-load hook order can attach, settle, deliver and finish',()=>{
 for(const m of MISSIONS.filter(m=>['scaffold','tractor','forklift','boat','streetlight','farwall'].includes(m.id))){
  const s=newGame(m);s.supports=[1,1,1,1];s.fold='ready';s.pto=true
  const a=anchor(m,s.tool),pick=solve(s,{...s.cargo,y:s.cargo.y+a})
  assert.ok(pick,m.id);Object.assign(s,pick);hookAction(s);assert.ok(s.attached,s.notice)
  const drop=solve(s,{...s.target,y:s.target.y+a+.035},true)
  assert.ok(drop,m.id);Object.assign(s,drop);hold(s,{},.2);hookAction(s)
  assert.ok(s.complete,m.id+': '+s.notice)
 }
})

test('hydraulic extension advances one relative stage at a time, then retracts last to first',()=>{
 for(const [max,count] of [[MAX_EXT,TELE_COUNT],[FLY_MAX,FLY_COUNT],[4.65,3]]){
  const one=max/count
  for(let i=0;i<count;i++){
   const q=sequentialStrokes((i+.48)*one,max,count)
   for(let j=0;j<count;j++)assert.ok(Math.abs(q[j].stroke-(j<i?one:j===i?.48*one:0))<1e-9)
   assert.ok(Math.abs(q.at(-1).childTravel-(i+.48)*one)<1e-9)
   assert.ok(q.filter(v=>v.stroke>1e-8&&v.stroke<one-1e-8).length===1)
  }
  const reverse=sequentialStrokes(max-one*.35,max,count)
  assert.ok(reverse.slice(0,-1).every(a=>Math.abs(a.stroke-one)<1e-9))
  assert.ok(Math.abs(reverse.at(-1).stroke-.65*one)<1e-9)
 }
})
test('LegBox lamps require PTO, all four completely deployed legs, no stop and no tip',()=>{
 const s=newGame();assert.equal(legBoxReady(s),false)
 togglePTO(s);hold(s,{support:1},1);assert.equal(legBoxReady(s),false)
 hold(s,{support:1},3);assert.ok(legBoxReady(s))
 s.supports[1]=.96;assert.ok(allSupported(s));assert.equal(legBoxReady(s),false)
 s.supports[1]=1;assert.ok(legBoxReady(s))
 emergency(s);assert.equal(legBoxReady(s),false)
 assert.equal(legBoxReady({...s,estop:false,pto:true,tipped:true}),false)
})
