// Procedural hydraulic sound. No recordings, external files or downloads.
export class HydraulicAudio {
 constructor(){this.ctx=null;this.enabled=false;this.requested=false;this.last=null}
 async enable(){
  this.requested=true
  if(!this.ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return
   const c=this.ctx=new AC()
   this.master=c.createGain();this.master.gain.value=.60
   const compressor=c.createDynamicsCompressor();compressor.threshold.value=-18;compressor.ratio.value=4
   this.master.connect(compressor).connect(c.destination)
   const voice=(type,hz,cutoff)=>{
    const osc=c.createOscillator();osc.type=type;osc.frequency.value=hz
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff
    const gain=c.createGain();gain.gain.value=0;osc.connect(filter).connect(gain).connect(this.master);osc.start()
    return {osc,filter,gain}
   }
   this.engine=voice('triangle',46,200)
   this.engineHarmonic=voice('sawtooth',92,135)
   this.pump=voice('sawtooth',125,390)
   this.whine=voice('sine',344,700)
   const noise=c.createBuffer(1,Math.round(c.sampleRate*2),c.sampleRate),data=noise.getChannelData(0)
   let state=771
   for(let i=0;i<data.length;i++){state=(1664525*state+1013904223)>>>0;data[i]=state/2147483648-1}
   this.noise=noise
   const noiseVoice=(freq,q)=>{
    const source=c.createBufferSource();source.buffer=noise;source.loop=true
    const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
    const gain=c.createGain();gain.gain.value=0;source.connect(filter).connect(gain).connect(this.master);source.start()
    return {source,filter,gain}
   }
   this.flow=noiseVoice(580,.75)
   this.relief=noiseVoice(1700,1.4)
  }
  await this.ctx.resume()
  this.enabled=this.requested
 }
 disable(){
  this.requested=false;this.enabled=false;this.last=null
  if(this.ctx)for(const voice of [this.engine,this.engineHarmonic,this.pump,this.whine,this.flow,this.relief])voice.gain.gain.setTargetAtTime(0,this.ctx.currentTime,.06)
 }
 seatClick(){
  const c=this.ctx;if(!c||!this.enabled)return
  const t=c.currentTime,osc=c.createOscillator(),gain=c.createGain()
  osc.type='triangle';osc.frequency.setValueAtTime(520,t);osc.frequency.exponentialRampToValueAtTime(155,t+.075)
  gain.gain.setValueAtTime(.07,t);gain.gain.exponentialRampToValueAtTime(.001,t+.12)
  osc.connect(gain).connect(this.master);osc.start();osc.stop(t+.13)
  osc.onended=()=>{osc.disconnect();gain.disconnect()}
 }
 update(s){
  if(!this.enabled||!this.ctx)return
  const t=this.ctx.currentTime,pto=s.pto&&!s.estop&&!s.tipped
  const pose=[s.yaw,s.main,s.elbow,s.extension*25,s.rotation,s.flyAngle||0,(s.flyExt||0)*20,(s.drillDepth||0)*250,...s.supports.map(x=>x*40)]
  const prev=this.last,dt=prev?Math.max(.002,s.phase-prev.phase):.016
  const moving=prev&&prev.mission===s.mission&&s.phase>=prev.phase?Math.min(1,pose.reduce((sum,v,i)=>sum+Math.abs(v-prev.pose[i]),0)/dt/36):0
  const relief=pto&&!s.drillActive&&(s.active&&!moving||Boolean(s.lockReason&&s.active))
  const work=pto&&(s.active||moving>.01)
  const load=pto?Math.max(0,Math.min(1,s.pressure/245)):0
  const gain=(v,n,smooth=.09)=>v.gain.gain.setTargetAtTime(n,t,smooth)
  const freq=(v,n)=>v.osc.frequency.setTargetAtTime(n,t,.12)
  gain(this.engine,pto?(work?.11:.073):0,.14);freq(this.engine,work?53+load*7:46)
  gain(this.engineHarmonic,pto?(work?.034:.021):0);freq(this.engineHarmonic,work?106+load*14:92)
  gain(this.pump,pto?(work?.044+load*.019:.010):0);freq(this.pump,115+load*98+moving*28)
  gain(this.whine,work?(s.drillActive?.032:.015)+load*.012:0);freq(this.whine,s.drillActive?195+load*50:285+load*190+moving*80)
  this.flow.filter.frequency.setTargetAtTime((s.drillActive?240:420)+load*400+moving*240,t,.13)
  gain(this.flow,work?moving*.07+.008:0)
  gain(this.relief,relief?.055:0,.035)
  if(prev&&prev.fold==='folding'&&s.fold==='folded'&&prev.mission===s.mission) this.seatClick()
  this.last={pose,phase:s.phase,fold:s.fold,mission:s.mission}
 }
 dispose(){this.disable();this.ctx?.close();this.ctx=null}
}
