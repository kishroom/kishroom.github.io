/* 音声層。外部通信・音声ファイル不要の穏やかな雨音。音楽・声・文字音なし。 */
window.Ambience = (() => {
  let context, source, gain, enabled = false, volume = .25, scene = 'parking';
  function level() { return (['park','car-dry','restaurant'].includes(scene) ? 0 : scene === 'store' ? .04 : scene === 'car' ? .11 : .20) * volume; }
  async function update() {
    try {
      if (!enabled || document.hidden) { if(context) await context.suspend(); return true; }
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (!source) {
        const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
        const data = buffer.getChannelData(0); let last = 0;
        for(let i=0;i<data.length;i++){last = (last + Math.random()*.16-.08)*.94; data[i]=last;}
        source=context.createBufferSource(); source.buffer=buffer; source.loop=true;
        const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1800;
        gain=context.createGain();gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(context.destination);source.start();
      }
      await context.resume();gain.gain.setTargetAtTime(level(),context.currentTime,.4);return true;
    } catch { return false; }
  }
  document.addEventListener('visibilitychange',update);
  return { setScene(s){scene=s;if(gain)gain.gain.setTargetAtTime(level(),context.currentTime,.4);}, async setEnabled(v){enabled=v;return update();}, setVolume(v){volume=v;if(gain)gain.gain.setTargetAtTime(level(),context.currentTime,.1);} };
})();
