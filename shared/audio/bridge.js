window.makeAudio = (assets, key) => {
  const audio = new KishAudio(key);
  const unlock = audio.unlock.bind(audio);
  audio.unlock = async () => {
    await unlock();
    audio.bus.cabin = audio.bus.ambience;
  };
  audio.prepare = async id => {
    const url=assets[id];
    if (!url) throw Error('音源IDがありません: '+id);
    if (!url.startsWith('data:')) return audio.load(id,url);
    const str=atob(url.split(',')[1]);
    const bytes=Uint8Array.from(str,char=>char.charCodeAt(0));
    return audio.register(id,bytes.buffer);
  };
  return audio;
};
