const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));
const json=f=>JSON.parse(fs.readFileSync(f));
const schema=json('schemas/adv-1.0.schema.json');
const demo=json('games/rain-car-demo/scenario.adv.json');
const minimal=json('docs/minimal.adv.json');
const window={};
vm.runInNewContext(fs.readFileSync('shared/adv-engine/contract.js','utf8'),{window});
for(const story of [demo,minimal])assert.equal(window.validateScenario(story,schema),story);
for(const mutant of [
 {...demo,schemaVersion:'2.0'},
 {...demo,start:'missing'},
 {...demo,assets:{...demo.assets,exfil:'https://example.com/x.jpg'}},
 {...demo,nodes:{...demo.nodes,quiet:{events:[{type:'actor',id:'test',image:'missing'}]}}},
 {...demo,nodes:{...demo.nodes,quiet:{events:[{type:'sound'}]}}}
])assert.throws(()=>window.validateScenario(mutant,schema));
class Element {
 constructor(){this.hidden=true;this.dataset={};this.children=[]}
 replaceChildren(){this.children=[]}
 append(x){this.children.push(x)}
 focus(){}
}
const m=new Map(), scene=[];
const document={createElement:()=>new Element()},Stage=class{
 constructor(){this.animations=[]}
 clear(){scene.length=0}
 apply(e){scene.push(e)}
};
const localStorage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
vm.runInNewContext(fs.readFileSync('shared/adv-engine/adv.js','utf8'),{window,document,Stage,localStorage,setTimeout,clearTimeout,performance});
const root=()=>{let cache={};return {querySelector(k){return cache[k]??=new Element()}}};
const sounds=[];
const audio={tracks:{},stopAll(){sounds.push('silence')},buffers:new Map(Object.keys(demo.assets).map(k=>[k,{}])),unlocked:true,
 play(asset,{bus}){sounds.push(bus+':'+asset);const track={ready:Promise.resolve(),stop(){sounds.push('stop:'+bus)}};this.tracks[bus]=track;return track}};
const game=new window.ADV(root(),demo,audio);
game.begin();
assert.equal(game.ui.line.textContent,'');
assert.equal(game.ui.panel.hidden,true);
assert(sounds.includes('ambience:rain')&&sounds.includes('cabin:cabin'));
game.next();
assert.equal(game.ui.panel.hidden,false);
assert.equal(game.ui.line.textContent,demo.nodes.wait.text);
assert.equal(game.ui.options.children.length,2);
assert.deepEqual(scene.filter(e=>e.type==='actor').map(e=>e.face),['test-face-neutral','test-face-closed','test-face-neutral','test-face-away','test-face-smile']);
game.ui.options.children[0].onclick();
assert.equal(game.flags.trust,1);
game.next();game.next();game.next();
assert.equal(game.id,'quiet');
assert(game.progress.endings.includes('雨が止むまで'));
assert(game.save('manual'));
const resumed=new window.ADV(root(),demo,audio);
assert(resumed.load('manual'));resumed.next();assert.equal(resumed.id,'quiet');assert.equal(resumed.flags.trust,1);
game.begin();game.next();game.ui.options.children[1].onclick();game.next();
assert(game.progress.endings.includes('帰り道'));
assert(sounds.includes('silence'));
game.clearTimers();resumed.clearTimers();
const plainGame=new window.ADV(root(),minimal,audio);
plainGame.begin();plainGame.next();plainGame.ui.options.children[0].onclick();plainGame.next();
assert.equal(plainGame.id,'quiet');plainGame.clearTimers();
for(const file of fs.readdirSync('tools/adv-studio').filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync('tools/adv-studio/'+file,'utf8'),{filename:file});
console.log('PASS: schema, invalid input, plain story, timeline skip, two ambience tracks, branch/flags, endings, save/load');
