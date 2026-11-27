window.createEditor = (fixture, start) => {
  const el=id=>document.getElementById(id);
  const clone=value=>JSON.parse(JSON.stringify(value));
  const catalog=fixture.assets;
  const values = (id,min,max) => Math.min(max, Math.max(min, Number(el(id).value)||0));
  const focus = () => ({focusX:values('focus-x',0,100),focusY:values('focus-y',0,100)});
  const move = () => ({x:values('camera-x',-25,25),y:values('camera-y',-25,25)});
  let story=clone(fixture), selected=fixture.start;
  let events=clone(story.nodes[selected].events||[]), added={},bg='car',person='test-body',counter=0;

  const presets={
    '背景を切替':()=>({type:'background',asset:bg,gallery:true}),
    '人物を配置':()=>({type:'actor',id:el('actor-id').value,image:person,face:person==='test-body'?el('expression').value:null,x:el('actor-id').value==='tsumugi'?34:68,size:90}),
    '表情・視線を変更':()=>({type:'actor',id:el('actor-id').value,face:el('expression').value}),
    '瞬き（目を閉じて開く）':()=>({type:'actor',id:el('actor-id').value,face:'test-face-closed'}),
    'ズームイン':s=>({type:'camera',zoom:1+s*.4,...focus(),...move()}),
    'ズームアウト・位置リセット':()=>({type:'camera',zoom:1,x:0,y:0}),
    '水平移動':s=>({type:'camera',zoom:1.12,...focus(),...move()}),
    '垂直移動':s=>({type:'camera',zoom:1.12,...focus(),...move()}),
    '暗転':()=>({type:'fade',opacity:1}),
    '明転':()=>({type:'fade',opacity:0}),
    'ぼかし・明るさ':s=>({type:'grade',blur:7*s,brightness:1-.35*s}),
    '色調を戻す':()=>({type:'grade'}),
    '画面振動':s=>({type:'shake',strength:8*s}),
    '会話窓を隠す':()=>({type:'window',show:false}),
    '会話窓を出す':()=>({type:'window',show:true}),
    '音を鳴らす':()=>({type:'sound',asset:el('sound').value,bus:({rain:'ambience',cabin:'cabin'})[el('sound').value]}),
    '無音':()=>({type:'sound',action:'silence'})
  };
  for(const mode of ['wide','cg','sprite','bust','close','memory','black'])presets['画面 '+mode]=()=>({type:'layout',mode});
  for(const preset of ['dawn','day','dusk','night','memory'])presets['色調 '+preset]=()=>({type:'grade',preset});
  for(const kind of ['rain','snow','drops','glimmer','none'])presets['環境 '+kind]=strength=>({type:'weather',kind,strength});
  const emotions={neutral:'無表情',smile:'微笑',happy:'笑顔',sad:'悲しみ',angry:'怒り',surprise:'驚き',puzzled:'困惑',shy:'照れ',down:'目を伏せる',away:'視線をそらす',closed:'閉眼'};
  for(const [id,label] of Object.entries(emotions))el('expression').add(new Option(label,'test-face-'+id));
  for(const key of Object.keys(presets))el('effect').add(new Option(key,key));
  for(const [id,label] of Object.entries({rain:'雨',cabin:'車内'}))el('sound').add(new Option(label,id));

  const num=(id,max)=>Math.max(0,Math.min(max,Number(el(id).value)||0));
  function packaged(rate=1, isolated=false) {
    const current=story.nodes[selected];
    story.nodes[selected]={...current,text:el('line').value,wait:Math.round(num('wait',600)*1000),events:clone(events)};
    const exported=clone(story);
    exported.assets={...catalog,...exported.assets,...added};
    if(!isolated)return validateScenario(exported,ADV_SCHEMA);
    const node=exported.nodes[selected];
    delete node.choices;delete node.routes;delete node.next;
    node.end='プレビュー完了';
    for(const key of ['wait','textAt'])if(node[key])node[key]/=rate;
    if(node.holds)for(const hold of node.holds)hold.ms/=rate;
    const adjust=items=>items?.map(e=>({...e,at:(e.at||0)/rate,ms:(e.ms||0)/rate}));
    node.events=adjust(node.events);
    exported.defaults=adjust(exported.defaults);
    exported.start=selected;
    return validateScenario(exported,ADV_SCHEMA);
  }
  function loadFields(id) {
    selected=id;
    const node=story.nodes[id];
    events=clone(node.events||[]);
    el('line').value=node.text||'';
    el('wait').value=(node.wait||0)/1000;
    const actor=el('actor-id');
    const ids=new Set(['tsumugi','b',...events.filter(e=>e.type==='actor').map(e=>e.id)]);
    actor.replaceChildren(...[...ids].map(id=>new Option(id,id)));
    update();
  }
  function rebuildPicker(){
    el('node-picker').replaceChildren(...Object.keys(story.nodes).map(id=>new Option(story.nodes[id].title||id,id)));
    el('node-picker').value=selected;
  }
  el('node-picker').onchange=()=>{packaged();loadFields(el('node-picker').value)};
  el('scenario-file').onchange=async()=>{
    try{
      const file=el('scenario-file').files[0];
      if(!file)return;
      if(file.size>32000000)throw Error('JSONは32 MBまで');
      const incoming=JSON.parse(await file.text());
      validateScenario(incoming,ADV_SCHEMA);
      story=incoming;added={};selected=story.start;rebuildPicker();loadFields(selected);
      el('edit-status').textContent='読み込みました。';
    } catch(error){el('edit-status').textContent=error.message}
  };
  function update() {
    const t=document.createElement('table');t.className='timeline';t.innerHTML='<thead><tr><th>演出</th><th>開始 秒</th><th>継続 秒</th><th></th></tr></thead>';
    const rows=t.createTBody();
    for(const [i,e] of events.entries()){
      const r=rows.insertRow();
      r.insertCell().textContent=[e.type,e.asset||e.image||e.face||e.mode||e.kind||e.preset||e.action||e.id].filter(Boolean).join(' ／ ');
      for(const field of ['at','ms']){
        const input=document.createElement('input');input.type='number';input.min=0;input.max=600;input.step=.05;input.value=(e[field]||0)/1000;
        input.setAttribute('aria-label',(i+1)+'行 '+(field==='at'?'開始':'継続')+'秒');
        input.onchange=()=>{e[field]=Math.max(0,Math.min(600,+input.value||0))*1000;el('export').value=JSON.stringify(packaged(),null,2)};
        r.insertCell().append(input);
      }
      r.insertCell().append(action('削除',()=>{events.splice(i,1);update()}));
    }
    el('timeline').replaceChildren(t);
    try {el('export').value=JSON.stringify(packaged(),null,2)}catch(error){el('edit-status').textContent=error.message}
  }
  const fileFields={ 'bg-file':'background','actor-file':'actor','face-file':'face' };
  for(const [field,kind] of Object.entries(fileFields)){
    el(field).onchange=async()=>{
      for(const file of el(field).files){
        if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8000000){el('edit-status').textContent='PNG・JPG・WebP、8 MBまで';continue}
        const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
        const id='local-'+kind+'-'+ ++counter;
        added[id]=url;
        if(kind==='background'){bg=id;el('effect').value='背景を切替'}
        if(kind==='actor'){person=id;el('effect').value='人物を配置'}
        if(kind==='face'){el('expression').add(new Option(file.name,id));el('expression').value=id;el('effect').value='表情・視線を変更'}
        el('edit-status').textContent=file.name+' を読み込みました。「タイムラインに追加」で配置します。';
      }
    };
  }
  el('add').onclick=()=>{
    const at=num('at',600)*1000,ms=num('duration',600)*1000;
    const ev={...presets[el('effect').value](num('strength',1)),at,ms};
    if(el('effect').value.startsWith('瞬き')){
      ev.ms=0;
      events.push(ev,{...ev,at:at+120,face:el('expression').value});
    }else events.push(ev);
    events.sort((a,b)=>(a.at||0)-(b.at||0));update();
  };
  el('line').oninput=el('wait').oninput=update;
  function download(){
    const uri=URL.createObjectURL(new Blob([el('export').value],{type:'application/json'}));
    const a=document.createElement('a');a.href=uri;a.download='scene.json';a.click();setTimeout(()=>URL.revokeObjectURL(uri),1500);
  }
  const statuses=el('edit-status');
  el('editor-actions').append(
    action('プレビュー再生',()=>{try{start(packaged(+el('speed').value,true),true)}catch(e){statuses.textContent=e.message}}),
    action('リセット',()=>{story=clone(fixture);added={};selected=story.start;el('speed').value='1';rebuildPicker();loadFields(selected)}),
    action('JSONコピー',async()=>{try{await navigator.clipboard.writeText(el('export').value);statuses.textContent='コピーしました'}catch{el('export').focus();el('export').select();statuses.textContent='選択した範囲をコピーしてください'}}),
    action('JSON保存',download),action('実装コードコピー',async()=>{const code='const story = '+el('export').value+';\nlaunchADV(story);';try{await navigator.clipboard.writeText(code);statuses.textContent='コードをコピーしました'}catch{el('export').value=code;el('export').select();statuses.textContent='選択範囲をコピーしてください'}}));
  rebuildPicker();loadFields(selected);
};
