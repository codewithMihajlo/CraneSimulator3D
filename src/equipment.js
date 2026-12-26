// Visual choices intentionally preserve the simulated loader-crane geometry.
export const TRUCKS=[
 {id:'volvo',name:'Volvo FH4',year:'2016',color:0xdce4e9},
 {id:'volvo2024',name:'Volvo FH',year:'2024',color:0xcfd6df},
 {id:'actros',name:'Mercedes Actros L',year:'2025',color:0xa6b7c7},
 {id:'actrosmp4',name:'Mercedes Actros MP4',year:'2018',color:0xe2e3df},
 {id:'atego',name:'Mercedes Atego',year:'2019',color:0xdfd7cc},
 {id:'dafxf',name:'DAF XF 106',year:'2018',color:0xd4e0e5},
 {id:'dafxg',name:'DAF XG',year:'2024',color:0xd9dddf},
 {id:'renault',name:'Renault T High',year:'2024',color:0xe1e5e6},
 {id:'renaultc',name:'Renault C',year:'2021',color:0xdfd8ce},
 {id:'scania',name:'Scania R',year:'2023',color:0xc4cbd0},
 {id:'iveco',name:'Iveco S-Way',year:'2024',color:0xd5dce0},
 {id:'daf',name:'DAF LF',year:'2022',color:0xe5e3da,special:true}
]
export const CRANES=[
 {id:'ms',name:'MS',model:'MS 260',color:0x24272a},
 {id:'fassi',name:'Fassi',model:'F545RA',color:0xc42730},
 {id:'hiab',name:'Hiab',model:'X-HiPro',color:0x242629},
 {id:'palfinger',name:'Palfinger',model:'PK 53002',color:0xca252a},
 {id:'hmf',name:'HMF',model:'HMF',color:0x245fa6},
 {id:'atlas',name:'Atlas',model:'ATLAS',color:0xe57926},
 {id:'effer',name:'Effer',model:'EFFER',color:0xe8b82e},
 {id:'ferrari',name:'Ferrari',model:'FERRARI',color:0xb7232f},
 {id:'hyva',name:'HYVA',model:'Pauk',color:0x2464a9,special:true}
]
export function equipmentFor(mission,selection={}){
 if(mission?.recovery)return {truck:'daf',crane:'hyva'}
 return {truck:TRUCKS.some(t=>t.id===selection.truck)?selection.truck:'volvo',
  crane:CRANES.some(c=>!c.special&&c.id===selection.crane)?selection.crane:'ms'}
}
export const equipmentName=(list,id)=>list.find(x=>x.id===id)?.name||id
const images=import.meta.glob('./v4-art/levels/*.jpg',{eager:true,query:'?url',import:'default'})
export const levelImage=id=>images['./v4-art/levels/'+id+'.jpg']
export const heroImage=new URL('./v4-art/hero.png',import.meta.url).href
