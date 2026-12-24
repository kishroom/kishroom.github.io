const soundDeck=(()=>{
 const levels=['sky','canyon','port','ice','dawn','port','canyon','ice','sky','dawn']
 const cache=new Map()
 let ctx,bus,active=false,current='',node,offset=0,origin=0,serial=0
 function load(name){
  if(!cache.has(name)){
   const ext=['title',...levels,'boss','crown','win','clear','lost'].includes(name)?'mp3':'wav'
   cache.set(name,fetch('audio/'+name+'.'+ext+'?v=verified-20261224').then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(name);console.warn(e);return null}))
  }
  return cache.get(name)
 }
 function play(buffer,v,loop=false,at=0,rate=1){
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate
  gain.gain.value=v;source.connect(gain);gain.connect(bus)
  source.start(0,at)
  return source
 }
 async function fx(name,v=.29,rate=1){
  if(!active||document.hidden)return
  const start=ctx.currentTime,b=await load(name)
  if(b&&active&&!document.hidden&&ctx.currentTime-start<.35)play(b,v,false,0,rate)
 }
 async function syncSong(){
  if(!ctx)return
  const track=state==='pause'||state==='play'?finale?'':boss?stage===9?'crown':'boss':levels[stage]:state
  const key=active&&!document.hidden&&state!=='pause'?track:''
  if(key===current)return
  if(node){
   offset=current===track?((ctx.currentTime-origin)*node.playbackRate.value)%node.buffer.duration:0
   node.stop();node=null
  }
  if(track!==syncSong.previous)offset=0
  current=key;syncSong.previous=track
  const ticket=++serial
  if(!key)return
  const b=await load(key)
  if(!b||ticket!==serial)return
  const rate=stage>=5&&levels.includes(key)?1.07+(stage-5)*.015:1
  origin=ctx.currentTime-offset/rate
  node=play(b,.67,!['clear','lost','win'].includes(key),offset,rate)
  if(levels.includes(key))load(stage===9?'crown':'boss')
 }
 function unlock(){if(active&&ctx.state!=='running')ctx.resume().catch(()=>{})}
 function toggleSound(){
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    bus=ctx.createGain();bus.connect(ctx.destination)
   }
   active=!active;unlock()
   bus.gain.value=active?1:0
   $('sound').textContent=active?'♪ ON':'♪ OFF'
   $('sound').setAttribute('aria-pressed',String(active))
   syncSong()
   if(active){fx('select');for(const n of ['launch','shot_air','shot_sea','dive','rise','impact','plane','boat','pause'])load(n)}
  }catch(e){console.warn(e);$('sound').textContent='—'}
 }
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('visibilitychange',syncSong)
 return {fx,syncSong,toggleSound}
})()
