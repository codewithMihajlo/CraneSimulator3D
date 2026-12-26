export const KEY_LAYOUT_VERSION=31
export const DEFAULT_KEYS={
 slewLeft:'Q',slewRight:'A',mainUp:'W',mainDown:'S',elbowUp:'E',elbowDown:'D',
 extOut:'R',extIn:'F',flyUp:'T',flyDown:'G',flyOut:'Y',flyIn:'H',
 rotLeft:'U',rotRight:'J',supportOut:'I',supportIn:'K',
 pto:'P',fold:'B',hook:'L',stop:'X',slow:'V',flyMount:'M',drill:'N'
}
export const BINDINGS=[
 ['slewLeft','Okretnica — levo','slew',-1],['slewRight','Okretnica — desno','slew',1],
 ['mainUp','1. cilindar — podigni','main',1],['mainDown','1. cilindar — spusti','main',-1],
 ['elbowUp','2. cilindar — podigni','elbow',1],['elbowDown','2. cilindar — spusti','elbow',-1],
 ['extOut','Teleskop — izvuci','extension',1],['extIn','Teleskop — uvuci','extension',-1],
 ['flyUp','Džib — podigni','flyAngle',1],['flyDown','Džib — spusti','flyAngle',-1],
 ['flyOut','Teleskop džiba — izvuci','flyExt',1],['flyIn','Teleskop džiba — uvuci','flyExt',-1],
 ['rotLeft','Rotator — levo','rotator',-1],['rotRight','Rotator — desno','rotator',1],
 ['supportOut','Stabilizatori — izvuci','support',1],['supportIn','Stabilizatori — uvuci','support',-1],
 ['drill','Bušač — rotacija i bušenje','drill',1],['flyMount','Montiraj / demontiraj džib'],
 ['pto','PTO'],['fold','Počni / prekini ručno sklapanje'],['hook','Prihvati / otkači teret'],['stop','STOP'],['slow','Gepard / Kornjača']
]
export const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export function remapKey(keys,id,value){
 value=value.toUpperCase()
 if(!(id in DEFAULT_KEYS)||!LETTERS.includes(value))return {...keys}
 const next={...keys}
 const existing=Object.keys(next).find(k=>k!==id&&next[k]===value)
 if(existing)next[existing]=next[id]
 next[id]=value
 return next
}
export function normalizeKeys(saved){
 let keys={...DEFAULT_KEYS}
 if(saved&&typeof saved==='object')for(const id of Object.keys(DEFAULT_KEYS))if(typeof saved[id]==='string')keys=remapKey(keys,id,saved[id])
 return keys
}
export function loadSettingsKeys(saved){
 // The requested new controller layout replaces the old bindings once. Other
 // settings and progress are preserved, and V3.1 remaps continue to persist.
 return saved?.keyLayoutVersion===KEY_LAYOUT_VERSION?normalizeKeys(saved.keys):{...DEFAULT_KEYS}
}
export function getKeyActions(keys){
 const actions={}
 for(const [id,label,chan,dir] of BINDINGS)actions[keys[id].toLowerCase()]=chan?{channel:chan,value:dir}:{action:id}
 return actions
}
