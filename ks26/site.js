'use strict';
const $ = s=>document.querySelector(s);
const menu=$('#toggle'),nav=$('#nav');
function openMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.textContent=open?'CLOSE':'MENU';
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){openMenu(false);menu.focus()}
});
const film=$('#film'),control=$('#pause'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let wanted=!motion.matches&&!navigator.connection?.saveData, inView=true;
function reflect(){
 const playing=!film.paused&&!film.error;
 control.classList.toggle('on',playing);
 control.setAttribute('aria-label',playing?'映像を一時停止':'映像を再生');
}
function sync(){
 if(!wanted||document.hidden||!inView){film.pause();return}
 if(!film.hasAttribute('src'))film.src=film.dataset.src;
 film.muted=true;
 film.play()?.catch(()=>{if(film.paused)reflect()});
}
film.onplaying=film.onpause=reflect;
film.ontimeupdate=()=>{
 if(!film.duration)return;
 $('.track i').style.transform='scaleX('+film.currentTime/film.duration+')';
 $('#time').textContent=String(Math.floor(film.currentTime)).padStart(2,'0')+' / '+String(Math.round(film.duration)).padStart(2,'0');
};
film.onerror=()=>{film.hidden=true;$('.transport').hidden=true;$('.transport').style.display='none'};
control.onclick=()=>{wanted=film.paused;sync()};
control.hidden=false;
document.addEventListener('visibilitychange',sync);
motion.addEventListener('change',()=>{if(motion.matches){wanted=false;sync()}});
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe($('.hero'));
sync();

