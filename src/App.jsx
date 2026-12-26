import React,{useCallback,useEffect,useRef,useState} from 'react'
import {Activity,ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Box,Camera,Check,ChevronDown,ChevronRight,CircleHelp,ClipboardList,Clock,Command,Expand,Flag,Gauge,Grip,History,Anchor as Hook,Layers,MapPin,Maximize,Minimize,Mouse,Power,Radio,RotateCcw,RotateCw,Settings,ShieldAlert,Target,Truck,Volume2,VolumeX,X,Zap} from 'lucide-react'
import {createScene} from './scene.js'
import {MainMenu,LevelMenu} from './menu.jsx'
import {PhoneGame} from './mobile.jsx'
import './mobile.css'
import {equipmentFor,equipmentName,TRUCKS,CRANES} from './equipment.js'
import {HydraulicAudio} from './audio.js'
import {MISSIONS,newGame,step,snapshot,togglePTO,emergency,hookAction,setSupports,allSupported,formatTime,anchor,notify,PIVOT,surfaceAt,foldAction,foldGuide,setTool,toggleFlyJib,DRILL_DEPTH} from './simulation.js'
import {DEFAULT_KEYS,BINDINGS,LETTERS,remapKey,getKeyActions,KEY_LAYOUT_VERSION,loadSettingsKeys} from './controls.js'

const CONTROLS=[
 {name:'Okretnica',channel:'slew',left:'slewLeft',right:'slewRight',minus:'Levo',plus:'Desno',leftVal:-1,rightVal:1,icon:RotateCw},
 {name:'1. cilindar',channel:'main',left:'mainUp',right:'mainDown',minus:'Podigni',plus:'Spusti',leftVal:1,rightVal:-1,icon:ArrowUp},
 {name:'2. cilindar',channel:'elbow',left:'elbowUp',right:'elbowDown',minus:'Podigni',plus:'Spusti',leftVal:1,rightVal:-1,icon:Layers},
 {name:'Teleskop',channel:'extension',left:'extOut',right:'extIn',minus:'Izvuci',plus:'Uvuci',leftVal:1,rightVal:-1,icon:Expand},
 {name:'Džib — cilindar',channel:'flyAngle',left:'flyUp',right:'flyDown',minus:'Podigni',plus:'Spusti',leftVal:1,rightVal:-1,icon:Layers},
 {name:'Džib — teleskopi',channel:'flyExt',left:'flyOut',right:'flyIn',minus:'Izvuci',plus:'Uvuci',leftVal:1,rightVal:-1,icon:Expand},
 {name:'Rotator',channel:'rotator',left:'rotLeft',right:'rotRight',minus:'Levo',plus:'Desno',leftVal:-1,rightVal:1,icon:RotateCcw}
]
const CAMS=[['orbit','Slobodan pogled','1'],['operator','Operater','2'],['hook','Priključak','3'],['top','Odozgo','4']]
const readHistory=()=>{try{return JSON.parse(localStorage.getItem('crane-ms-history-v2'))||[]}catch{return []}}
const saveHistory=h=>{try{localStorage.setItem('crane-ms-history-v2',JSON.stringify(h))}catch{}}
const readSettings=(phone=false)=>{
 const base={quality:'high',guides:true,sound:false,protection:true,keyLayoutVersion:KEY_LAYOUT_VERSION,keys:{...DEFAULT_KEYS}}
 try{const saved=JSON.parse(localStorage.getItem('crane-ms-settings-v2'))||{};return {...base,...saved,quality:phone?(saved.phoneQualityV53||base.quality):(saved.quality||base.quality),keyLayoutVersion:KEY_LAYOUT_VERSION,keys:loadSettingsKeys(saved)}}catch{return base}
}
const storeSettings=(next,phone)=>{
 try{
  const saved=JSON.parse(localStorage.getItem('crane-ms-settings-v2'))||{}
  // Start Phone at original high quality, independently of old saved low defaults.
  // Future explicit Phone quality selections do not affect Desktop.
  const merged={...saved,...next}
  if(phone){merged.quality=saved.quality||'high';merged.phoneQualityV53=next.quality}
  localStorage.setItem('crane-ms-settings-v2',JSON.stringify(merged))
 }catch{}
}
const initialDevice=()=>{try{const v=localStorage.getItem('crane-device-v52');if(v==='desktop'||v==='phone')return v}catch{}return window.matchMedia?.('(pointer: coarse)').matches?'phone':'desktop'}
const clamp01=n=>Math.max(0,Math.min(1,n))
const f=(n,dec=1)=>Number(n).toFixed(dec)
function Key({children}){return <kbd>{children}</kbd>}
function StatusDot({on=false,warn=false}){return <i className={'status-dot '+(on?'on':warn?'warn':'')}/>}
function IconButton({icon:Icon,label,onClick,active=false}){return <button className={'icon-button '+(active?'active':'')} onClick={onClick} title={label} aria-label={label}><Icon size={18}/></button>}
function Scene({gameRef,inputsRef,cameraRef,settingsRef,audioRef,onTick,equipment}){
 const canvas=useRef(null), [error,setError]=useState('')
 useEffect(()=>{
  let view,frame,last=performance.now(),lastTick=0
  try{view=createScene(canvas.current,{...equipment,recovery:!!gameRef.current.mission.recovery})}catch(e){console.error(e);setError('3D prikaz nije dostupan. Proveri da li je WebGL omogućen u pregledaču.');return}
  const update=now=>{
   const dt=Math.min(.25,(now-last)/1000);last=now
   const input={}
   for(const [channel,v] of Object.values(inputsRef.current)){input[channel]=Math.max(-1,Math.min(1,(input[channel]||0)+v))}
   const s=gameRef.current
   for(let left=dt;left>0;left-=.05)step(s,input,Math.min(.05,left))
   audioRef.current.update(s)
   view.sync(s,cameraRef.current,settingsRef.current,dt)
   if(now-lastTick>95){lastTick=now;onTick(snapshot(s))}
   frame=requestAnimationFrame(update)
  }
  frame=requestAnimationFrame(update)
  return()=>{cancelAnimationFrame(frame);view.dispose()}
 },[gameRef,inputsRef,cameraRef,settingsRef,audioRef,onTick,equipment])
 return <><canvas ref={canvas} className="scene-canvas" aria-label="Interaktivni 3D prikaz krana"/>{error&&<div className="webgl-error"><ShieldAlert size={30}/><b>3D prikaz nije dostupan</b><p>{error}</p></div>}</>
}
function HoldButton({label,keyName,channel,value,inputsRef,arrow,pressed,setPressed}){
 const token='mouse-'+channel+'-'+value
 const start=e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);inputsRef.current[token]=[channel,value];setPressed(p=>({...p,[token]:true}))}
 const end=()=>{delete inputsRef.current[token];setPressed(p=>({...p,[token]:false}))}
 return <button className={'hold '+(pressed[token]||pressed['key-'+keyName.toLowerCase()]?'held':'')} onPointerDown={start} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} title={label+' ('+keyName+')'}><Key>{keyName}</Key><span>{label}</span>{arrow&&<span className="hold-arrow">{arrow}</span>}</button>
}
function GaugeBar({label,value,display,color='cyan',sub}){
 return <div className="gauge-bar"><div className="gauge-head"><span>{label}</span><b className={color==='red'?'red-text':''}>{display}</b></div><div className="gauge-track"><div className={'gauge-fill '+color} style={{width:(clamp01(value)*100)+'%'}}/></div>{sub&&<small>{sub}</small>}</div>
}
function MiniMap({s}){
 const pos=(x,z)=>({left:50+x*5.4+'%',top:50+z*5.4+'%'})
 const dx=s.pose.hook.x-PIVOT.x,dz=s.pose.hook.z,angle=Math.atan2(dz,dx)
 return <div className="mini-map" aria-label="Pogled odozgo na raspored"><div className="map-cross"/><div className="map-truck" style={{...pos(.05,0)}}/><div className="map-cab" style={{...pos(-3.4,0)}}/>{s.mission.fromTruck&&<div className="map-truck map-second" style={pos(.05,-5.35)}/>} {s.mission.floor&&<div className="map-building" style={pos(0,8.15)}/>}<div className="map-crane-line" style={{...pos(PIVOT.x,0),width:Math.min(46,Math.hypot(dx,dz)*5.4)+'%',transform:'rotate('+angle+'rad)'}}/>{s.items.map((item,i)=><React.Fragment key={i}>{!item.delivered&&<div className="map-target" title={'Cilj '+(i+1)} style={{...pos(item.target.x,item.target.z),opacity:i===s.activeIndex?1:.4}}/>}<div className="map-load" title={'Teret '+(i+1)} style={{...pos(i===s.activeIndex?s.cargo.x:item.pos.x,i===s.activeIndex?s.cargo.z:item.pos.z),opacity:item.delivered?.35:i===s.activeIndex?1:.65}}/></React.Fragment>)}{s.mission.drill&&<div className="map-target" title="Bušenje" style={pos(s.target.x,s.target.z)}/>}<div className="map-hook" title="Kuka" style={pos(s.pose.hook.x,s.pose.hook.z)}/><span className="map-north">N</span></div>
}
function MissionPanel({s,onSelect,history,keys}){
 const completed=history.some(h=>h.id===s.mission.id)
 const isTarget=s.targetDistance<=s.mission.tolerance&&Math.abs(s.cargo.y-s.target.y)<.30
 const stages=[
  ['Aktiviraj PTO',s.pto,keys.pto],
  ['Postavi stabilizatore',allSupported(s),keys.supportOut],
  ['Ručno rasklopi kran',s.fold==='ready'||s.complete,'—'],
  ...(s.mission.jib?[['Montiraj džib',s.flyMounted,keys.flyMount]]:[]),
  ...(s.mission.drill?[
   ['Pozicioniraj bušač',s.targetDistance<=s.mission.tolerance&&s.pose.hook.y<.22||s.drillDepth>0,'—'],
   ['Izbuši rupu 1 m',s.complete,keys.drill]
  ]:[
   [s.tool==='recovery'?'Prihvati četiri točka':s.tool==='hook'?'Zakači teret':'Prihvati teret',s.attached||s.complete,keys.hook],
   ['Spusti u ciljnu zonu',s.attached&&isTarget||s.complete,'—'],
   [s.items.length>1?'Odloži sve terete':'Oslobodi teret',s.complete,keys.hook]
  ])
 ]
 return <aside className="left-panel panel">
  <div className="section-heading"><ClipboardList size={17}/><h2>Radni nalog</h2></div>
  <button className="back-to-levels" onClick={onSelect}><ArrowLeft size={15}/> Nazad na zadatke</button>
  <div className="mission-card"><div className="mission-meta"><span className="job-id">{s.mission.type}</span><span className={'difficulty '+(s.mission.difficulty==='Teško'||s.mission.difficulty==='Ekspert'?'hard':'')}>{s.mission.difficulty}</span></div><h3>{s.mission.title}</h3><p>{s.mission.description}</p><div className="cargo-spec"><Box size={18}/><div><small>{s.mission.drill?"DUBINA":"TERET"}</small><strong>{s.mission.drill?"1 m":<>{s.mission.mass} <small>kg</small></>}</strong></div><div className="cargo-type">{s.mission.cargo}</div></div></div>
  {s.mission.floor&&<div className="job-extra"><span>Ciljni sprat</span><b>{s.mission.floor}. · {s.target.y} m</b></div>}
  {s.items.length>1&&<div className="job-extra"><span>Odloženi tereti</span><b>{s.delivered} / {s.items.length}</b><div className="load-progress">{s.items.map((item,i)=><div className={item.delivered?'delivered':i===s.activeIndex?'active':''} key={i} title={'Teret '+(i+1)}>{item.delivered?<Check size={13}/>:i+1}</div>)}</div></div>}
  {s.mission.drill&&<div className="job-extra drill-progress"><GaugeBar label="Dubina rupe" value={s.drillDepth/DRILL_DEPTH} display={f(s.drillDepth,2)+' / 1.00 m'}/></div>}
  <div className="section-heading steps-title"><Flag size={16}/><h2>Postupak</h2></div>
  <div className="steps">{stages.map(([label,done,key],i)=><div className={'step '+(done?'done':'')+' '+(!done&&stages.slice(0,i).every(a=>a[1])?'current':'')} key={label}><span className="step-indicator">{done?<Check size={13}/>:i+1}</span><span>{label}</span><Key>{key}</Key></div>)}</div>
  <div className="mission-tip"><MapPin size={15}/><div><b>Cilj</b><span>{s.mission.task}</span></div></div>
  <div className="panel-space"/>
  <div className="progress-summary"><div><span>Završeni nalozi</span><b>{new Set(history.map(h=>h.id)).size} / {MISSIONS.length-1}</b></div><div className="gauge-track"><div className="gauge-fill cyan" style={{width:new Set(history.map(h=>h.id)).size/(MISSIONS.length-1)*100+'%'}}/></div>{completed&&<small><Check size={12}/> Ovaj nalog je ranije završen</small>}</div>
 </aside>
}
function ControlPanel({s,act,inputsRef,pressed,setPressed,keys,onSettings}){
 const holdProps={inputsRef,pressed,setPressed}
 const guide=foldGuide(s)
 return <aside className="right-panel panel">
  <div className="section-heading"><Grip size={17}/><h2>Komande krana</h2><button className="edit-keys" onClick={onSettings} title="Promeni tastere"><Settings size={14}/></button></div>
  <div className="control-section">
   <div className="switch-row"><button className={'pto-button '+(s.pto?'enabled':'')} onClick={()=>act('pto')}><Power size={19}/><div><small>PTO / PUMPA</small><strong>{s.pto?'UKLJUČENO':'ISKLJUČENO'}</strong></div><Key>{keys.pto}</Key></button><button className={'stop-button '+(s.estop?'stopped':'')} onClick={()=>act('stop')} title="Hitno zaustavljanje"><span>{s.estop?'RESET':'STOP'}</span><Key>{keys.stop}</Key></button></div>
   <div className="support-head"><span>Stabilizatori</span><b className={allSupported(s)?'green-text':''}>{allSupported(s)?'POSTAVLJENI':Math.round(s.supports.reduce((a,b)=>a+b,0)*25)+'%'}</b></div>
   <div className="supports-visual">{s.supports.map((v,i)=><button title={['Prednji levi','Prednji desni','Zadnji levi','Zadnji desni'][i]} className={'support-cell '+(s.supportSelection===String(i)?'selected':'')+(v>=.92?' deployed':'')} key={i} onClick={()=>act('supportSelect',String(i))}><span>{['PL','PD','ZL','ZD'][i]}</span><i style={{width:Math.round(v*100)+'%'}}/></button>)}<button className={'support-all '+(s.supportSelection==='all'?'selected':'')} onClick={()=>act('supportSelect','all')}>SVI</button></div>
   <div className="hold-pair"><HoldButton label="Izvuci / spusti" keyName={keys.supportOut} channel="support" value={1} {...holdProps}/><HoldButton label="Uvuci" keyName={keys.supportIn} channel="support" value={-1} {...holdProps}/></div>
   {s.fold==='ready'?<button className="fold-button fold-ready" onClick={()=>act('fold')}><Layers size={16}/><span>Ručno sklapanje</span><Key>{keys.fold}</Key></button>:
   <div className="fold-button" style={{cursor:'default'}}><Layers size={16}/><span>{guide.label}</span></div>}
   <div className="support-head" style={{marginTop:8}} title="Centriran položaj okretnice za transport; satni položaj se proverava geometrijski.">
    <span style={{display:'flex',alignItems:'center',gap:6,fontSize:11,letterSpacing:'.025em'}}><i aria-hidden="true" style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:s.pto&&s.parking.centered?'#57a6ff':'#304354',boxShadow:s.pto&&s.parking.centered?'0 0 9px #57a6ff':'none'}}/> Slewing Centre</span>
    <b style={{color:s.pto&&s.parking.centered?'#71b8ff':'#718291',fontSize:10}}>{s.parking.centered?'CENTRIRAN':'—'}</b>
   </div>
   <div className="support-head" style={{marginTop:3,marginBottom:3}}><span>{s.mission.recovery?'Transportni položaj':'Transportni oslonac'}</span><b className={s.fold==='folded'?'green-text':''}>{s.fold==='folded'?'NALEGLO':'SLOBODAN'}</b></div>

  </div>
  <div className="section-heading operations-heading"><Grip size={16}/><h2>Pokreti krana</h2><span className="hold-note">DRŽI</span></div>
  {(s.mission.jib||s.mission.id==='practice'||s.flyMounted)&&s.tool!=='auger'&&<button className={'fold-button jib-button '+(s.flyMounted?'fold-ready':'')} onClick={()=>act('flyMount')}><Layers size={16}/><span>{s.flyMounted?'Demontiraj džib':'Montiraj džib'}</span><Key>{keys.flyMount}</Key></button>}
  <div className="motion-controls">{CONTROLS.filter(c=>(!s.mission.recovery||c.channel!=='elbow')&&(c.channel!=='rotator'||['grapple','recovery'].includes(s.tool))&&(!c.channel.startsWith('fly')||s.flyMounted)).map(({name,channel,left,right,minus,plus,leftVal,rightVal,icon:Icon})=><div className="motion-row" key={channel}><div className="motion-label"><Icon size={14}/><span>{name}</span><b>{channel==='slew'?f(s.yaw,0)+'°':channel==='main'?f(s.main,0)+'°':channel==='elbow'?f(s.elbow,0)+'°':channel==='extension'?f(s.extension)+' m':channel==='flyAngle'?f(s.flyAngle,0)+'°':channel==='flyExt'?f(s.flyExt)+' m':f(s.rotation,0)+'°'}</b></div><div className="hold-pair"><HoldButton label={minus} keyName={keys[left]} channel={channel} value={leftVal} {...holdProps}/><HoldButton label={plus} keyName={keys[right]} channel={channel} value={rightVal} {...holdProps}/></div></div>)}</div>
  <div className="hook-action">
   <label className="tool-select"><span>Priključak</span><select aria-label="Priključak" value={s.tool} disabled={s.fold!=='folded'||s.mission.id!=='practice'} onChange={e=>{act('tool',e.target.value);e.currentTarget.blur()}}>{s.mission.recovery&&<option value="recovery">H-priveznica + rotator</option>}<option value="hook">Kuka</option><option value="grapple">Hvataljka + rotator</option>{s.mission.drill&&<option value="auger">Bušačka garnitura</option>}</select></label>
   {s.mission.drill?<><div className="drill-control"><HoldButton label="Buši rupu" keyName={keys.drill} channel="drill" value={1} {...holdProps}/></div><GaugeBar label="Dubina" value={s.drillDepth/DRILL_DEPTH} display={f(s.drillDepth,2)+" m"}/></>:<button className={'primary-button '+(s.attached?'release':'')} onClick={()=>act('hook')}><Hook size={18}/>{s.tool==='recovery'?(s.attached?'Oslobodi automobil':'Prihvati automobil'):s.tool==='grapple'?(s.attached?'Oslobodi drva':'Prihvati drva'):(s.attached?'Otkači teret':'Zakači teret')}<Key>{keys.hook}</Key></button>}
   <div className="speed-head"><span>Brzina kretanja</span><Key>{keys.slow}</Key></div><div className="speed-choice"><button className={!s.slow?'selected':''} onClick={()=>act('speed',false)}><span>🐆</span> Gepard</button><button className={s.slow?'selected':''} onClick={()=>act('speed',true)}><span>🐢</span> Kornjača</button></div>
  </div>
  <div className="panel-space"/>
  <div className="control-foot"><ShieldAlert size={14}/><span>{s.protection?'Ograničivač nosivosti po radnim zonama uključen.':'Ograničivač radnih zona isključen (igra).'}</span></div>
 </aside>
}
function Telemetry({s}){
 return <div className="telemetry">
  <div className="telemetry-top"><div className="section-heading"><Gauge size={16}/><h2>Telemetrija</h2></div><span className="sim-label">UGIB {f(s.pose.flex,1)}° · NAGIB {f(s.tilt,1)}°</span></div>
  <div className="metric-grid"><div><span>Radijus</span><b>{f(s.pose.reach)}<small> m</small></b></div><div><span>Visina priključka</span><b>{f(s.pose.hook.y)}<small> m</small></b></div><div><span>Teret</span><b>{s.attached?s.mission.mass:0}<small> kg</small></b></div><div><span>{s.mission.floor?"Visina cilja":"Cilj"}</span><b>{f(s.mission.floor?s.target.y:s.targetDistance)}<small> m</small></b></div></div>
  <GaugeBar label={'Moment · '+s.zone.label} value={s.usage/100} display={f(s.usage,0)+'%'} sub={'Limit zone: '+f(s.zone.factor*100,0)+'% bočnog momenta (sim.)'} color={s.usage>85?'red':s.usage>65?'amber':'cyan'}/>
  {s.flyMounted&&<GaugeBar label="Izvlačenje džiba" value={s.flyExt/12} display={f(s.flyExt)+' m'} color="blue"/>}
  <GaugeBar label="Pritisak (sim.)" value={s.pressure/245} display={f(s.pressure,0)+' bar'} color="blue"/>
 </div>
}
function Modal({name,onClose,settings,setSettings,history,clearHistory,s,onNext,phone=false}){
 const [tab,setTab]=useState(phone?'game':'keys')
 useEffect(()=>{if(name==='settings')setTab(phone?'game':'keys')},[name,phone])
 if(!name)return null
 const keys=settings.keys
 return <div className="modal-backdrop" onClick={onClose}><section className={'modal '+(name==='settings'?'settings-modal':'')} role="dialog" aria-modal="true" aria-label={name} onClick={e=>e.stopPropagation()}>
  <div className="modal-title"><div>{name==='settings'?<Settings/>:name==='history'?<History/>:name==='complete'?<Check/>:<CircleHelp/>}<h2>{name==='settings'?'Podešavanja':name==='history'?'Evidencija rada':name==='complete'?'Nalog završen!':'Uputstvo za simulator'}</h2></div><IconButton icon={X} label="Zatvori" onClick={onClose}/></div>
  {name==='settings'?<>
   <div className="settings-tabs">{!phone&&<button className={tab==='keys'?'selected':''} onClick={()=>setTab('keys')}>Tastatura</button>}<button className={tab==='game'?'selected':''} onClick={()=>setTab('game')}>Simulacija i grafika</button></div>
   {tab==='keys'&&!phone?<><p className="help-intro">Odaberi slovo A–Z za svaku komandu. Ako je slovo zauzeto, komande će zameniti tastere. Izmene se automatski čuvaju.</p>
    <div className="key-bindings">{BINDINGS.map(([id,label])=><label key={id}><span>{label}</span><select aria-label={label} value={keys[id]} onChange={e=>setSettings({...settings,keys:remapKey(keys,id,e.target.value)})}>{LETTERS.map(l=><option key={l} value={l}>{l}</option>)}</select></label>)}</div>
    <button className="secondary-button" onClick={()=>setSettings({...settings,keys:{...DEFAULT_KEYS}})}><RotateCcw size={14}/> Vrati fabričke tastere</button>
   </>:<>
    <div className="settings-row"><div><b>Ograničivač momenta</b><p>Nosivost zavisi od radne zone. Kada je zaštita isključena, preopterećenje u igri može izazvati prevrtanje.</p></div><button aria-label="Ograničivač momenta" className={'toggle '+(settings.protection?'on':'')} onClick={()=>setSettings({...settings,protection:!settings.protection})}><i/></button></div>
    <div className="settings-row"><div><b>Kvalitet grafike</b><p>Niži kvalitet isključuje senke radi boljeg FPS-a.</p></div><select value={settings.quality} onChange={e=>setSettings({...settings,quality:e.target.value})}><option value="high">Visok</option><option value="low">Nizak</option></select></div>
    <div className="settings-row"><div><b>Pomoćne oznake</b><p>Prikaz cilja i projekcije priključka.</p></div><button aria-label="Pomoćne oznake" className={'toggle '+(settings.guides?'on':'')} onClick={()=>setSettings({...settings,guides:!settings.guides})}><i/></button></div>
    <div className="settings-row"><div><b>Zvuk hidraulike</b><p>Motor, hidraulična pumpa, protok, rasteretni ventil i naleganje na klin.</p></div><button aria-label="Zvuk hidraulike" className={'toggle '+(settings.sound?'on':'')} onClick={()=>setSettings({...settings,sound:!settings.sound})}><i/></button></div>
    <div className="modal-note">Vrednosti su izmišljeni parametri igre, a ne stvarna nosivost ili uputstvo za rad.</div>
   </>}
  </>:
  name==='history'?<>{history.length?<><div className="history-list">{history.map((h,i)=><div className="history-row" key={i}><div><b>{h.title}</b><small>{new Date(h.date).toLocaleString('sr-Latn-RS')} · {formatTime(h.time)}</small></div><strong>{h.score}/100</strong></div>)}</div><button className="secondary-button" onClick={clearHistory}>Obriši evidenciju</button></>:<p className="empty-state">Još nema završenih naloga.</p>}</>:
  name==='complete'?<><div className="result-score"><strong>{s.score}</strong><span>/ 100 POENA</span></div><div className="result-metrics"><div><small>Vreme</small><b>{formatTime(s.elapsed)}</b></div><div><small>Preciznost</small><b>{f(s.targetDistance,2)} m</b></div><div><small>Upozorenja</small><b>{s.errors}</b></div></div><button className="primary-button next-button" onClick={onNext}>Nazad na zadatke <ChevronRight size={15}/></button></>:
  phone?<><p className="help-intro">Drži žute komande prstom. Možeš držati više dugmadi istovremeno. Prevuci prstom po 3D ekranu za rotaciju kamere, a zumiraj sa dva prsta.</p><ol className="help-list"><li>Uključi PTO i otvori karticu Stabilizatori. Izaberi SVI pa drži Izvuci / spusti do 100%.</li><li>Pređi na Kran. Kod zglobnog krana prvo malo spusti 2. cilindar, zatim podigni 1. i rasklopi ručno bez sudara. Kod pauka podigni polugu.</li><li>Približi priključak teretu pa pritisni Zakači. Prenesi ga u zelenu ciljnu zonu i otkači.</li><li>Za zadatke na visini koristi Mont. džib i njegove komande. Za bušenje drži Buši na ciljnoj tački.</li><li>STOP prekida sve pokrete. Sklopi kran ručno i tek onda uvuci stabilizatore.</li></ol><div className="modal-note">Simulacija igre — nije uputstvo za rukovanje stvarnom dizalicom.</div></>:
  <><p className="help-intro">Crane Simulator — igra za upravljanje zglobnim kamionskim kranom. Komande možeš promeniti u podešavanjima.</p><ol className="help-list"><li>Uključi PTO <Key>{keys.pto}</Key>.</li><li>Drži <Key>{keys.supportOut}</Key> dok stabilizatori ne budu postavljeni.</li><li>Kod pauka ručno podigni prvu polugu. Kod zglobnog krana otpusti transportnu blokadu 2. cilindra <Key>{keys.elbowDown}</Key>, potom su komande nezavisne. Za ručno sklapanje pritisni <Key>{keys.fold}</Key>. Slewing Centre označava centriranu okretnicu; oslonac na prvoj poluzi potvrđuje naleganje.</li><li>Pomeraj okretnicu i cilindre do ušice/tereta. <Key>{keys.hook}</Key> prihvata teret.</li><li>Prebaci teret do zelene zone, spusti ga pomoću cilindara i oslobodi sa <Key>{keys.hook}</Key>.</li><li>Za naloge sa džibom, montiraj ga u slobodnom prostoru posle rasklapanja <Key>{keys.flyMount}</Key>. Džib ima nezavisne komande ugla i izvlačenja. Uvuci teleskope i demontiraj ga pre sklapanja.</li><li>Za bušenje postavi vrh bušača blizu tla na označenoj tački i drži <Key>{keys.drill}</Key> do zadate dubine.</li></ol><div className="help-keys">{CONTROLS.map(x=><div key={x.channel}><span>{x.name}</span><Key>{keys[x.left]}</Key><Key>{keys[x.right]}</Key></div>)}<div><span>Promena kamere</span><Key>1</Key><Key>2</Key><Key>3</Key><Key>4</Key></div><div><span>Zaustavljanje</span><Key>{keys.stop}</Key></div><div><span>Gepard/Kornjača</span><Key>{keys.slow}</Key></div></div><div className="modal-note"><ShieldAlert size={18}/><span>Ovo nije sertifikovani trenažer i ne koristi stvarne dijagrame nosivosti.</span></div></>}
 </section></div>
}
function Simulator({mission,equipment,onBack,phone=false}){
 const settingsRef=useRef(readSettings(phone)),gameRef=useRef(newGame(mission,settingsRef.current)),inputsRef=useRef({}),audioRef=useRef(null),cameraRef=useRef('orbit')
 if(!audioRef.current)audioRef.current=new HydraulicAudio()
 const [s,setS]=useState(()=>snapshot(gameRef.current)),[camera,setCamera]=useState('orbit'),[settings,setSettingsState]=useState(settingsRef.current),[history,setHistory]=useState(readHistory),[modal,setModal]=useState(null),[pressed,setPressed]=useState({}),[full,setFull]=useState(false)
 const completeRecorded=useRef(false), stageRef=useRef(null),modalRef=useRef(null)
 modalRef.current=modal
 const onTick=useCallback(next=>setS(next),[])
 const refresh=()=>setS(snapshot(gameRef.current))
 const clearInputs=useCallback(()=>{inputsRef.current={};setPressed({})},[])
 const setCam=useCallback(mode=>{cameraRef.current=mode;setCamera(mode)},[])
 const selectMission=useCallback(id=>{
  const m=MISSIONS.find(m=>m.id===id)||MISSIONS[1]
  clearInputs();gameRef.current=newGame(m,settingsRef.current);completeRecorded.current=false;setS(snapshot(gameRef.current));setModal(null);setCam('orbit')
 },[clearInputs,setCam])
 const act=useCallback((action,val)=>{
  const g=gameRef.current
  if(action==='pto'){if(settingsRef.current.sound)audioRef.current.enable().catch(()=>{});togglePTO(g)}
  if(action==='stop')emergency(g)
  if(action==='hook')hookAction(g)
  if(action==='slow'||action==='speed'){g.slow=action==='slow'?!g.slow:val;notify(g,g.slow?'Kornjača — spora brzina.':'Gepard — normalna brzina.','info')}
  if(action==='fold')foldAction(g)
  if(action==='flyMount')toggleFlyJib(g)
  if(action==='tool')setTool(g,val)
  if(action==='supportSelect')setSupports(g,val)
  if(action==='reset')selectMission(g.mission.id)
  setS(snapshot(gameRef.current))
 },[selectMission])
 const setSettings=useCallback(async next=>{
  settingsRef.current=next;gameRef.current.protection=next.protection;setSettingsState(next);setS(snapshot(gameRef.current))
  if(next.sound){try{await audioRef.current.enable()}catch{}}else audioRef.current.disable()
  storeSettings(next,phone)
 },[phone])
 const openModal=name=>{clearInputs();setModal(name)}
 const closeModal=()=>setModal(null)
 useEffect(()=>{
  function down(e){
   if(phone)return
   const k=e.key.toLowerCase()
   if(e.ctrlKey||e.metaKey||e.altKey)return
   if(e.target instanceof HTMLElement && ['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
   if(k==='escape'){setModal(null);return}
   if(modalRef.current)return
   const command=getKeyActions(settingsRef.current.keys)[k]
   if(command?.channel){e.preventDefault();inputsRef.current['key-'+k]=[command.channel,command.value];setPressed(p=>p['key-'+k]?p:{...p,['key-'+k]:true});return}
   if(e.repeat)return
   if(command?.action){e.preventDefault();act(command.action);return}
   if(['1','2','3','4'].includes(k))e.preventDefault()
   if(['1','2','3','4'].includes(k))setCam(CAMS[Number(k)-1][0])
  }
  const up=e=>{const k=e.key.toLowerCase();delete inputsRef.current['key-'+k];setPressed(p=>p['key-'+k]?{...p,['key-'+k]:false}:p)}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clearInputs);document.addEventListener('visibilitychange',clearInputs)
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clearInputs);document.removeEventListener('visibilitychange',clearInputs)}
 },[act,setCam,clearInputs,phone])
 useEffect(()=>{
  if(s.complete&&!completeRecorded.current){
   completeRecorded.current=true;clearInputs()
   setHistory(old=>{const next=[{id:s.mission.id,title:s.mission.title,score:s.score,time:s.elapsed,date:Date.now()},...old].slice(0,100);saveHistory(next);return next})
   setModal('complete')
  }
 },[s.complete,s.mission.id,s.mission.title,s.score,s.elapsed,clearInputs])
 useEffect(()=>()=>audioRef.current.dispose(),[])
 useEffect(()=>{const cb=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',cb);return()=>document.removeEventListener('fullscreenchange',cb)},[])
 const fullscreen=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 const hookReady=s.hookDistance<=.68&&s.hookHeightError<=.45
 const currentStep=s.tipped?'Radni nalog neuspešan':!s.pto?'Uključi PTO':!allSupported(s)?'Postavi stabilizatore':s.fold!=='ready'?foldGuide(s).label:s.mission.jib&&!s.flyMounted?'Montiraj džib':s.mission.drill?'Pozicioniraj i pokreni bušač':s.attached?'Prenesi teret do cilja':'Približi priključak teretu'
 const nextJob=onBack
 const modalView=<Modal phone={phone} name={modal} onClose={closeModal} settings={settings} setSettings={setSettings} history={history} clearHistory={()=>{if(window.confirm('Obrisati sve sačuvane rezultate?')){saveHistory([]);setHistory([])}}} s={s} onNext={nextJob}/>
 const sceneView=<Scene gameRef={gameRef} inputsRef={inputsRef} cameraRef={cameraRef} settingsRef={settingsRef} audioRef={audioRef} onTick={onTick} equipment={equipment}/>
 if(phone)return <PhoneGame s={s} scene={sceneView} act={act} inputsRef={inputsRef} pressed={pressed} setPressed={setPressed} camera={camera} setCam={setCam} settings={settings} setSettings={setSettings} onBack={onBack} openModal={openModal} fullscreen={fullscreen} clearInputs={clearInputs} modal={modalView}/>
 return <div className="app">
  <header className="topbar">
   <div className="brand"><div className="brand-emblem"><Truck size={26} strokeWidth={2.3}/><i/></div><div><strong>Crane Simulator</strong><small>{equipmentName(TRUCKS,equipment.truck)} / {equipmentName(CRANES,equipment.crane)}</small></div><span className="version">V5.2</span></div>
   <div className="top-center"><span><StatusDot on={!s.estop}/> {s.estop?'STOP AKTIVIRAN':'SIMULACIJA AKTIVNA'}</span><i className="top-sep"/><span className="top-job">{s.mission.type} / {s.mission.title}</span></div>
   <div className="top-actions"><IconButton icon={settings.sound?Volume2:VolumeX} label={settings.sound?'Isključi zvuk':'Uključi zvuk'} onClick={()=>setSettings({...settings,sound:!settings.sound})} active={settings.sound}/><IconButton icon={History} label="Evidencija rada" onClick={()=>openModal('history')}/><IconButton icon={CircleHelp} label="Uputstvo" onClick={()=>openModal('help')}/><IconButton icon={Settings} label="Podešavanja" onClick={()=>openModal('settings')}/><IconButton icon={full?Minimize:Maximize} label="Ceo ekran" onClick={fullscreen}/></div>
  </header>
  <main className="workstation">
   <MissionPanel s={s} onSelect={onBack} history={history} keys={settings.keys}/>
   <section className="center-panel">
    <div className="viewport" ref={stageRef}>
     {sceneView}
     <div className="view-vignette"/>
     <div className="viewport-head"><div className="viewport-title"><span className="live-pill"><StatusDot on/> 3D RADILIŠTE</span><span className="camera-name">{CAMS.find(c=>c[0]===camera)[1]}</span></div><div className="time-box"><Clock size={16}/><b>{formatTime(s.elapsed)}</b></div></div>
     <div className="yard-credit">credits to Mihajlo Simic</div><div className="view-alerts"><div className={'view-status '+(s.pto?'ready':'')}><StatusDot on={s.pto}/> PTO</div><div className={'view-status '+(allSupported(s)?'ready':'')}><StatusDot on={allSupported(s)}/> STAB</div><div className={'view-status '+(s.fold==='ready'?'ready':'')}><StatusDot on={s.fold==='ready'}/> KRAN</div><div className={'view-status '+(s.attached?'ready':'')}><StatusDot on={s.attached}/> TERET</div></div>
     <div className="view-bottom">
      {s.fold==='ready'&&<div className="view-hint"><span className="hint-title"><Target size={15}/>{s.complete?'Nalog završen':currentStep}</span><span>{s.mission.drill?'Dubina: '+f(s.drillDepth,2)+' m · do tačke '+f(s.targetDistance,2)+' m':s.mission.jib&&!s.flyMounted?'Pritisni '+settings.keys.flyMount+' za montažu':s.attached?'Do cilja: '+f(s.targetDistance,2)+' m · Δ visina '+f(s.cargo.y-s.target.y,2)+' m':hookReady?'Priključak u dometu — pritisni '+settings.keys.hook:'Rastojanje: '+f(s.hookDistance,2)+' m · visina Δ '+f(s.hookHeightError,2)+' m'}</span></div>}

      <div className="map-wrap" style={{marginLeft:'auto'}}><MiniMap s={s}/><div className="map-legend"><i className="legend-load"/> Teret <i className="legend-target"/> Cilj</div></div>
     </div>
     {s.tipped?<div className="tip-overlay"><ShieldAlert size={24}/><b>PREVRTANJE KRANA</b><button onClick={()=>act('reset')}>Ponovi nalog</button></div>:s.estop&&<div className="emergency-overlay"><ShieldAlert size={26}/><b>HITNO ZAUSTAVLJANJE</b><span>Pritisni {settings.keys.stop} za resetovanje STOP-a.</span></div>}
    </div>
    <div className="camera-toolbar"><div className="camera-label"><Camera size={17}/><span>Kamera</span></div><div className="camera-options">{CAMS.map(([mode,name,key])=><button key={mode} className={camera===mode?'selected':''} onClick={()=>setCam(mode)}><Key>{key}</Key><span>{name}</span></button>)}</div><button className="reset-button" onClick={()=>act('reset')} title="Ponovo pokreni nalog"><RotateCcw size={16}/><span>Resetuj</span></button></div>
    <div className={'notice '+s.tone}><div>{s.tone==='warn'?<ShieldAlert size={18}/>:s.tone==='good'?<Check size={18}/>:<Activity size={18}/>}<span>{s.notice}</span></div><small>{s.errors>0?s.errors+' upozorenja':s.slow?'KORNJAČA':'GEPARD'}</small></div>
    <Telemetry s={s}/>
   </section>
   <ControlPanel s={s} act={act} inputsRef={inputsRef} pressed={pressed} setPressed={setPressed} keys={settings.keys} onSettings={()=>openModal('settings')}/>
  </main>
  <footer className="footer"><div><Mouse size={14}/> Levi klik + povlačenje: rotacija kamere <span>·</span> Točkić: zum</div><div><ShieldAlert size={13}/> Edukativna igra — parametri nisu stvarni dijagram nosivosti</div><div>Crane Simulator <span>V5.2</span></div></footer>
  {modalView}
 </div>
}


// The menu is mounted separately from the simulation: changing equipment never
// mutates the running game, and a fresh mission begins in transport position.
export default function App(){
 useEffect(()=>{document.title='Crane Simulator'},[])
 const [page,setPage]=useState('home'),[selected,setSelected]=useState('unload'),[device,setDevice]=useState(initialDevice)
 const [selection,setSelection]=useState(()=>{try{return equipmentFor(null,JSON.parse(localStorage.getItem('crane-v4-equipment'))||{})}catch{return equipmentFor()}})
 const [settings,setSettings]=useState(()=>readSettings(device==='phone')),[modal,setModal]=useState(null)
 const mission=MISSIONS.find(m=>m.id===selected)||MISSIONS[1]
 const equipment=equipmentFor(mission,selection)
 const changeEquipment=next=>{setSelection(next);try{localStorage.setItem('crane-v4-equipment',JSON.stringify(next))}catch{}}
 const changeDevice=next=>{setDevice(next);setSettings(readSettings(next==='phone'));try{localStorage.setItem('crane-device-v52',next)}catch{}}
 const saveSettings=next=>{setSettings(next);storeSettings(next,device==='phone')}
 const back=()=>{setSettings(readSettings(device==='phone'));setPage('levels')}
 if(page==='game')return <Simulator mission={mission} equipment={equipment} onBack={back} phone={device==='phone'}/>
 return <>
  {page==='home'?<MainMenu device={device} onDevice={changeDevice} onLevels={()=>setPage('levels')} onSettings={()=>setModal('settings')}/>:<LevelMenu device={device} selected={selected} onSelect={setSelected} selection={selection} onEquipment={changeEquipment} onHome={()=>setPage('home')} onSettings={()=>setModal('settings')} onStart={()=>setPage('game')} history={readHistory()} settings={settings}/>}
  <Modal phone={device==='phone'} name={modal} onClose={()=>setModal(null)} settings={settings} setSettings={saveSettings} history={readHistory()} clearHistory={()=>{}} s={null}/>
 </>
}
