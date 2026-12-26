import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Check,ChevronRight,Settings,Truck,Play,Mouse,Layers,Monitor,Smartphone} from 'lucide-react'
import {MISSIONS,newGame,WORKSITES,siteForMission,siteName} from './simulation.js'
import {createScene} from './scene.js'
import {TRUCKS,CRANES,equipmentFor,equipmentName,levelImage,heroImage} from './equipment.js'

export function MainMenu({onLevels,onSettings,device='desktop',onDevice}){
 return <main className="v4-home" style={{'--hero':`url("${heroImage}")`}}>
  <div className="v4-home-brand"><Truck size={28}/> <span>CRANE SIMULATOR</span></div>
  <div className="v4-home-body">
   <h1>Crane<br/>Simulator<span>.</span></h1>
   <p>Kamionske dizalice, radni nalozi i parking servis.</p>
   <div className="mode-picker" role="group" aria-label="Način upravljanja"><button aria-pressed={device==='desktop'} className={device==='desktop'?'selected':''} onClick={()=>onDevice('desktop')}><Monitor size={22}/> Desktop</button><button aria-pressed={device==='phone'} className={device==='phone'?'selected':''} onClick={()=>onDevice('phone')}><Smartphone size={22}/> Phone</button></div>
   <div className="v4-home-buttons"><button className="v4-launch" onClick={onLevels}><Play size={21} fill="currentColor"/> Kreni na zadatke <ChevronRight size={23}/></button><button className="v4-secondary" onClick={onSettings}><Settings size={21}/> Podešavanja</button></div>
  </div>
  <footer className="v4-home-footer"><span>Autor: <strong>Mihajlo Simic</strong></span><span>V5.2</span></footer>
 </main>
}
const categories=[['all','Svi zadaci'],...WORKSITES]
const category=siteForMission
function EquipmentPreview({equipment,mission,quality,phone=false}){
 const canvas=useRef(null),viewRef=useRef(null),[error,setError]=useState(false),[viewMode,setViewMode]=useState('full')
 useEffect(()=>{
  let view,frame,last=0
  const m=mission.recovery?mission:MISSIONS[0],s=newGame(m)
  Object.assign(s,{fold:'ready',pto:true,supports:[1,1,1,1],yaw:-64,main:mission.recovery?18:27,elbow:-40,extension:mission.recovery?.45:.55})
  const options={...equipment,recovery:!!mission.recovery,preview:true}
  const prefs={quality,guides:false}
  try{
   view=createScene(canvas.current,options);viewRef.current=view;view.sync(s,'orbit',prefs,.05)
   view.setCamera([-8.8,6.8,11.4],[0,2.2,0])
   const run=t=>{if(t-last>45){view.sync(s,'orbit',prefs,.05);last=t}frame=requestAnimationFrame(run)};frame=requestAnimationFrame(run)
  }catch(e){console.error(e);setError(true)}
  return()=>{cancelAnimationFrame(frame);viewRef.current=null;view?.dispose()}
 },[equipment.truck,equipment.crane,mission.recovery,quality])
 const changeView=mode=>{setViewMode(mode);const v=viewRef.current;if(mode==='cab')v?.setCamera([-7.7,3.3,4.6],[-3.15,1.9,0]);else v?.setCamera([-8.8,6.8,11.4],[0,2.2,0])}
 return <div className="v41-preview-wrap"><div className="v4-preview"><canvas ref={canvas} aria-label="3D pregled izabranog kamiona i krana"/>{error&&<div className="v4-preview-error">3D pregled zahteva WebGL.</div>}<span><Mouse size={13}/> {phone?'Prevuci za rotaciju · zum sa dva prsta':'Prevuci za rotaciju · točkić za zum'}</span></div><div className="v41-preview-actions"><button type="button" className={viewMode==='full'?'selected':''} onClick={()=>changeView('full')}>Cela oprema</button><button type="button" className={viewMode==='cab'?'selected':''} onClick={()=>changeView('cab')}>Detalj kabine</button></div></div>
}
export function LevelMenu({selected,onSelect,selection,onEquipment,onHome,onSettings,onStart,history,settings,device='desktop'}){
 const [filter,setFilter]=useState('all')
 const mission=MISSIONS.find(m=>m.id===selected)||MISSIONS[1],equipment=equipmentFor(mission,selection)
 const complete=new Set(history.map(h=>h.id))
 const levels=MISSIONS.filter(m=>filter==='all'||category(m)===filter)
 const selectFilter=f=>{setFilter(f);if(f!=='all'&&category(mission)!==f){const first=MISSIONS.find(m=>category(m)===f);if(first)onSelect(first.id)}}
 return <main className={'v4-levels'+(device==='phone'?' phone-mode':'')}>
  <header className="v4-menu-top"><button className="v4-secondary v4-back" onClick={onHome}><ArrowLeft size={18}/> Glavni meni</button><div className="v4-menu-logo"><Truck size={24}/> Crane Simulator {device==='phone'&&<span className="mode-indicator">PHONE</span>}</div><button className="v4-secondary v4-back" onClick={onSettings}><Settings size={18}/> Podešavanja</button></header>
  <div className="v4-level-layout">
   <section className="v4-orders">
    <div className="v4-orders-head"><div><h1>Radni nalozi</h1><p>Izaberi radilište, zadatak, kamion i dizalicu.</p></div><div className="v4-done"><Check size={17}/>{MISSIONS.filter(m=>m.id!=='practice'&&complete.has(m.id)).length} / {MISSIONS.length-1} završeno</div></div>
    <nav className="v4-filters" aria-label="Izaberi radilište">{categories.map(([id,name])=><button key={id} className={filter===id?'selected':''} onClick={()=>selectFilter(id)}>{name}</button>)}</nav>
    <div className="v4-level-grid">{levels.map(m=><button key={m.id} className={'v4-level-card '+(m.id===selected?'selected':'')} onClick={()=>{onSelect(m.id);if(device==='phone'||window.innerWidth<=760)document.querySelector('.v4-setup')?.scrollIntoView({behavior:'smooth',block:'start'})}} aria-pressed={m.id===selected}><div className="v4-level-image"><img src={levelImage(m.id)} alt={m.title} loading="lazy"/>{complete.has(m.id)&&<span className="v4-completed"><Check size={15}/> Završeno</span>}{m.recovery&&<span className="v4-card-type">PAUK</span>}</div><div className="v4-level-info"><div><small>{siteName(m)}</small><span className={'difficulty '+(['Teško','Ekspert'].includes(m.difficulty)?'hard':'')}>{m.difficulty}</span></div><h3>{m.title}</h3><p>{m.task}</p></div></button>)}</div>
   </section>
   <aside className="v4-setup">
    <h2>Izabrana kombinacija</h2>
    <EquipmentPreview key={equipment.truck+equipment.crane+settings.quality} equipment={equipment} mission={mission} quality={settings.quality} phone={device==='phone'}/>
    <div className="v4-equipment-label"><span><Truck size={15}/>{equipmentName(TRUCKS,equipment.truck)}</span><span><Layers size={15}/>{equipmentName(CRANES,equipment.crane)}</span></div>
    <label className="v4-select-label">Kamion<select aria-label="Izaberi kamion" value={equipment.truck} disabled={mission.recovery} onChange={e=>onEquipment({...selection,truck:e.target.value})}>{TRUCKS.filter(t=>!mission.recovery||t.id==='daf').map(t=><option key={t.id} value={t.id}>{t.name} · {t.year}</option>)}</select></label>
    <label className="v4-select-label">Dizalica<select aria-label="Izaberi dizalicu" value={equipment.crane} disabled={mission.recovery} onChange={e=>onEquipment({...selection,crane:e.target.value})}>{CRANES.filter(c=>mission.recovery?c.special:!c.special).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    {mission.recovery?<p className="v4-setup-note">Za parking servis koristi se DAF LF sa plavim teleskopskim HYVA kranom i H-priveznicom.</p>:<p className="v4-setup-note">Izbor dizalice menja izgled, ne nosivost i komande.</p>}
    <div className="v4-selected-job"><small>{mission.type} · {siteName(mission)}</small><h3>{mission.title}</h3><p>{mission.description}</p><div><span>{mission.drill?'Dubina: 1 m':mission.mass+' kg'}</span><span>{mission.floor?mission.floor+'. sprat':mission.loads?mission.loads.length+' tereta':mission.difficulty}</span></div></div>
    <button className="v4-launch v4-start" onClick={onStart}><Play size={18} fill="currentColor"/> Pokreni zadatak <ArrowRight size={18}/></button>
   </aside>
  </div>
  <footer className="v4-level-footer">Autor: Mihajlo Simic <span>V5.2</span></footer>
 </main>
}
