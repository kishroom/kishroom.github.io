(() => {
  const copy = value => JSON.parse(JSON.stringify(value));
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); return true; }
    catch { return false; }
  };
  const allowed = (condition, values) => !condition ||
    Object.entries(condition).every(([key, value]) => Object.hasOwn(values,key) && (typeof value === 'object'
      ? typeof values[key] === 'number' && (value.gte === undefined || values[key] >= value.gte) && (value.lte === undefined || values[key] <= value.lte)
      : values[key] === value));

  class ADV {
    constructor(root, story, audio, assets = story.assets) {
      this.root = root;
      this.story = story;
      this.stage = new Stage(root, assets);
      this.audio = audio;
      this.key = 'kishroom.adv.'+story.id;
      const prefs = read(this.key+'.prefs', {});
      this.prefs = {speed:Math.max(0,Math.min(120,Number(prefs.speed ?? 34)||0)),auto:false,skip:false};
      this.progress = read(this.key+'.progress',{seen:[],cg:[],scenes:[],endings:[]});
      this.ui = Object.fromEntries(['panel','line','speaker','options','next','dialog','status'].map(name=>[name,root.querySelector('.'+name)]));
      this.ui.next.onclick = () => this.next();
      this.ui.panel.onclick = event => { if (!event.target.closest('button')) this.next(); };
      this.epoch = 0;
      this.revision = 0;
      this.timers = new Set();
      this.pending = new Map();
      this.marks = new Set();
      this.history = [];
      this.flags = Object.create(null);
      this.replay = false;
      this.paused = false;
    }
    plan(fn, delay) {
      const timer = setTimeout(()=>{this.timers.delete(timer);fn()},delay);
      this.timers.add(timer);
      return timer;
    }
    clearTimers() { for(const t of this.timers)clearTimeout(t);this.timers.clear(); }
    begin(id=this.story.start, replay=false) {
      this.history=[];this.flags=Object.assign(Object.create(null),this.story.initial||{});
      this.replay=replay;this.ui.dialog.replaceChildren();this.ui.dialog.hidden=true;
      this.enter(id);
    }
    remember(group, id) {
      if (this.replay || !id || this.progress[group].includes(id)) return;
      this.progress[group].push(id);
      write(this.key+'.progress',this.progress);
    }
    snapshot() {
      return {node:this.id, flags:copy(this.flags), history:copy(this.history)};
    }
    save(slot) {
      if (this.id && !this.replay) return write(this.key+'.'+slot,this.snapshot());
      return false;
    }
    load(slot) {
      const data = read(this.key+'.'+slot,null);
      if (!data || !Object.hasOwn(this.story.nodes,data.node) || !Array.isArray(data.history) || !data.flags || typeof data.flags!=='object') return false;
      this.replay=false;this.flags=Object.assign(Object.create(null),data.flags);this.history=data.history;
      this.closeMenu();this.enter(data.node);
      return true;
    }
    prefsApply(values) {
      Object.assign(this.prefs,values);
      write(this.key+'.prefs',{speed:this.prefs.speed});
      if (this.ready && !this.paused) this.autoNext();
    }
    enter(id) {
      if (!Object.hasOwn(this.story.nodes,id)) throw Error('場面がありません: '+id);
      this.clearTimers();
      this.epoch++;
      this.revision++;
      this.id=id;
      this.ui.next.textContent='次へ';
      this.node=this.story.nodes[id];
      this.ui.status.textContent='';
      this.wasRead=this.progress.seen.includes(id);
      this.ready=false;
      this.typing=false;
      this.paused=false;
      this.queued=0;
      this.elapsed=0;
      this.stage.clear();
      this.ui.options.replaceChildren();
      this.ui.next.disabled=false;
      const carry = [...(this.story.defaults||[]),...(this.node.events||[])].filter(e=>e.type==='sound'&&e.carry&&!e.at);
      for(const bus of ['bgm','ambience','cabin']) if(!carry.some(e=>e.bus===bus&&e.asset===this.pending.get(bus)?.asset)) this.callAudio({type:'sound',action:'stop',bus,ms:100});
      for(const track of this.oneShots||[]) track.stop(.03);
      this.oneShots=new Set();
      this.markedEnd=false;
      this.events=[...(this.story.defaults||[]),...(this.node.events||[])].map((event,index)=>({...event,index,t:Math.max(0,event.at||0)})).sort((a,b)=>a.t-b.t);
      this.marks.clear();
      this.ui.panel.hidden=this.node.window===false;
      this.ui.panel.dataset.kind=this.node.kind||'narration';
      this.ui.speaker.textContent=this.node.speaker||'';
      this.ui.line.textContent='';
      this.characters=Array.from(this.node.text||'');
      this.position=0;
      this.held=false;
      this.started=performance.now();
      this.typing=this.characters.length>0;
      this.updateTimeline();
      if(this.node.textAt)this.plan(()=>this.typeNext(),this.node.textAt);
      else this.typeNext();
      if(this.wasRead&&this.prefs.skip&&!(this.node.choices||[]).length)this.complete();
      if (!this.replay) this.save('auto');
    }
    updateTimeline() {
      const elapsed=this.elapsed+(performance.now()-this.started);
      for (const ev of this.events) {
        if(!this.marks.has(ev.index)&&ev.t<=elapsed){this.marks.add(ev.index);this.apply(ev,ev.ms||0)}
      }
      if (this.marks.size<this.events.length) this.plan(()=>this.updateTimeline(),16);
      else this.finishIfReady();
    }
    typeNext() {
      let wait=0;
      const hold=(this.node.holds||[]).find(h=>h.char===this.position&&!this.held);
      if(hold){this.held=true;this.typing=true;this.plan(()=>this.typeNext(),Math.max(0,hold.ms));return}
      this.held=false;
      if (!this.prefs.speed) this.position=this.characters.length;
      else if(this.position<this.characters.length){++this.position;wait=this.prefs.speed}
      this.ui.line.textContent=this.characters.slice(0,this.position).join('');
      this.typing=this.position<this.characters.length;
      if(this.typing)this.plan(()=>this.typeNext(),wait);
      this.finishIfReady();
    }
    apply(ev, ms) {
      if (ev.type==='window') this.ui.panel.hidden=!ev.show;
      else if (ev.type==='sound') this.callAudio({...ev,ms});
      else {
        this.stage.apply(ev,ms);
        if (ev.type==='background' && ev.gallery) this.remember('cg',ev.asset);
      }
    }
    callAudio(ev) {
      if (ev.action==='silence') {this.revision++;this.pending.clear();this.audio.stopAll((ev.ms||0)/1000);return}
      if (ev.action==='stop') {this.pending.delete(ev.bus);this.audio.tracks[ev.bus]?.stop((ev.ms||0)/1000);return}
      const bus=ev.bus==='voice'?'se':ev.bus||'se';
      if (bus!=='se') {
        if(ev.carry && this.pending.get(bus)?.asset===ev.asset && (!this.audio.unlocked||this.audio.tracks[bus]))return;
        this.pending.set(bus,ev);
      }
      if (!this.audio.unlocked) return;
      const epoch=this.epoch,revision=this.revision;
      (async()=>{
        if(!this.audio.buffers.has(ev.asset))await this.audio.prepare(ev.asset);
        if(epoch!==this.epoch||revision!==this.revision||(bus!=='se'&&this.pending.get(bus)!==ev))return;
        const track=this.audio.play(ev.asset,{bus,loop:ev.loop??bus!=='se',fade:(ev.ms||0)/1000});
        if(bus==='se')this.oneShots.add(track);
        await track.ready;
      })().catch(error=>{this.ui.status.textContent=error.message});
    }
    async unlock() {
      if(this.audio.unlocked&&this.audio.ctx?.state==='running')return;
      await this.audio.unlock();
      this.audio.unlocked=true;
      const waiting=[...this.pending.values()];
      this.pending.clear();
      for (const ev of waiting) this.callAudio(ev);
    }
    complete() {
      this.clearTimers();this.queued=0;
      this.position=this.characters.length;
      this.typing=false;
      this.ui.line.textContent=this.characters.join('');
      for (const animation of this.stage.animations) if(animation.playState!=='idle')animation.finish();
      for (const ev of this.events) {
        if (this.marks.has(ev.index)) continue;
        this.marks.add(ev.index);
        if(ev.type==='sound'&&!ev.action&&(!ev.bus||ev.bus==='se'||ev.bus==='voice'))continue;
        this.apply(ev,0);
      }
      this.finishIfReady();
    }
    finishIfReady() {
      if (this.ready || this.typing || this.position<this.characters.length || this.marks.size<this.events.length || this.paused) return;
      const passed=this.elapsed+(performance.now()-this.started),min=this.node.wait||0;
      if(passed<min){if(!this.queued)this.queued=this.plan(()=>{this.queued=0;this.finishIfReady()},min-passed);return}
      this.finalize();
    }
    finalize() {
      if(this.ready)return;
      this.ready=true;
      this.remember('seen',this.id);
      this.remember('scenes',this.node.recall);
      const choices=(this.node.choices||[]).filter(choice=>allowed(choice.if,this.flags));
      for(const ch of choices){
        const btn=document.createElement('button');btn.textContent=ch.label;
        btn.onclick=()=>{if(!this.ready)return;this.ready=false;Object.assign(this.flags,ch.set||{});
          for(const [key,amount] of Object.entries(ch.add||{})){
            const current=this.flags[key];
            if(current===undefined||typeof current==='number')this.flags[key]=(current??0)+amount;
          }
          this.advance(ch.next,ch.label)};
        this.ui.options.append(btn);
      }
      this.ui.next.disabled=choices.length>0;
      if(this.node.end){this.remember('endings',this.node.end);this.ui.next.textContent='終幕';this.ui.next.disabled=true;}
      this.autoNext();
    }
    autoNext() {
      clearTimeout(this.autoTimer);this.timers.delete(this.autoTimer);
      if(!this.ready || this.paused || !this.ui.dialog.hidden || this.ui.next.disabled || this.node.end)return;
      if (this.wasRead && this.prefs.skip) this.autoTimer=this.plan(()=>this.next(),85);
      else if(this.prefs.auto) this.autoTimer=this.plan(()=>this.next(),Math.max(850,this.characters.length*40));
    }
    next() {
      if(!this.node||this.paused||!this.ui.dialog.hidden)return;
      if(!this.ready){this.complete();if(!this.ready)this.finalize();return}
      if(this.ui.next.disabled || this.node.end)return;
      const route=this.node.routes?.find(r=>allowed(r.if,this.flags));
      if(route?.next||this.node.next)this.advance(route?.next||this.node.next);
    }
    advance(next,label) {
      this.ready=false;
      this.history.push({node:this.id,label});
      this.ui.next.textContent='次へ';
      this.enter(next);
    }
    showMenu(title,content) {
      this.ui.dialog.replaceChildren();
      const h=document.createElement('h2');h.textContent=title;
      const b=document.createElement('button');b.textContent='閉じる';b.onclick=()=>this.closeMenu();
      this.ui.dialog.append(h,b,content);
      this.ui.dialog.hidden=false;
      clearTimeout(this.autoTimer);
      this.timers.delete(this.autoTimer);
      b.focus();
    }
    closeMenu(){this.ui.dialog.hidden=true;this.autoNext()}
  }
  window.ADV=ADV;
})();
