/* v0.6のノード進行・文字送り・履歴モデルを継承し、保存と表示を拡張。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), S=window.STORY, N=S.nodes;
  let active=false,current=S.start,history=[],mode='branch',timer=null,typing=false,shown='',modalReturn=null,lastFocus=null;
  let prefs={speed:27,large:false,volume:.25},sound=false,storageWarning=false,art='';
  try {const p=SaveStore.settings();if([0,15,27,45].includes(p.speed))prefs.speed=p.speed;prefs.large=p.large===true;if(typeof p.volume==='number'&&p.volume>=0&&p.volume<=1)prefs.volume=p.volume;} catch {}
  function applyPrefs(){ $('game').classList.toggle('large',prefs.large);Ambience.setVolume(prefs.volume); }
  applyPrefs();
  function notice(text){$('notice').textContent=text;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('notice').textContent='',4000);}
  function stop(){clearInterval(timer);timer=null;typing=false;}
  function button(label,fn,cls=''){const b=document.createElement('button');b.textContent=label;b.className=cls;b.addEventListener('click',fn);return b;}
  function snapshot(){return {schema:1,current,history:[...history],mode,savedAt:new Date().toISOString()};}
  function autosave(){try{SaveStore.put('auto',snapshot());}catch{if(!storageWarning){storageWarning=true;notice('自動保存できません。保存メニューからファイルに書き出せます。');}}}
  function background(key){if(art===key)return;art=key;$('scene').style.backgroundImage=`url("${ASSETS[key]}")`;$('scene').dataset.art=key;}
  function finishTyping(){stop();$('line').textContent=shown;$('next').hidden=false;}
  function render(){
    active=true;stop();$('game').classList.remove('at-title');$('tools').hidden=false;$('panel').hidden=false;
    const n=N[current];background(VISUALS[current]);Ambience.setScene(n.scene);$('chapter').textContent='第 '+['','一','二','三','四','五','六','七','八','九','十','十一','十二','十三'][n.chapter]+' 話';
    $('choices').replaceChildren();$('line').scrollTop=0;$('line').textContent='';shown=n.text;$('next').hidden=true;
    $('line').setAttribute('aria-label',shown);$('game').dataset.node=current;
    if(prefs.speed===0){finishTyping();return;}
    const chars=Array.from(shown);let i=0;typing=true;
    timer=setInterval(()=>{i++;$('line').textContent=chars.slice(0,i).join('');if(i>=chars.length)finishTyping();},prefs.speed);
  }
  function go(k){history.push(current);current=k;render();autosave();}
  function advance(){
    if(!active||!$('overlay').hidden)return;
    if(typing){finishTyping();return;}
    const n=N[current];
    if(n.choices && mode==='branch'){
      if($('choices').children.length)return;
      $('next').hidden=true;
      n.choices.forEach(c=>$('choices').append(button(c.label,()=>{go(c.next);$('next').focus();})));
      $('choices').firstElementChild.focus();return;
    }
    if(n.next)go(n.next);else ending();
  }
  function menu(title,sub='',onBack=null,titleMode=false){
    if(typing)finishTyping();
    if($('overlay').hidden)lastFocus=document.activeElement;
    modalReturn=onBack;const o=$('overlay');o.replaceChildren();o.className=titleMode?'title-menu':'menu';o.hidden=false;
    const box=document.createElement('div');box.className='menu-inner';o.append(box);
    const h=document.createElement('h1');h.id='menu-title';h.textContent=title;box.append(h);
    if(sub){const p=document.createElement('p');p.className='subtitle';p.textContent=sub;box.append(p);}
    if(onBack)box.append(button('閉じる',onBack,'close'));
    requestAnimationFrame(()=>o.querySelector('button')?.focus());return box;
  }
  function close(){ $('overlay').hidden=true;modalReturn=null;if(lastFocus?.isConnected)lastFocus.focus(); }
  function start(which){current=S.start;history=[];mode=which;close();render();autosave();}
  function title(){
    active=false;stop();$('game').classList.add('at-title');$('tools').hidden=true;$('panel').hidden=true;$('choices').replaceChildren();$('chapter').textContent='';background('parking');Ambience.setScene('parking');
    const box=menu('でも、あなたは\n覚えてる','',null,true);
    const eyebrow=document.createElement('p');eyebrow.className='eyebrow';eyebrow.textContent='KISHROOM SOFT';box.prepend(eyebrow);
    const sub=document.createElement('p');sub.className='title-sub';sub.textContent='第一回 AI競作　／　CHAPPY EDITION';box.append(sub);
    const nav=document.createElement('div');nav.className='title-actions';box.append(nav);
    nav.append(button('はじめる',()=>start('branch'),'primary'),button('つづきから',()=>slots(false)),button('原作を読む',()=>start('original')),button('設定・操作',settings));
    const foot=document.createElement('p');foot.className='title-foot';foot.textContent='第1〜13話　｜　第一章完成版 1.0';box.append(foot);
  }
  function ending(){
    const box=menu('第一章　終','『でも、あなたは覚えてる』 第1〜13話\n原作・総監督　kishる\n制作　KISHROOM SOFT ／ チャッピー');
    box.append(button('記録を読む',()=>backlog(ending)),button('タイトルへ',title));
  }
  function returnToGame(){if(active)close();else title();}
  function confirmAction(titleText,fn,cancel=returnToGame){const b=menu(titleText,'',cancel);b.append(button('実行する',fn,'primary'),button('キャンセル',cancel));}
  function restore(d){if(!SaveStore.valid(d)){notice('保存データを読み込めません。');return;}current=d.current;history=[...d.history];mode=d.mode||'branch';close();render();autosave();}
  function describe(d){return '第'+N[d.current].chapter+'話　'+N[d.current].text.slice(0,32)+(d.savedAt?'\n'+new Date(d.savedAt).toLocaleString('ja-JP'):'');}
  function slots(saving){
    const box=menu(saving?'保存':'読込',saving?'今の場面を残します。':'保存した場面から再開します。',returnToGame);
    const grid=document.createElement('div');grid.className='slots';box.append(grid);
    for(const slot of saving?['1','2','3']:['auto','1','2','3','legacy']){
      let d=null,bad=false;try{d=slot==='legacy'?SaveStore.legacy():SaveStore.get(slot);}catch{bad=true;}
      if(slot==='legacy'&&!d&&!bad)continue;
      const name=slot==='auto'?'自動保存':slot==='legacy'?'旧版の保存':'保存 '+slot;
      const b=button(name+'\n'+(bad?'読めないデータ':d?describe(d):'空き'),()=>{
        if(saving){const write=()=>{try{SaveStore.put(slot,snapshot());close();notice(name+' に保存しました。');}catch{notice('ブラウザに保存できません。ファイル保存を使ってください。');}};if(d||bad)confirmAction(name+' を上書きしますか',write,()=>slots(true));else write();}
        else if(d){if(active)confirmAction('現在の進行を置き換えますか',()=>restore(d),()=>slots(false));else restore(d);}
      });b.disabled=!saving&&(!d||bad);grid.append(b);
    }
    const actions=document.createElement('div');actions.className='row';box.append(actions);
    if(active)actions.append(button('ファイルに保存',exportSave));
    actions.append(button('ファイルから読込',()=>{$('import').value='';$('import').click();}));
    const note=document.createElement('p');note.className='small';note.textContent='保存はこのブラウザ内です。別の端末・HTML版へ移すときはファイルを使います。';box.append(note);
  }
  function exportSave(){const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='remember-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('保存ファイルを書き出しました。');}
  $('import').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>1000000)throw Error();const d=JSON.parse(await f.text());if(!SaveStore.valid(d))throw Error();confirmAction('ファイルの場面から再開しますか',()=>restore(d),()=>slots(false));}catch{notice('このファイルは有効な保存データではありません。');}});
  function backlog(back=close){
    const box=menu('記録','ここまでに読んだ言葉。',back),log=document.createElement('div');log.id='log';log.tabIndex=0;
    for(const id of [...history,current]){const p=document.createElement('p');p.textContent=N[id].text;log.append(p);}
    box.append(log);requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight;});
  }
  function settings(){
    const box=menu('設定・操作','',returnToGame),form=document.createElement('div');form.className='settings-form';box.append(form);
    const label=document.createElement('label');label.textContent='文字送り';const speed=document.createElement('select');speed.id='speed';speed.setAttribute('aria-label','文字送り');for(const [v,t] of [[45,'ゆっくり'],[27,'ふつう'],[15,'はやい'],[0,'一括表示']]){const o=document.createElement('option');o.value=v;o.textContent=t;speed.append(o);}speed.value=prefs.speed;speed.onchange=()=>{prefs.speed=Number(speed.value);persist();};label.append(speed);form.append(label);
    form.append(button(prefs.large?'文字サイズ：大':'文字サイズ：標準',()=>{prefs.large=!prefs.large;persist();settings();}));
    form.append(button(sound?'雨音：ON':'雨音：OFF',async()=>{sound=!sound;if(!await Ambience.setEnabled(sound)){sound=false;notice('この環境では音を再生できません。');}settings();}));
    const volume=document.createElement('label');volume.textContent='雨音の音量';const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=prefs.volume*100;range.setAttribute('aria-label','雨音の音量');range.oninput=()=>{prefs.volume=Number(range.value)/100;persist();};volume.append(range);form.append(volume);
    form.append(button('全画面',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen();}catch{notice('この端末では横向き表示をご利用ください。');}}));
    const help=document.createElement('p');help.className='help';help.textContent='画面・次へ・Space・Enter：全文表示／次へ\nEsc：メニューを閉じる　L：記録\n「原作を読む」は選択肢なし。雨音は初期OFF。\n自動で文章は進みません。あなたの速さで。';box.append(help);
  }
  function persist(){applyPrefs();try{SaveStore.setSettings(prefs);}catch{notice('設定は今回のみ反映されます。');}}
  $('next').onclick=e=>{e.stopPropagation();advance();};$('panel').onclick=advance;$('scene').onclick=advance;
  $('back').onclick=()=>backlog();$('save').onclick=()=>slots(true);$('load').onclick=()=>slots(false);$('settings').onclick=settings;
  $('home').onclick=()=>confirmAction('タイトルに戻りますか',title);
  document.addEventListener('keydown',e=>{
    if(!e.isTrusted)return;
    if(!$('overlay').hidden){
      if(e.key==='Escape'&&modalReturn){e.preventDefault();modalReturn();}
      if(e.key==='Tab'){const items=[...$('overlay').querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]')];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
      return;
    }
    if(e.repeat)return;
    if(e.key==='Escape'){settings();return;}
    if(e.key.toLowerCase()==='l'&&active){backlog();return;}
    if(['BUTTON','INPUT','SELECT'].includes(e.target.tagName))return;
    if(e.key===' '||e.key==='Enter'){e.preventDefault();advance();}
  });
  for(const src of Object.values(ASSETS)){const img=new Image();img.src=src;img.onerror=()=>notice('画像を読めませんでした。ZIP版は全ファイルを展開してください。');}
  title();
})();
