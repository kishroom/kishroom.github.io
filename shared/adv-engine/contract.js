(() => {
  const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const dataType = value => value===null?'null':Array.isArray(value)?'array':typeof value;
  const media = /^(?:data:(?:image\/(?:png|jpeg|webp)|audio\/(?:wav|mpeg|ogg));base64,[A-Za-z0-9+/=]+)$/;
  const relative = /^(?:\.\/)?[A-Za-z0-9_-][A-Za-z0-9_./-]*$/;
  function validate(story, schema) {
    function check(value, rule, path) {
      if(rule.$ref)return check(value,schema.$defs[rule.$ref.split('/').at(-1)],path);
      if(rule.oneOf && rule.oneOf.filter(test=>!check(value,test,path)).length!==1)return path+' は許可された形式と一致しません';
      if(rule.anyOf && !rule.anyOf.some(test=>!check(value,test,path)))return path+' は許可された形式と一致しません';
      if(rule.not&&!check(value,rule.not,path))return path+' に併用できない項目があります';
      if(rule.const!==undefined&&rule.const!==value)return path+' は '+rule.const+' を指定してください';
      if(rule.enum&&!rule.enum.includes(value))return path+' は許可された値を指定してください';
      if(rule.type){
        const types=[rule.type].flat();
        if(!types.includes(dataType(value))&&!(types.includes('integer')&&Number.isInteger(value)))return path+' の型が不正です';
      }
      if(typeof value==='string'&&((rule.pattern&&!new RegExp(rule.pattern).test(value))||value.length>(rule.maxLength??Infinity)))return path+' の書式が不正です';
      if(typeof value==='number'&&(!Number.isFinite(value)||value<(rule.minimum??-Infinity)||value>(rule.maximum??Infinity)))return path+' の範囲が不正です';
      if(Array.isArray(value)&&rule.items)for(const [i,item] of value.entries()){const error=check(item,rule.items,path+'.'+i);if(error)return error}
      if(plain(value)){
        if(rule.minProperties&&Object.keys(value).length<rule.minProperties)return path+' が空です';
        for(const key of rule.required||[])if(!Object.hasOwn(value,key))return path+'.'+key+' は必須です';
        for(const [key,item] of Object.entries(value)){
          if(rule.propertyNames){const error=check(key,rule.propertyNames,path+' のキー');if(error)return error}
          if(rule.properties&&Object.hasOwn(rule.properties,key)){const error=check(item,rule.properties[key],path+'.'+key);if(error)return error}
          else if(rule.additionalProperties===false)return path+'.'+key+' は未定義の項目です';
          else if(plain(rule.additionalProperties)){const error=check(item,rule.additionalProperties,path+'.'+key);if(error)return error}
        }
      }
    }
    const failure=check(story,schema,'シナリオ');
    if(failure)throw Error(failure);
    const assets=story.assets||{};
    for(const [id,url] of Object.entries(assets))if(!media.test(url)&&(!relative.test(url)||url.split('/').includes('..')))throw Error('素材パスは同梱相対パスまたは対応する埋込データにしてください: '+id);
    const nodeCheck=id=>{if(!Object.hasOwn(story.nodes,id))throw Error('遷移先が見つかりません: '+id)};
    nodeCheck(story.start);
    for(const node of Object.values(story.nodes)){
      for(const id of [node.next,node.recall,...(node.choices||[]).map(e=>e.next),...(node.routes||[]).map(e=>e.next)])if(id)nodeCheck(id);
      for(const event of [...(story.defaults||[]),...(node.events||[])]){
        for(const field of ['asset','image','face'])if(event[field]&&!Object.hasOwn(assets,event[field]))throw Error('未登録の素材ID: '+event[field]);
      }
    }
    return story;
  }
  window.validateScenario=validate;
})();
