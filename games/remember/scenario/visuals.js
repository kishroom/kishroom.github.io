/* 本文を変更せず、場面ごとの画だけを指定する。 */
window.VISUALS = (() => {
  const result = {};
  for (const [id,n] of Object.entries(window.STORY.nodes)) {
    let art = n.scene;
    if (n.chapter === 1 && +id.split('-')[1] >= 36 && +id.split('-')[1] <= 41) art = 'arrival-rhd';
    if (n.chapter === 2) {
      const i = +id.split('-')[1];
      art = id.startsWith('if-') || i >= 5 ? 'car-rhd' : 'arrival-rhd';
      // 笑顔の描写は本文に残し、画は窓の外へ。
      if (!id.startsWith('if-') && ((i >= 8 && i <= 11) || (i >= 46 && i <= 60) || i === 68)) art = 'parking';
    }
    if (n.chapter === 3) {
      const i = +id.split('-')[1];
      art = 'store-woman';
      if ((i >= 7 && i <= 17) || (i >= 26 && i <= 28) || (i >= 36 && i <= 38) || i >= 55) art = 'store';
    }
    if (n.chapter === 4) art = 'car-rhd';
    if (n.chapter === 5 || n.chapter === 6) art = 'restaurant';
    if (n.chapter === 7 || n.chapter === 8) {
      const i = +id.split('-')[1];
      // 食べ始めてからは、食器の状態を固定した画を見せ続けない。
      art = n.chapter === 7 && i < 17 ? 'meal' : 'restaurant';
    }
    if (n.chapter >= 9 && n.chapter <= 12) art = 'park';
    if (n.chapter === 13) art = +id.split('-')[1] < 19 ? 'park' : 'car-dry';
    result[id] = art;
  }
  return result;
})();
window.ASSETS = window.ASSETS || Object.fromEntries([...new Set(Object.values(window.VISUALS))].map(k=>[k,'images/'+k+'.png']));
