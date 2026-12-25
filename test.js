const assert=require('node:assert/strict'),E=require('./engine.js');let d=E.parseDeck('// COMMANDER\n1 Zimone, Mystery Unraveler (DSC) 8\n// MAINBOARD\n2 Forest (M21) 274 *F*');assert.equal(d[0].name,'Zimone, Mystery Unraveler');assert.equal(d[0].commander,true);assert.equal(d[1].count,2);assert.equal(d[1].commander,false);let b=[{name:'Lotus Cobra',oracle_text:'Landfall — Whenever a land you control enters, add one mana of any color.'}];assert.equal(E.candidates(b,'land').length,1);assert.equal(E.candidates(b,'death').length,0);assert.equal(E.profile(b)[0].name,'Landfall');console.log('Engine tests passed');

const z={name:'Zimone, Mystery Unraveler',instanceId:'z',oracle_text:'Landfall — Whenever a land you control enters, manifest dread.'},w={name:'Ancient Greenwarden'},land={kind:'land',controller:'you',active:'opponent'};
assert.equal(E.checks([z,w,w],land).length,3);
assert.equal(E.checks([z,w],{...land,controller:'opponent'}).length,0);
const p=E.checks([z,w],land),g={resolutions:{}};
assert.match(E.resolutionHint(p[0],g),/manifest dread/);
E.resolve(p[0],g,'skipped');assert.match(E.resolutionHint(p[1],g),/manifest dread/);
E.resolve(p[1],g,'resolved');assert.match(E.resolutionHint({...p[0],done:false},g),/face up/);
assert.equal(E.resolve(p[1],g,'resolved'),false);
console.log('Structured checks passed');

assert.deepEqual(E.flipCoins(2,()=>0),['Heads','Heads','Heads','Heads']);assert.deepEqual(E.flipCoins(1,()=>0.9),['Tails','Tails']);assert.equal(E.coinOutcome(['Heads','Tails'],'Tails','Tails'),'Win');assert.equal(E.coinOutcome(['Heads'],'Heads','Tails'),'Loss');assert.equal(E.coinOutcome(['Heads'],'Heads','No call'),'Uncalled');assert.throws(()=>E.coinOutcome(['Heads'],'Tails','Heads'));let perm={};assert.equal(E.changeCounter(perm,'luck',3),3);assert.equal(E.changeCounter(perm,'luck',-5),0);console.log('Coin and counter tests passed');

let state={};assert.equal(E.manaChange(state,'G',3),3);assert.equal(E.manaChange(state,'G',-4),0);assert.throws(()=>E.manaChange(state,'X',1));assert.equal(E.moveZone(state,0,'untracked','hand'),true);assert.equal(E.moveZone(state,0,'hand','graveyard'),true);assert.equal(E.moveZone(state,0,'hand','exile'),false);assert.equal(E.rollDie(20,()=>0),1);assert.equal(E.rollDie(20,()=>.9999),20);assert.equal(E.activated({oracle_text:'{T}: Add {G}.\nWhenever a land enters, draw.'}).length,1);assert.equal(E.boardCard({id:'t',token:{name:'Squirrel'}},{cards:[]}).name,'Squirrel');console.log('Battlefield tools tests passed');

const S=require('./strategy.js');
const forest={name:'Forest',count:30,type_line:'Basic Land — Forest',oracle_text:'{T}: Add {G}.'};
assert.deepEqual(S.roles(forest),['Land']);
const ramp={name:'Ramp',count:4,cmc:1,type_line:'Creature',oracle_text:'{T}: Add {G}.'};
assert.ok(S.roles(ramp).includes('Ramp'));
const oracle={name:"Thassa's Oracle",count:1},consult={name:'Demonic Consultation',count:1};
assert.equal(S.comboMatches([oracle,consult]).length,1);
assert.equal(S.comboMatches([oracle]).length,0);
const commander={name:'Leader',count:1,commander:true};
assert.equal(S.sampleHand([forest,commander],()=>0.5).length,7);
assert.ok(S.sampleHand([forest,commander],()=>0.5).every(c=>!c.commander));
assert.equal(S.handReview([forest,forest,forest,ramp,ramp,ramp,ramp]).verdict,'Keep candidate — verify colors and curve');
assert.equal(S.analyze([forest,ramp]).counts.Land,30);
console.log('Deck intelligence tests passed');

assert.deepEqual(S.bottomHand([1,2,3],[1],1),[1,3]);
assert.throws(()=>S.bottomHand([1,2,3],[1,1],2));
assert.equal(S.manaCurve([forest,ramp,commander]).lands,30);
assert.equal(S.manaCurve([forest,ramp,commander]).buckets[1],4);
assert.equal(S.liveCombos([oracle,consult],[oracle],[{name:consult.name,zone:'hand'}])[0].pieces[1].locations[0],'hand');
assert.ok(S.liveAdvice([], [{name:'Seedborn Muse'}],{phase:'Untap',player:'Opponent'}).some(t=>t.title==='Seedborn Muse'));
assert.ok(!S.liveAdvice([], [{name:'Seedborn Muse'}],{phase:'Untap',player:'You'}).some(t=>t.title==='Seedborn Muse'));
console.log('Live coaching and mulligan tests passed');

let reopened={zimone:true,sourceId:'z'},rg={turn:3,resolutions:{}};E.resolve(reopened,rg,'resolved');assert.equal(rg.resolutions.z,1);assert.equal(E.reopen(reopened,rg),true);assert.equal(rg.resolutions.z,0);assert.equal(reopened.done,false);assert.equal(E.reopen(reopened,rg),false);E.resolve(reopened,rg,'skipped');E.reopen(reopened,rg);assert.equal(rg.resolutions.z,0);E.resolve(reopened,rg,'resolved');rg.turn=4;rg.resolutions={z:2};E.reopen(reopened,rg);assert.equal(rg.resolutions.z,2);console.log('Pending check reopen tests passed');

assert.equal(E.coinSeries(0,'Heads',10,true,()=>0.9).length,1);assert.equal(E.coinSeries(1,'Heads',4,true,()=>0).length,4);assert.equal(E.coinSeries(0,'Tails',5,false,()=>0).filter(r=>r.outcome==='Loss').length,5);assert.equal(E.coinChecks([{name:'Chance Encounter'},{name:'Okaun, Eye of Chaos'}],'opponent').length,1);assert.equal(E.coinChecks([{name:'Chance Encounter'},{name:'Zndrsplt, Eye of Wisdom'}]).length,2);console.log('Coin sequence tests passed');

assert.equal(E.preferredFace(['Tails','Heads'],'Heads'),'Heads');assert.equal(E.preferredFace(['Tails','Tails'],'Heads'),'Tails');assert.equal(E.preferredFace(['Heads'],'No call'),null);let seq=[0,0.9,0];assert.equal(E.coinSeries(0,'Heads',3,true,()=>seq.shift()).length,2);console.log('Automatic coin selection tests passed');

const C=require('./coach.js');
const tutorCards=[{name:'Sol Ring',count:1,type_line:'Artifact',cmc:1,oracle_text:'{T}: Add {C}{C}.'},{name:'Elf',count:1,type_line:'Creature',cmc:1,colors:['G'],oracle_text:'{T}: Add {G}.'}];
assert.equal(C.candidates(tutorCards,{},'Fabricate','mana',2).items[0].name,'Sol Ring');
assert.equal(C.candidates(tutorCards,{board:[{index:0}]},'Fabricate','mana',2).items.length,0);
assert.equal(C.candidates(tutorCards,{},'Green Sun\'s Zenith','mana',0).items.length,0);
assert.equal(C.candidates(tutorCards,{},'Green Sun\'s Zenith','mana',1).items[0].name,'Elf');
assert.equal(C.candidates(tutorCards,{},'Unsupported tutor','mana',1).supported,false);
assert.equal(C.synergies([{name:"Krark's Thumb"},{name:'Chance Encounter'}]).length,1);
assert.equal(C.nextActions([], {pending:[{done:false}]},[])[0].priority,'Now');
console.log('Intelligent coach tests passed');

const B=require('./spellbook.js');
assert.deepEqual(B.payload([{name:'Leader',count:1,commander:true},{name:'Forest',count:30}]),{commanders:[{card:'Leader',quantity:1}],main:[{card:'Forest',quantity:30}]});
const variant={id:'1-2',uses:[{card:{name:'Sol Ring'},quantity:1,zoneLocations:['B']}],produces:[{feature:{name:'Mana'}}],description:'Example'};
const found=B.normalize({results:{included:[variant]}});
assert.equal(found[0].results[0],'Mana');assert.equal(B.locations(found[0],[{name:'Sol Ring'}],[])[0].tracked[0],'Battlefield');assert.throws(()=>B.normalize({error:'bad'}));assert.deepEqual(B.normalize({included:[]}),[]);
B.scan([{name:'Forest',count:1}],async(url,opts)=>{assert.ok(url.endsWith('/find-my-combos'));assert.equal(opts.method,'POST');return {ok:true,json:async()=>({results:{included:[variant]}})}}).then(x=>{assert.equal(x.length,1);console.log('Spellbook mock scan passed')}).catch(e=>{console.error(e);process.exitCode=1});

assert.deepEqual(E.unresolvedEntries([{name:'A',missing:true},{name:'B',type_line:'Land'},{name:'C',oracle_text:'Draw a card.'},{name:'D'}]).map(x=>x.index),[0,3]);console.log('Import health tests passed');

assert.deepEqual(E.parseDeck('// COMMANDER\n1 A\n1 B\n\n1 Forest\n// SIDEBOARD\n1 Island').map(c=>[c.name,c.commander]),[['A',true],['B',true],['Forest',false]]);
assert.throws(()=>B.validate([{name:'A',count:3,commander:true},{name:'Forest',count:1}]),/Too many/);
assert.equal(B.normalize({results:{included:[{variant}]}})[0].id,'1-2');
assert.equal(B.payload([{name:'alias',canonical_name:'Actual',count:1}]).main[0].card,'Actual');
console.log('Import and scan validation tests passed');

assert.equal(B.shard('Sol Ring'),B.shard('sol ring'));
let localRow={id:'example',names:['A','B'],pieces:[{name:'A',quantity:1},{name:'B',quantity:1}],results:['Mana'],templates:[]};
assert.equal(B.matchLocal([localRow,localRow],[{name:'A',count:1},{name:'B',count:1}]).length,1);
assert.equal(B.matchLocal([localRow],[{name:'A',count:1}])[0].missing[0].name,'B');
assert.equal(B.matchLocal([localRow],[]).length,0);
let key=B.shard('A'),filename=key+'-0123456789abcdef.json';
B.localScan([{name:'A',count:1}],()=>{},async(url)=>({ok:true,json:async()=>url.endsWith('manifest.json')?{schema:1,count:1,shards:{[key]:{file:filename,bytes:100}},updated:'test'}:[localRow]})).then(r=>assert.equal(r.items.length,1)).catch(e=>{console.error(e);process.exitCode=1});
console.log('Local combo matching tests passed');

assert.equal(B.guideFor({names:["Demonic Consultation","Thassa's Oracle"]}).steps.length,4);
assert.equal(B.guideFor({names:["Demonic Consultation","Thassa's Oracle","Extra"]}),null);
assert.equal(B.setupFacts({pieces:[{name:"A",zones:["B","H"]}]} )[0].zone,'battlefield or hand');
B.sourceGuide('1-2',async(url)=>{assert.ok(url.endsWith('/variants/1-2/'));return {ok:true,json:async()=>({id:'1-2',description:'Sample instructions',easyPrerequisites:'Sample setup'})}}).then(g=>assert.equal(g.steps,'Sample instructions')).catch(e=>{console.error(e);process.exitCode=1});
console.log('Combo guide tests passed');

assert.deepEqual(E.ruleSettings({startingLife:30,commanderDamage:false}),{startingLife:30,commanderDamage:false,clearMana:true});let pq=[{id:'a'},{id:'old',done:true},{id:'b'}];assert.equal(E.reorderPending(pq,'b',-1),true);assert.deepEqual(pq.map(p=>p.id),['b','old','a']);let dg={};assert.equal(E.trackCommanderDamage(dg,'A',20),20);assert.equal(E.trackCommanderDamage(dg,'a',1),21);assert.equal(E.trackCommanderDamage(dg,'B',2),2);console.log('Gameplay preference and queue tests passed');

let gg={};E.startGuide(gg,{id:'a',names:['A'],steps:['One','Two']});assert.equal(E.advanceGuide(gg,1),false);gg.activeGuide.confirmed=true;assert.equal(E.advanceGuide(gg,1),true);assert.equal(E.advanceGuide(gg,1),true);assert.equal(E.advanceGuide(gg,1),false);assert.equal(E.repeatGuide(gg),true);assert.equal(gg.activeGuide.confirmed,false);assert.equal(gg.activeGuide.cycles,1);assert.equal(E.advanceGuide(gg,-1),false);
assert.equal(E.manaAssessment('{1}{U}',{U:1,C:1}).covered,true);assert.equal(E.manaAssessment('{C}',{U:1}).covered,false);assert.equal(E.manaAssessment('{2}{U}',{U:1,C:1}).genericShort,1);assert.equal(E.manaAssessment('{X}{G}',{G:1}).supported,false);assert.equal(E.manaAssessment('{W/U}',{W:1}).supported,false);console.log('Guided execution and mana assessment tests passed');

assert.deepEqual(E.photoMatches('Sol Ring\nLotus Cobra\nrandom text',[{name:'Sol Ring'},{name:'Lotus Cobra'},{name:'Forest'}]).map(x=>x.index),[0,1]);assert.equal(E.photoMatches('Sol Ring is a card',[{name:'Sol Ring'}]).length,0);let pg={board:[]};assert.equal(E.addPhotoReview(pg,[{name:'Sol Ring'}],[{index:0,quantity:2,tapped:true},{index:99,quantity:1}],()=>String(pg.board.length)),2);assert.equal(pg.board[1].tapped,true);assert.ok(C.commanderAdvice([{name:"Yuriko, the Tiger's Shadow",commander:true}],{player:'You',phase:'Combat'},[])[0].text.includes('ninjutsu'));console.log('Photo review and commander coaching tests passed');
