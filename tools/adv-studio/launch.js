(() => {
  const $=id=>document.getElementById(id);
  let game,audio;
  let soundWanted=false;
  const offline=window.OfflineAssets||{};
  const start=(input, preview=false)=>{
    const story=validateScenario(input,ADV_SCHEMA);
    if(game){game.clearTimers();game.epoch++;game.stage.clear();audio.stopAll(.03)}
    const assets=Object.fromEntries(Object.entries(story.assets||{}).map(([id,url])=>[id,offline[url]||url]));
    audio=makeAudio(assets,'kishroom.phase2.audio');
    const root=makeStage($('screen'));
    game=new ADV(root,story,audio,assets);
    root.tabIndex=0;
    root.onkeydown=event=>{
      if(event.target===root&&['Enter',' '].includes(event.key)){event.preventDefault();game.next()}
    };
    mountMenu($('menu'),game,()=>game.begin(story.start,preview));
    game.begin(story.start,preview);
    if(soundWanted)game.unlock().catch(error=>game.ui.status.textContent=error.message);
  };
  window.launchADV=start;
  const mode=id=>{$('builder').hidden=id==='demo';start(DEMO,id!=='demo')};
  const enable=action('音を有効にする',async()=>{
    try{await game.unlock();soundWanted=true;enable.textContent='音声オン'}
    catch(error){game.ui.status.textContent=error.message}
  });
  $('views').append(action('車内デモ',()=>mode('demo')),action('ADV Studio',()=>mode('studio')),enable);
  createEditor({...DEMO,assets:{...STUDIO_ASSETS,...DEMO.assets}},start);
  // The reader chooses when the first timed scene begins.
  const opening=makeStage($('screen'));
  opening.querySelector('.picture').style.background='center / contain no-repeat url("'+(offline[DEMO.assets.car]||DEMO.assets.car)+'")';
  opening.querySelector('.panel').hidden=true;
  opening.querySelector('.next').textContent='デモを始める';
  opening.querySelector('.next').onclick=()=>{soundWanted=true;mode('demo');enable.textContent='音声オン'};
  enable.onclick=()=>{if(!game){soundWanted=true;mode('demo');enable.textContent='音声オン';return}game.unlock().then(()=>{soundWanted=true;enable.textContent='音声オン'}).catch(error=>game.ui.status.textContent=error.message)};
})();
