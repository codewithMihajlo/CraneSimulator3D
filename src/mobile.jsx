import React,{useEffect,useState} from 'react'
import {ArrowLeft,Anchor,Clock,Layers,RotateCw,Expand,Settings,Power,Camera,Maximize,Volume2,VolumeX,ShieldAlert,Flag,Truck,CircleHelp,Target,Timer,RefreshCw} from 'lucide-react'
import {allSupported,legBoxReady,formatTime,foldGuide} from './simulation.js'

// Original hydraulic-remote pictograms: solid crane silhouettes and directional
// arrows. All geometry is generic, with no manufacturer logo or copied artwork.
function hydraulicIcon(kind,positive){
 return function HydraulicGlyph({size=28}){
  const arrow=positive?'M31 14V3m-4 5 4-5 4 5':'M31 3v11m-4-5 4 5 4-5'
  const side=positive?'M23 6h12m-5-4 5 4-5 4':'M35 6H23m5-4-5 4 5 4'
  return <svg width={size} height={size} viewBox="0 0 40 28" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind==='slew'||kind==='rotator'?<>
      <path d="M7 18c-2-6 4-11 13-11s15 5 13 11" strokeWidth="2.8"/>
      {positive?<path d="m29 15 4 4 3-6" strokeWidth="3"/>:<path d="m4 13 3 6 4-4" strokeWidth="3"/>}
      <path d="M16 6v12m-5 4h10m-7-3h8" strokeWidth="2.6"/>
      <circle cx="16" cy="6" r="2" fill="currentColor"/>
      {kind==='rotator'&&<path d="M16 22v4m-4 0h8" strokeWidth="2"/>}
    </>:kind==='main'?<>
      <path d="M3 25h14M9 24V12" strokeWidth="4"/>
      <path d={positive?"M9 12 27 5":"M9 12 27 19"} strokeWidth="5"/>
      <path d={positive?"M12 21 19 9":"M12 22 20 16"} strokeWidth="2"/>
      <circle cx="9" cy="12" r="2" fill="#222722" strokeWidth="1.2"/><path d={arrow} strokeWidth="2.6"/>
    </>:kind==='elbow'||kind==='jib'?<>
      <path d="M2 25h9M6 23V13l14-9" strokeWidth="3.8"/>
      <path d={positive?"M20 4 30 8":"M20 4 28 21"} strokeWidth="4.8"/>
      <circle cx="20" cy="4" r="2" fill="#222722" strokeWidth="1.3"/>
      {kind==='jib'&&<path d={positive?"M30 8 36 16":"M28 21 36 24"} strokeWidth="2.5"/>}
      <path d={positive?'M35 19V7m-4 4 4-4 3 4':'M35 7v12m-4-4 4 4 3-4'} strokeWidth="2.5"/>
    </>:kind==='telescope'||kind==='jibExt'?<>
      <path d="M3 15h16v8H3z" fill="currentColor" strokeWidth="1.5"/>
      <path d="M20 17h8v4h-8zM29 18h8v2h-8z" fill="currentColor" strokeWidth="1.2"/>
      <path d={side} strokeWidth="2.6"/>
      {kind==='jibExt'&&<path d="m4 13 4-6 9 3" strokeWidth="2"/>}
    </>:<>
      <path d="M5 8h29v5H5zM13 14v9m-6 2h12M27 14v9m-6 2h12" strokeWidth="3"/>
      <path d={positive?'M19 5v15m-3-4 3 4 3-4':'M19 20V5m-3 4 3-4 3 4'} strokeWidth="2.2"/>
    </>}
  </svg>
 }
}
const functions=[
 {name:'Okretnica',channel:'slew',up:'Levo',down:'Desno',a:-1,b:1,upIcon:hydraulicIcon('slew',false),downIcon:hydraulicIcon('slew',true)},
 {name:'1. cilindar',channel:'main',up:'Podigni',down:'Spusti',a:1,b:-1,upIcon:hydraulicIcon('main',true),downIcon:hydraulicIcon('main',false)},
 {name:'2. cilindar',channel:'elbow',up:'Podigni',down:'Spusti',a:1,b:-1,upIcon:hydraulicIcon('elbow',true),downIcon:hydraulicIcon('elbow',false)},
 {name:'Teleskop',channel:'extension',up:'Izvuci',down:'Uvuci',a:1,b:-1,upIcon:hydraulicIcon('telescope',true),downIcon:hydraulicIcon('telescope',false)},
 {name:'Džib cilindar',channel:'flyAngle',up:'Podigni',down:'Spusti',a:1,b:-1,upIcon:hydraulicIcon('jib',true),downIcon:hydraulicIcon('jib',false)},
 {name:'Džib teleskop',channel:'flyExt',up:'Izvuci',down:'Uvuci',a:1,b:-1,upIcon:hydraulicIcon('jibExt',true),downIcon:hydraulicIcon('jibExt',false)},
 {name:'Rotator',channel:'rotator',up:'Levo',down:'Desno',a:-1,b:1,upIcon:hydraulicIcon('rotator',false),downIcon:hydraulicIcon('rotator',true)}
]
const SupportOut=hydraulicIcon('support',true),SupportIn=hydraulicIcon('support',false)
const cameras=[['orbit','360°','Slobodna kamera'],['operator','Kabina','Kamera operatera'],['hook','Kuka','Kamera priključka'],['top','Odozgo','Kamera odozgo']]
const supportNames=['Prednji levi','Prednji desni','Zadnji levi','Zadnji desni']
// Each finger owns a separate channel token. Captured pointers stop their own
// movement on lift/cancel; releasing one finger never cancels another axis.
export function PhoneHold({label,title,channel,value,icon:Icon,inputsRef,pressed,setPressed}){
 const prefix='phone-'+channel+'-'+value+'-'
 const active=Object.keys(pressed).some(k=>k.startsWith(prefix)&&pressed[k])
 function start(e){
  if(e.pointerType==='mouse'&&e.button!==0)return
  e.preventDefault()
  const token=prefix+e.pointerId
  inputsRef.current[token]=[channel,value]
  setPressed(old=>({...old,[token]:true}))
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
 }
 function end(e){
  const token=prefix+e.pointerId
  delete inputsRef.current[token]
  setPressed(old=>{if(!Object.hasOwn(old,token))return old;const next={...old};delete next[token];return next})
 }
 useEffect(()=>()=>{for(const key of Object.keys(inputsRef.current))if(key.startsWith(prefix))delete inputsRef.current[key]},[prefix,inputsRef])
 return <button type="button" className={'phone-hold '+(active?'held':'')} aria-label={title||label} aria-pressed={active} data-channel={channel} data-value={value} onPointerDown={start} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onContextMenu={e=>e.preventDefault()}><Icon size={34} strokeWidth={2.5}/><span>{label}</span></button>
}
function Status({on,children}){return <span className={'phone-status '+(on?'on':'')}><i/>{children}</span>}
function Action({icon:Icon,children,onClick,active=false,className='',title}){return <button type="button" title={title} aria-label={title} className={'phone-action '+(active?'selected ':'')+className} onClick={onClick}><Icon size={18} strokeWidth={2.4}/><span>{children}</span></button>}
function fmt(n,d=1){return Number(n).toFixed(d)}
export function PhoneGame({s,scene,act,inputsRef,pressed,setPressed,camera,setCam,settings,setSettings,onBack,openModal,fullscreen,clearInputs,modal}){
 const [bank,setBank]=useState('crane')
 const [showInfo,setShowInfo]=useState(false)
 const [showCamera,setShowCamera]=useState(false)
 const stable=allSupported(s)
 const controlFunctions=functions.filter(c=>(!s.mission.recovery||c.channel!=='elbow')&&(c.channel!=='rotator'||['grapple','recovery'].includes(s.tool))&&(!c.channel.startsWith('fly')||s.flyMounted))
 const holdProps={inputsRef,pressed,setPressed}
 const setMode=next=>{clearInputs();setBank(next)}
 const canJib=(s.mission.jib||s.mission.id==='practice'||s.flyMounted)&&s.tool!=='auger'&&!s.mission.recovery
 const hookLabel=s.tool==='recovery'?(s.attached?'Oslobodi auto':'Prihvati auto'):s.tool==='grapple'?(s.attached?'Oslobodi drva':'Prihvati drva'):(s.attached?'Otkači teret':'Zakači teret')
 const reset=()=>{clearInputs();act('reset');setBank('crane');setShowCamera(false);setShowInfo(false)}
 return <div className="phone-app">
  <main className="phone-workspace">
   <section className="phone-screen" aria-label="3D radilište">{scene}</section>
   <header className="phone-topbar" aria-label="Komande prikaza">
    <div className="phone-top-left">
     <button type="button" className="phone-top-button" aria-label="Nazad na zadatke" onClick={()=>{clearInputs();onBack()}}><ArrowLeft size={20}/></button>
     <Action icon={Power} title="Uključi ili isključi PTO" active={s.pto} onClick={()=>{clearInputs();act('pto')}} className="phone-pto">PTO <b>{s.pto?'ON':'OFF'}</b></Action>
     <button type="button" className={'phone-top-button '+(showCamera?'selected':'')} aria-label="Promeni kameru" onClick={()=>{clearInputs();setShowCamera(v=>!v);setShowInfo(false)}}><Camera size={20}/></button>
     <button type="button" className={'phone-top-button '+(showInfo?'selected':'')} aria-label="Informacije o zadatku" onClick={()=>{clearInputs();setShowInfo(v=>!v);setShowCamera(false)}}><Flag size={18}/></button>
    </div>
    <div className="phone-title"><strong>{s.mission.title}</strong><small>{s.mission.type} · V5.3</small></div>
    <div className="phone-top-right">
     <Action icon={Timer} title="Promeni brzinu" onClick={()=>act('slow')} active={s.slow} className="phone-speed">{s.slow?'KOR':'GEP'}</Action>
     <button type="button" className="phone-top-button" aria-label="Ceo ekran" onClick={fullscreen}><Maximize size={19}/></button>
     <button type="button" className="phone-top-button" aria-label="Podešavanja" onClick={()=>openModal('settings')}><Settings size={19}/></button>
     <button type="button" className={'phone-stop '+(s.estop?'selected':'')} aria-label={s.estop?'Resetuj STOP':'Hitno zaustavljanje'} onClick={()=>{clearInputs();act('stop')}}>{s.estop?'RESET':'STOP'}</button>
    </div>
    {showCamera&&<div className="phone-view-pop camera-options-phone">{cameras.map(([id,name,title])=><button key={id} aria-label={title} className={id===camera?'selected':''} onClick={()=>{setCam(id);setShowCamera(false)}}>{name}</button>)}</div>}
    {showInfo&&<div className="phone-view-pop phone-job-info"><b>{s.mission.title}</b><p>{s.mission.task}</p><p>{s.mission.drill?'Dubina: 1 m':'Masa tereta: '+s.mission.mass+' kg'} · {s.mission.difficulty}</p><div className="phone-info-actions"><Action icon={settings.sound?Volume2:VolumeX} title={settings.sound?'Isključi zvuk':'Uključi zvuk'} active={settings.sound} onClick={()=>setSettings({...settings,sound:!settings.sound})}>Zvuk</Action><Action icon={CircleHelp} title="Uputstvo" onClick={()=>{setShowInfo(false);openModal('help')}}>Pomoć</Action><Action icon={RefreshCw} title="Ponovi nalog" onClick={reset}>Ponovi</Action></div></div>}
   </header>
   <div className="phone-telemetry" aria-label="Status simulacije">
    <div className="phone-statuses"><Status on={stable}>STAB</Status><Status on={s.fold==='ready'}>KRAN</Status><Status on={s.attached}>TERET</Status>{legBoxReady(s)&&<span className="phone-legbox"><i/>LEGBOX</span>}</div>
    <div className="phone-readout"><span><Target size={12}/> {s.mission.drill?'Dubina '+fmt(s.drillDepth,2)+' m':s.attached?'Cilj '+fmt(s.targetDistance,2)+' m':(s.items.length>1?'Teret '+(s.activeIndex+1)+'/'+s.items.length:'Do tereta '+fmt(s.hookDistance,2)+' m')}</span><b className={s.usage>85?'danger':''}>{fmt(s.usage,0)}% moment</b><span className="phone-time"><Clock size={12}/>{formatTime(s.elapsed)}</span></div>
   </div>
   <div className="phone-control-deck" aria-label="Daljinske komande">
    <div className="phone-notice-row"><div className={'phone-notice '+s.tone} role="status">{s.notice||foldGuide(s).label}</div><span className="phone-credit">Mihajlo Simic</span></div>
    <div className={'phone-controls '+(bank==='supports'?'support-mode':'crane-mode')}>
     {bank==='supports'?<div className="phone-support-panel" aria-label="Stabilizatori">
      <div className="phone-support-choices" aria-label="Izbor stabilizatora">{s.supports.map((v,i)=><button type="button" key={i} className={s.supportSelection===String(i)?'selected':''} aria-label={supportNames[i]} onClick={()=>{clearInputs();act('supportSelect',String(i))}}><span>{['PL','PD','ZL','ZD'][i]}</span><b>{Math.round(v*100)}%</b><i style={{width:Math.round(v*100)+'%'}}/></button>)}<button type="button" className={s.supportSelection==='all'?'selected':''} onClick={()=>{clearInputs();act('supportSelect','all')}}>SVI</button></div>
      <div className="phone-support-holds"><PhoneHold {...holdProps} title="Izvuci i spusti stabilizatore" label="Izvuci / spusti" channel="support" value={1} icon={SupportOut}/><PhoneHold {...holdProps} title="Uvuci stabilizatore" label="Uvuci" channel="support" value={-1} icon={SupportIn}/></div>
     </div>:<div className="phone-motion-bank" style={{'--phone-channels':controlFunctions.length}}>{controlFunctions.map(c=><div className="phone-axis" key={c.channel} data-axis={c.channel} data-current={c.channel==='slew'?s.yaw:c.channel==='rotator'?s.rotation:s[c.channel]}>
       <PhoneHold {...holdProps} label={c.up} title={c.name+' — '+c.up} channel={c.channel} value={c.a} icon={c.upIcon}/>
       <span className="phone-axis-name">{c.name}</span>
       <PhoneHold {...holdProps} label={c.down} title={c.name+' — '+c.down} channel={c.channel} value={c.b} icon={c.downIcon}/>
     </div>)}</div>}
     <div className="phone-aux-actions">
      <Action icon={Layers} title="Ručno sklapanje" active={s.fold==='folding'} onClick={()=>{clearInputs();act('fold')}} className="phone-fold">{s.fold==='folding'?'Prekini':s.fold==='ready'?'Sklopi':'Sklopljen'}</Action>
      {canJib&&<Action icon={Expand} title={s.flyMounted?'Demontiraj džib':'Montiraj džib'} active={s.flyMounted} onClick={()=>{clearInputs();act('flyMount')}}>{s.flyMounted?'Skini džib':'Mont. džib'}</Action>}
      {s.mission.drill?<PhoneHold {...holdProps} label="Buši" title="Bušenje rupe" channel="drill" value={1} icon={RotateCw}/>:<Action icon={Anchor} title={hookLabel} active={s.attached} onClick={()=>{clearInputs();act('hook')}} className="phone-hook">{s.attached?'Otpusti':'Teret'}</Action>}
      <Action icon={bank==='supports'?Layers:Truck} active={bank==='supports'||stable} title={bank==='supports'?'Komande krana':'Stabilizatori'} onClick={()=>setMode(bank==='supports'?'crane':'supports')} className="phone-bank-switch">{bank==='supports'?'Kran':'STAB'}</Action>
      {s.mission.id==='practice'&&<select className="phone-tool" aria-label="Priključak" value={s.tool} disabled={s.fold!=='folded'} onChange={e=>{clearInputs();act('tool',e.target.value)}}><option value="hook">Kuka</option><option value="grapple">Hvataljka</option></select>}
     </div>
    </div>
   </div>
   {s.estop&&<div className="phone-screen-alert"><ShieldAlert size={27}/><b>{s.tipped?'PREVRTANJE KRANA':'STOP AKTIVIRAN'}</b><button type="button" onClick={()=>{clearInputs();s.tipped?reset():act('stop')}}>{s.tipped?'Ponovi nalog':'Resetuj STOP'}</button></div>}
  </main>
  {modal}
 </div>
}
