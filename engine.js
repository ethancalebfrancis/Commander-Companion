(function(root){
const events={land:'Land entered',creature:'Creature entered',artifact:'Artifact entered',cast:'Spell cast',attack:'Attack declared',damage:'Combat damage dealt',death:'Creature died',sacrifice:'Permanent sacrificed',draw:'Card drawn',counter:'Counter placed',upkeep:'Upkeep began',end:'End step began',combat:'Combat began'};
function parseDeck(text){let commander=false;return text.split(/\r?\n/).flatMap(line=>{line=line.trim();if(/^\/\/\s*commander|^commander:?$/i.test(line)){commander=true;return []}if(/^\/\/|^(deck|mainboard|sideboard|maybeboard):?$/i.test(line)){commander=false;return []}if(!line)return [];let m=line.match(/^(\d+)\s*x?\s+(.+)$/i);let name=(m?m[2]:line).replace(/\s+\([A-Z0-9]+\)\s+\S+.*$/i,'').replace(/\s+\*[^*]+\*$/,'').trim();return [{name,count:m?Number(m[1]):1,commander}]})}
const patterns={land:/\bland\b.*\benters\b/i,creature:/\bcreature\b.*\benters\b/i,artifact:/\bartifact\b.*\benters\b/i,cast:/\bcasts?\b/i,attack:/\battacks?\b/i,damage:/combat damage/i,death:/\bdies\b|\bcreatures die\b/i,sacrifice:/\bsacrifices?\b/i,draw:/\bdraws?\b/i,counter:/counters?.*\b(put|placed)\b|\bput\b.*counters?/i,upkeep:/beginning of .*upkeep/i,end:/beginning of .*end step/i,combat:/beginning of combat/i};
function clauses(card){return (card.oracle_text||'').split('\n').map(x=>x.replace(/^[^—\n]+ — (?=When|At)/i,'')).filter(x=>/^(when(?:ever)?|at)\b/i.test(x.trim()))}
function candidates(board,event){return board.flatMap(c=>clauses(c).filter(t=>patterns[event]?.test(t.split(',')[0])).map(t=>({source:c.name,text:t})))}
function profile(cards){let text=cards.map(c=>c.oracle_text||'').join('\n');let defs=[['Landfall',/landfall|land.*enters/gi,'Develop mana and landfall payoffs before spending extra land drops.'],['Tokens',/create.*token/gi,'Establish token payoffs before producing expendable bodies.'],['Counters',/\+1\/\+1 counter|proliferate/gi,'Sequence counter multipliers before adding counters.'],['Superfriends',/loyalty|planeswalker|proliferate/gi,'Protect planeswalkers and check loyalty abilities each main phase.'],['Ninjutsu',/ninjutsu/gi,'Prioritize cheap evasive attackers; check unblocked attackers before damage.'],['Polymorph',/reveal.*until.*creature|exile.*until.*creature/gi,'Preserve expendable creatures and check remaining library targets.'],['Sacrifice',/sacrifice/gi,'Establish payoffs and sacrifice outlets before spending resources.'],['Coin flips',/flip a coin/gi,'Find flip modifiers and payoffs before repeated flips.']];return defs.map(([name,re,tip])=>({name,score:(text.match(re)||[]).length,tip})).filter(x=>x.score).sort((a,b)=>b.score-a.score)}
function checks(board,event){
 const results=[];
 for(const card of board)for(const t of clauses(card)){
 const c=t.split(',')[0],own=event.controller==='you',active=event.active==='you';
 if(!patterns[event.kind]?.test(c))continue;
 if(/(?:land|creature|artifact|permanent) you control|you (?:cast|draw|sacrifice)/i.test(c)&&!own)continue;
 if(/beginning of your (?:upkeep|end step|combat)/i.test(c)&&!active)continue;
 const known=event.kind==='land'&&own&&/^Whenever a land you control enters(?: the battlefield)?$/i.test(c);
 const copies=known?1+board.filter(x=>x.name==='Ancient Greenwarden').length:1;
 for(let i=0;i<copies;i++)results.push({source:card.name,sourceId:card.instanceId,text:t,kind:known?'supported':'review',extra:i>0,zimone:known&&card.name==='Zimone, Mystery Unraveler'});
 }return results;
}
function resolutionHint(p,g){return !p.zimone||p.done?'':(g.resolutions?.[p.sourceId]||0)?'If resolved now: you may turn a permanent you control face up.':'If resolved now: manifest dread.'}
function resolve(p,g,choice){if(p.done)return false;p.done=true;p.outcome=choice;p.resolvedTurn=g.turn;if(p.zimone&&choice==='resolved'){g.resolutions??={};g.resolutions[p.sourceId]=(g.resolutions[p.sourceId]||0)+1}return true}
function flipCoins(thumbs=0,rng=Math.random){if(!Number.isInteger(thumbs)||thumbs<0||thumbs>8)throw Error('Use 0–8 Thumb effects');return Array.from({length:2**thumbs},()=>rng()<0.5?'Heads':'Tails')}
function coinOutcome(faces,chosen,call){if(!faces.includes(chosen))throw Error('Choose a flipped face');return call==='Heads'||call==='Tails'?(chosen===call?'Win':'Loss'):'Uncalled'}
function changeCounter(permanent,name,delta){permanent.counters??={};if(!Object.hasOwn(permanent.counters,name))Object.defineProperty(permanent.counters,name,{value:0,writable:true,enumerable:true,configurable:true});permanent.counters[name]=Math.max(0,permanent.counters[name]+delta);return permanent.counters[name]}
function moveZone(g,cardIndex,from,to){const zones=['hand','graveyard','exile','command','untracked'];if(!zones.includes(from)||!zones.includes(to)||from===to)throw Error('Invalid zone move');g.zones??=[];if(from!=='untracked'){let i=g.zones.findIndex(x=>x.index===cardIndex&&x.zone===from);if(i<0)return false;g.zones.splice(i,1)}if(to!=='untracked')g.zones.push({index:cardIndex,zone:to});return true}
function manaChange(g,color,delta){if(!['W','U','B','R','G','C'].includes(color)||!Number.isSafeInteger(delta))throw Error('Invalid mana adjustment');g.mana??={};g.mana[color]=Math.max(0,(g.mana[color]||0)+delta);return g.mana[color]}
function activated(card){return (card.oracle_text||'').split('\n').filter(t=>/^[^:]+:\s*\S/.test(t)&&!/^when|^at the/i.test(t))}
function rollDie(sides,rng=Math.random){if(![4,6,8,10,12,20,100].includes(sides))throw Error('Unsupported die');return 1+Math.floor(rng()*sides)}
function boardCard(b,d){return b.token?{name:b.token.name,type_line:b.token.type,oracle_text:b.token.text||'',instanceId:b.id}: {...d.cards[b.index],instanceId:b.id}}
function reopen(p,g){if(!p.done)return false;if(p.zimone&&p.outcome==='resolved'&&p.resolvedTurn===g.turn){g.resolutions??={};g.resolutions[p.sourceId]=Math.max(0,(g.resolutions[p.sourceId]||0)-1)}p.done=false;delete p.outcome;delete p.resolvedTurn;return true}
root.Companion={events,parseDeck,candidates,profile,checks,resolutionHint,resolve,reopen,flipCoins,coinOutcome,changeCounter,moveZone,manaChange,activated,rollDie,boardCard};if(typeof module!=='undefined')module.exports=root.Companion;
})(typeof window==='undefined'?globalThis:window);
