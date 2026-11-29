/* 保存の検証はUIと独立。読込時に本文やコードを実行しない。 */
window.SaveStore = (() => {
  const prefix='kishroom-remember-v07-', nodes=window.STORY.nodes;
  function valid(d) {
    if(!d || typeof d!=='object' || !Object.hasOwn(nodes,d.current) || !Array.isArray(d.history) || d.history.length>1000 || d.history.some(k=>typeof k!=='string'||!Object.hasOwn(nodes,k)))return false;
    if(d.schema!==undefined && d.schema!==1)return false;
    return d.mode===undefined || d.mode==='branch' || d.mode==='original';
  }
  return {
    valid,
    get(slot){ const raw=localStorage.getItem(prefix+slot);if(raw===null)return null;const d=JSON.parse(raw);if(!valid(d))throw Error('invalid');return d; },
    put(slot,d){if(!valid(d))throw Error('invalid');localStorage.setItem(prefix+slot,JSON.stringify(d));},
    legacy(){const d=JSON.parse(localStorage.getItem('remember-demo-v1'));if(d&&!valid(d))throw Error('invalid');return d;},
    settings(){return JSON.parse(localStorage.getItem(prefix+'settings')||'{}');},
    setSettings(s){localStorage.setItem(prefix+'settings',JSON.stringify(s));}
  };
})();
