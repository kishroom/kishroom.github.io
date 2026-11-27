window.makeStage = host => {
  const root=document.createElement('div');
  root.className='stage';
  root.innerHTML='<div class="picture"><div class="world"><div class="background"></div><div class="cast"></div></div><canvas width="640" height="360" aria-hidden="true"></canvas><div class="veil"></div></div><div class="options"></div><section class="panel"><b class="speaker"></b><div class="line"></div></section><button class="next" type="button">次へ</button><div class="dialog" role="dialog" aria-label="ゲームメニュー" hidden></div><output class="status" aria-live="polite"></output>';
  host.replaceChildren(root);
  return root;
};
window.action = (label, handler) => {
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=handler;
  return button;
};
window.mountMenu = (nav, game, reset) => {
  const tell = text => game.ui.status.textContent=text;
  const showLog = () => {
    const log=document.createElement('div');
    for(const n of [...game.history,{node:game.id}]){
      const p=document.createElement('p');
      p.textContent=(game.story.nodes[n.node]?.text||'')+(n.label?' ／ '+n.label:'');log.append(p);
    }
    game.showMenu('バックログ',log);
  };
  const settings = () => {
    const form=document.createElement('div');form.className='settings';
    function control(name,min,max,value,handler){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='range';input.min=min;input.max=max;input.value=value;input.oninput=()=>handler(+input.value);
      label.append(name,input);form.append(label);
    }
    control('文字送り（0は一括）',0,120,game.prefs.speed,n=>game.prefsApply({speed:n}));
    for(const [k,title] of Object.entries({bgm:'BGM',se:'効果音・ボイス',ambience:'環境音'})){
      control(title,0,100,game.audio.settings[k]*100,n=>game.audio.volume(k,n/100));
    }
    const mute=action(game.audio.settings.mute?'消音解除':'消音',()=>{
      game.audio.mute(!game.audio.settings.mute);
      mute.textContent=game.audio.settings.mute?'消音解除':'消音';
    });
    form.append(mute,action('音声を有効にする',()=>game.unlock().then(()=>tell('音声を有効にしました')).catch(e=>tell(e.message))));
    game.showMenu('設定',form);
  };
  const collections = () => {
    const content=document.createElement('div');
    for(const [group,title] of Object.entries({cg:'CG鑑賞',scenes:'場面回想',endings:'到達した終幕'})){
      const h=document.createElement('h3');h.textContent=title;content.append(h);
      for(const id of game.progress[group]){
        if(group==='cg'){
          content.append(action(game.story.titles?.[id]||id,()=>{
            const img=new Image();img.src=game.stage.assets[id];img.alt=game.story.titles?.[id]||id;img.className='gallery';
            game.showMenu('CG鑑賞',img);
          }));
        } else if(group==='scenes')content.append(action(game.story.nodes[id]?.title||id,()=>{
          game.begin(id,true);tell('回想モード');
        }));
        else {const p=document.createElement('p');p.textContent=id;content.append(p)}
      }
    }
    game.showMenu('ギャラリー',content);
  };
  const toggle=(label,key)=>{const b=action(label,()=>{game.prefsApply({[key]:!game.prefs[key]});b.setAttribute('aria-pressed',game.prefs[key])});b.setAttribute('aria-pressed','false');return b};
  nav.replaceChildren(action('最初から',reset),action('記録',showLog),
    action('保存',()=>tell(game.save('manual')?'保存しました':'保存できませんでした')),
    action('読込',()=>{
      const menu=document.createElement('div');
      const load=slot=>{if(!game.load(slot))tell('読込できる記録がありません')};
      menu.append(action('手動保存を読む',()=>load('manual')),action('自動保存を読む',()=>load('auto')));
      game.showMenu('読込',menu);
    }),toggle('オート','auto'),toggle('既読スキップ','skip'),action('鑑賞・回想',collections),action('設定',settings));
};
