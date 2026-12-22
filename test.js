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
