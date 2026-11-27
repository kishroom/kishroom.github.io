(() => {
  const presets = { dawn:'sepia(.18) brightness(.92)', day:'brightness(1.08)', dusk:'sepia(.3) brightness(.8)', night:'brightness(.67) saturate(.8)', memory:'sepia(.48) saturate(.7) contrast(.9)' };
  const layers = new Set(['wide','cg','sprite','bust','close','memory','black']);
  const fit = (val, min, max, fallback) => Number.isFinite(val) ? Math.min(max, Math.max(min,val)) : fallback;
  const instant = matchMedia('(prefers-reduced-motion: reduce)');
  class Stage {
    constructor(root, assets) {
      this.root = root;
      this.assets = assets;
      this.actors = new Map();
      this.animations = new Set();
      this.world = root.querySelector('.world');
      this.background = root.querySelector('.background');
      this.cast = root.querySelector('.cast');
      this.veil = root.querySelector('.veil');
      this.weather = root.querySelector('canvas');
      this.ctx = this.weather.getContext('2d');
      this.tick = this.tick.bind(this);
    }
    image(key) {
      const url = this.assets[key];
      if (!url) throw Error('画像IDがありません: '+key);
      const el = new Image();
      el.src = url;
      el.alt = '';
      return el;
    }
    animate(el, frames, ms) {
      if (instant.matches || !ms) return;
      for(const prev of el.getAnimations())prev.cancel();
      const a = el.animate(frames,{duration:ms,easing:'ease-in-out'});
      this.animations.add(a);
      a.onfinish = a.oncancel = () => this.animations.delete(a);
    }
    clear() {
      for (const a of this.animations) a.cancel();
      this.animations.clear();
      this.background.replaceChildren();
      this.cast.replaceChildren();
      this.actors.clear();
      this.bg = null;
      this.world.style.cssText = '';
      this.veil.style.cssText = '';
      this.root.dataset.layout = 'wide';
      this.setWeather({kind:'none'});
    }
    backgroundTo(key, ms) {
      if (this.bg?.key === key) return;
      const previous = this.bg?.el;
      const el = this.image(key);
      this.background.replaceChildren(...(previous ? [previous,el] : [el]));
      this.bg = {key,el};
      if (previous && ms && !instant.matches) {
        const a = el.animate([{opacity:0},{opacity:1}],{duration:ms});
        a.onfinish = () => previous.remove();
        this.animations.add(a);
        a.finished.catch(()=>{}).finally(()=>this.animations.delete(a));
      } else previous?.remove();
    }
    actor(ev, ms) {
      if (ev.remove) {this.actors.get(ev.id)?.el.remove();this.actors.delete(ev.id);return}
      let a = this.actors.get(ev.id);
      if (!a && !ev.image) return;
      if (!a) {
        const el = document.createElement('div');
        el.className = 'actor';
        this.cast.append(el);
        a = {el};
        this.actors.set(ev.id,a);
      }
      Object.assign(a,{...ev,el:a.el});
      a.el.style.left = fit(a.x,0,100,50)+'%';
      a.el.style.bottom = fit(a.y,-50,50,0)+'%';
      a.el.style.height = fit(a.size,10,140,96)+'%';
      if (ev.image || ev.face !== undefined) {
        const previous = [...a.el.children];
        const base = this.image(a.image);
        a.el.append(base);
        if (a.face) {const face = this.image(a.face);face.className='face';a.el.append(face)}
        if (ms && !instant.matches && previous.length) {
          const incoming=[...a.el.children].slice(previous.length);
          for (const el of incoming.slice(1)) this.animate(el,[{opacity:0},{opacity:1}],ms);
          const sentinel = base.animate([{opacity:0},{opacity:1}],{duration:ms});
          this.animations.add(sentinel);
          sentinel.finished.catch(()=>{}).finally(()=>{previous.forEach(p=>p.remove());this.animations.delete(sentinel)});
        } else previous.forEach(p=>p.remove());
      }
    }
    setWeather(ev) {
      cancelAnimationFrame(this.frame);
      this.weatherType = ev.kind;
      this.weatherLevel = fit(ev.strength,0,1,.35);
      this.weatherSpeed = fit(ev.speed,.1,5,1);
      this.ctx.clearRect(0,0,this.weather.width,this.weather.height);
      if (['rain','snow','drops','glimmer'].includes(ev.kind) && this.weatherLevel) this.tick(0);
    }
    tick(time) {
      const c=this.ctx,w=this.weather.width,h=this.weather.height,t=time*.001*this.weatherSpeed;
      c.clearRect(0,0,w,h);
      const kind=this.weatherType,count=Math.ceil(this.weatherLevel*105);
      for (let i=0;i<count;i++) {
        const x=(i*173.179+(instant.matches?0:t)*(kind==='rain'?24:6))%w;
        const y=(i*79.316+(instant.matches?0:t)*(kind==='rain'?210:kind==='drops'?12:25))%h;
        c.beginPath();
        if(kind==='rain'){c.strokeStyle='rgba(199,219,239,.28)';c.moveTo(x,y);c.lineTo(x-4,y-13);c.stroke();continue}
        c.fillStyle=kind==='glimmer' ? 'rgba(251,224,157,'+(.06+.12*Math.sin(t+i)**2)+')' : kind==='drops'?'rgba(209,233,244,.14)':'rgba(239,244,252,.53)';
        c.ellipse(x,y,kind==='glimmer'?6:1.5,kind==='drops'?5:kind==='glimmer'?6:1.5,0,0,7);
        c.fill();
      }
      if(!instant.matches)this.frame=requestAnimationFrame(this.tick);
    }
    apply(ev, ms) {
      switch(ev.type) {
        case 'background': this.backgroundTo(ev.asset,ms); break;
        case 'layout': if(layers.has(ev.mode)) this.root.dataset.layout=ev.mode; break;
        case 'actor': this.actor(ev,ms); break;
        case 'camera': {
          const prev=this.world.style.transform||'none',x=fit(ev.x,-25,25,0),y=fit(ev.y,-25,25,0),z=fit(ev.zoom,1,2.4,1);
          this.world.style.transformOrigin=fit(ev.focusX,0,100,50)+'% '+fit(ev.focusY,0,100,50)+'%';
          this.world.style.transform='translate('+x+'%,'+y+'%) scale('+z+')';
          this.animate(this.world,[{transform:prev},{transform:this.world.style.transform}],ms);break;
        }
        case 'grade': {
          const prev=this.world.style.filter||'none';
          this.world.style.filter=(presets[ev.preset]||'brightness(1)')+' brightness('+fit(ev.brightness,0,2,1)+') blur('+fit(ev.blur,0,12,0)+'px) saturate('+fit(ev.saturation,0,2,1)+')';
          this.animate(this.world,[{filter:prev},{filter:this.world.style.filter}],ms);break;
        }
        case 'fade': {
          const prev=this.veil.style.opacity||'0';
          this.veil.style.opacity=fit(ev.opacity,0,1,0);
          this.animate(this.veil,[{opacity:prev},{opacity:this.veil.style.opacity}],ms);break;
        }
        case 'shake': {
          const x=fit(ev.strength,0,8,2);
          this.animate(this.cast.parentElement.parentElement,[0,-x,x,-x/2,0].map(n=>({translate:n+'px 0'})),ms);break;
        }
        case 'weather': this.setWeather(ev);break;
      }
    }
  }
  window.Stage = Stage;
})();
