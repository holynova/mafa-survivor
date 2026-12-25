import {afterEach,expect,it,vi} from "vitest";
import {OriginalSounds} from "../src/sound";

afterEach(()=>vi.unstubAllGlobals());
function audio(budget?:number){
 const stored=new Map<string,string>(),requests:string[]=[],nodes:{stopped:boolean;onended:(()=>void)|null}[]=[];
 const context={state:"running",currentTime:1,destination:{},resume:async()=>{},createWaveShaper:()=>({curve:null,oversample:"none",connect(){}}),createGain:()=>({gain:{value:1},connect(){}}),decodeAudioData:async()=>({length:256,numberOfChannels:1}),
  createBufferSource:()=>{const n={stopped:false,onended:null as (()=>void)|null,buffer:{},connect(){},disconnect(){},start(){},stop(){this.stopped=true;this.onended?.();}};nodes.push(n);return n;}};
 vi.stubGlobal("window",{localStorage:{getItem:(k:string)=>stored.get(k)??null,setItem:(k:string,v:string)=>stored.set(k,v)}});
 vi.stubGlobal("AudioContext",class {constructor(){return context;}});
 const mapping:Record<string,string>={attack:"player.wav",hurt:"hurt.wav",death:"death.wav",lightning:"lightning.wav"};
 for(const kind of ["orc","zombie","spider"])for(const event of ["attack","hurt","death"])mapping[`monster:${kind}:${event}`]=`${kind}-${event}.wav`;
 for(const event of ["attack","hurt","death"])mapping[`monster:beast:${event}`]=`beast-${event}.wav`;
 mapping['monster:summonedSkeleton:death']='skeleton-death.wav';
 vi.stubGlobal("fetch",vi.fn(async(url:string)=>{requests.push(url);return url.includes("manifest.json") ? {ok:true,json:async()=>({mapping,files:Object.fromEntries(Object.values(mapping).map(f=>[f,{}]))})} : {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};}));
 return {sounds:new OriginalSounds(budget),context,stored,requests,nodes};
}
it("loads only base sounds at unlock and deduplicates chapter-specific monster audio",async()=>{
 const {sounds,requests}=audio();await sounds.unlock();expect(requests.some(p=>p.includes("orc-"))).toBe(false);
 await sounds.preloadMonsters(["orc"]);expect(requests.filter(p=>p.includes("orc-")).length).toBe(3);expect(requests.some(p=>p.includes("zombie-"))).toBe(false);
 await sounds.preloadMonsters(["orc"]);expect(requests.filter(p=>p.includes("orc-")).length).toBe(3);
});
it("stops a disabled category immediately, keeps other categories audible, and restores saved switches",async()=>{
 const {sounds,nodes,context}=audio();await sounds.unlock();await sounds.preloadMonsters(["orc"]);
 sounds.play("monster:orc:hurt");expect(sounds.playedByKey["monster:orc:hurt"]).toBe(1);
 sounds.setMonsterEnabled("hurt",false);expect(nodes[0].stopped).toBe(true);context.currentTime+=1;
 sounds.play("monster:orc:hurt");expect(sounds.playedByKey["monster:orc:hurt"]).toBe(1);
 sounds.play("monster:orc:death");expect(sounds.playedByKey["monster:orc:death"]).toBe(1);
 const restored=new OriginalSounds();expect(restored.monsters).toEqual({attack:true,hurt:false,death:true});
 sounds.setMuted(true);expect(new OriginalSounds().muted).toBe(true);context.currentTime+=1;sounds.play("monster:orc:death");expect(sounds.playedByKey["monster:orc:death"]).toBe(1);
});
it('loads friendly original voices lazily and applies the same category switches and master mute',async()=>{
 const {sounds,requests,context,nodes}=audio();await sounds.unlock();expect(requests.some(p=>p.includes('beast-'))).toBe(false);
 await sounds.preloadMonsters(['beast','summonedSkeleton']);expect(requests.filter(p=>p.includes('beast-'))).toHaveLength(3);
 sounds.play('monster:beast:attack');expect(sounds.playedByKey['monster:beast:attack']).toBe(1);
 sounds.setMonsterEnabled('attack',false);expect(nodes[0].stopped).toBe(true);context.currentTime+=1;
 sounds.play('monster:beast:attack');expect(sounds.playedByKey['monster:beast:attack']).toBe(1);
 sounds.play('monster:beast:hurt');expect(sounds.playedByKey['monster:beast:hurt']).toBe(1);nodes.at(-1)!.onended?.();
 sounds.play('monster:summonedSkeleton:death');expect(sounds.playedByKey['monster:summonedSkeleton:death']).toBe(1);
 sounds.setMonsterEnabled('death',false);expect(nodes.at(-1)!.stopped).toBe(true);
 sounds.setMuted(true);context.currentTime+=1;sounds.play('monster:beast:hurt');expect(sounds.playedByKey['monster:beast:hurt']).toBe(1);
 expect(requests.some(p=>p.includes('skeleton-attack')||p.includes('skeleton-hurt'))).toBe(false);
});
it("reserves a bounded monster mix alongside saturated spells and gives death priority over hurt",async()=>{
 const {sounds,context,nodes}=audio();await sounds.unlock();await sounds.preloadMonsters(["orc","zombie","spider"]);
 for(let i=0;i<8;i++){sounds.play("attack");context.currentTime+=.1;}
 for(const kind of ["orc","zombie","spider"])sounds.play(`monster:${kind}:hurt`);
 expect(sounds.played).toBe(11);sounds.play("monster:orc:death");expect(sounds.playedByKey["monster:orc:death"]).toBe(1);expect(nodes[8].stopped).toBe(true);
 sounds.play("hurt");expect(sounds.playedByKey.hurt).toBe(1);
});

it("evicts old chapters within the decoded budget and reloads on revisit",async()=>{
 const {sounds,requests}=audio(6*1024);await sounds.unlock();
 await sounds.preloadMonsters(["orc"]);expect(sounds.cacheMetrics.decodedBytes).toBe(6*1024);
 await sounds.preloadMonsters(["zombie"]);expect(sounds.cacheMetrics.decodedBytes).toBe(6*1024);expect(sounds.cacheMetrics.evicted).toBe(3);
 await sounds.preloadMonsters(["orc"]);expect(requests.filter(p=>p.includes("orc-")).length).toBe(6);
 sounds.play("hurt");expect(sounds.playedByKey.hurt).toBe(1);
});
it("protects active monster audio during chapter changes then releases it on completion",async()=>{
 const {sounds,nodes,requests}=audio(6*1024);await sounds.unlock();await sounds.preloadMonsters(["orc"]);
 sounds.play("monster:orc:death");await sounds.preloadMonsters(["zombie"]);
 expect(nodes[0].stopped).toBe(false);expect(sounds.cacheMetrics.decodedBytes).toBeLessThanOrEqual(6*1024);
 nodes[0].onended?.();await sounds.preloadMonsters(["spider"]);
 await sounds.preloadMonsters(["orc"]);expect(requests.filter(p=>p.includes("orc-death")).length).toBe(2);
});
it("reports protected working-set overage rather than dropping player feedback",async()=>{
 const {sounds}=audio(1024);await sounds.unlock();await sounds.preloadMonsters(["orc"]);
 expect(sounds.cacheMetrics.decodedBytes).toBe(3*1024);expect(sounds.cacheMetrics.overBudgetBytes).toBe(2*1024);
 sounds.play("death");expect(sounds.playedByKey.death).toBe(1);
});

it("reserves one encounter voice under saturation and honors the existing attack switch",async()=>{
 const {sounds,context,nodes}=audio();await sounds.unlock();await sounds.preloadMonsters(["orc","zombie","spider"]);
 for(let i=0;i<8;i++){sounds.play("attack");context.currentTime+=.1;}
 for(const kind of ["orc","zombie","spider"])sounds.play(`monster:${kind}:hurt`);
 sounds.play("encounter:orc:attack");expect(sounds.played).toBe(12);
 sounds.play("monster:orc:death");expect(nodes[11].stopped).toBe(false);
 sounds.play("encounter:zombie:attack");expect(nodes[11].stopped).toBe(true);
 sounds.setMonsterEnabled("attack",false);expect(nodes.at(-1)!.stopped).toBe(true);
 sounds.play("encounter:spider:attack");expect(sounds.playedByKey["encounter:spider:attack"]).toBeUndefined();
 sounds.setMonsterEnabled("attack",true);sounds.setMuted(true);
 context.currentTime+=1;sounds.play("encounter:orc:attack");expect(sounds.playedByKey["encounter:orc:attack"]).toBe(1);
});
it("persists independent volume controls with bounded values and preserves old switch saves",async()=>{
 const {sounds,stored}=audio();await sounds.unlock();
 sounds.setVolume("master",.7);sounds.setVolume("music",0);sounds.setVolume("combat",2);
 const restored=new OriginalSounds();expect([restored.volume,restored.musicVolume,restored.combatVolume]).toEqual([.7,0,1]);
 sounds.setVolume("master",NaN);expect(sounds.volume).toBe(.7);
 stored.set("mafa-sound-settings-v1",JSON.stringify({muted:true,monsters:{attack:false}}));
 const old=new OriginalSounds();expect(old.muted).toBe(true);expect(old.monsters.attack).toBe(false);expect(old.volume).toBe(.35);expect(old.musicVolume).toBe(.45);
});

it('defers unneeded spell downloads until play and stays silent when muted',async()=>{
 const {sounds,requests}=audio();
 sounds.setMuted(true);
 await sounds.unlock();
 await sounds.preloadMonsters(['orc']);
 expect(requests).toHaveLength(0);
 sounds.setMuted(false);
 await sounds.unlock();
 expect(requests.some(url=>url.includes('lightning.wav'))).toBe(false);
 sounds.play('lightning');
 sounds.play('lightning');
 await vi.waitFor(()=>expect(sounds.playedByKey.lightning).toBe(1));
 expect(requests.filter(url=>url.includes('lightning.wav'))).toHaveLength(1);
});
