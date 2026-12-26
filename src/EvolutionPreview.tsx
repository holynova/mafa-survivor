import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {getSkill} from './spells';
import {previewSprite,previewTerrain} from './renderer';
import {evolutionRank,type Route} from './survivor-evolutions';
import {GamePopupClose} from './GamePopupClose';
import {charmName,project} from './evolution-offer';
import {game,type Upgrade} from './game';
import {SkillIcon} from './SurvivorHud';
import {isGraybox} from './release';

function draw(ctx:CanvasRenderingContext2D,r:Route,after:boolean,t:number){
 const {id}=r,spell=after?r.icon:undefined;
 const melee=getSkill(id).classId==='warrior',summon=id==='skeleton'||id==='beast';
 const close=melee||id==='shield'||id==='trap',x=close?200:88,y=119;
 const targets=close?[[263,122],[153,95],[215,155]]:[[252,121],[321,81],[356,150]];
 const [a,b]=targets[0];
 ctx.clearRect(0,0,440,180);previewTerrain(ctx);
 ctx.fillStyle='#0c07033d';ctx.fillRect(0,0,440,180);
 const sprite=(key:string,px:number,py:number,age=t,scale=1)=>{
  ctx.globalAlpha=key.includes('-shadow')?.4:1;
  previewSprite(ctx,key,age,px,py,scale,9,true);
  ctx.globalAlpha=1;
 };
 const fx=(key:string,px:number,py:number,delay=.3,scale=.75,fps=14)=>{
  ctx.globalCompositeOperation='lighter';
  previewSprite(ctx,key,t-delay,px,py,scale,fps,false);
  ctx.globalCompositeOperation='source-over';
 };
 const action=t<.56?'cast':'idle';
 for(const part of ['dress-1-shadow','weapon-8-shadow','dress-1','weapon-8'])sprite(part+'/'+action+'/2',x,y);
 for(const [i,[px,py]] of targets.entries()){
  const dt=t-.35-i*.2,hit=dt>0&&dt<.27&&(after||!i)&&id!=='shield';
  const push=after&&['wind','moon','roar'].includes(spell??'')?Math.min(1,Math.max(0,dt*4)):0;
  for(const part of ['orc-shadow','orc'])sprite(part+(hit?'/hurt/5':'/idle/5'),px+push*(px-x)*.55,py+push*(py-y)*.45,hit?dt:t+i*.12,close||i?1:1.2);
 }
 if(summon)sprite((id==='skeleton'?'summonedSkeleton':'beast')+'/idle/2',188,125,t,spell==='legion'?1.18:1);
 if(spell==='dragon')fx('dragonCast',x,y,0,.63);
 else if(id==='lightning')fx('lightning',a,b,.28,.64,11);
 else if(id==='shield')sprite('shield',x,y,t,.85);
 else if(id==='fireball'||id==='talisman'){
  if(t<.41)sprite(id+'/2',x+(a-x)*t/.41,y-30);
  fx(id==='fireball'?'explosion':'talismanHit',a,b,.4,after?.83:.38);
 }else if(melee)fx((id==='dash'||id==='swordsmanship'?'powerstrike':id)+'/2',x,y,.09,1);
 else if(id==='beast')fx('beastflame/2',188,125,.26,after?1.3:.8);
 else if(id!=='beam')fx(id,a,b,.21,.75,10);
 else fx('beam/2',x,y,.16);
 if(!after)return;
 if(spell==='wind'||spell==='iron'||spell==='roar')fx(spell,x,y,.46);
 if(spell==='moon'||spell==='rush'||spell==='thunder')fx(spell+'/2',spell==='thunder'?a:x,y,.4,.97);
 if(spell==='legion')fx('legion',188,125,.25);
 if(id==='firewall'||id==='firesword'||id==='powerstrike')fx('explosion',a,b,.62);
 if(id==='cleave'&&!spell)for(let i=0;i<8;i++)fx('cleave/'+i,x,y,.3+i*.06);
 targets.forEach(([px,py],i)=>{
  const delay=.3+i*.2;
  if(spell==='dragon')fx('dragon',px,py,delay,.62,16);
  if(spell==='meteor'){fx('meteorDrop',px,py,delay,.53);fx('meteor',px,py,delay+.32,.58);}
  if(spell==='curse'&&i<2)fx('curse',px,py,delay);
  if(!spell&&i&&['lightning','talisman','poison'].includes(id))fx(id==='talisman'?'talismanHit':id,px,py,delay,.55,10);
 });
}

function Rehearsal({path,after}:{path:Route;after:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const ctx=ref.current?.getContext('2d');if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now();let last=-100,frame=0;
  function paint(now:number){
   if(now-last>=(reduced?250:38)){
    last=now;draw(ctx!,path,after,reduced?.78:((now-start)/1000)%2.25);
   }
   frame=requestAnimationFrame(paint);
  }
  frame=requestAnimationFrame(paint);
  return ()=>cancelAnimationFrame(frame);
 },[path,after]);
 return isGraybox?null:<canvas aria-label="招式示意" width="440" height="180" ref={ref}/>;
}
export function EvolutionPreview({paths,choice,close}:{paths:Route[];choice?:Upgrade;close:()=>void}){
 const [index,setIndex]=useState(0),[after,setAfter]=useState(true);
 const r=paths[index],skill=getSkill(r.id);
 const need=evolutionRank(game.phase!=='lobby'&&game.survival.legacyPace);
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const dialog=ref.current!;
  dialog.showModal();
  const block=(e:KeyboardEvent)=>{if(e.code==='KeyP')e.stopImmediatePropagation();};
  window.addEventListener('keydown',block,true);
  return ()=>{window.removeEventListener('keydown',block,true);dialog.close();};
 },[]);
 return createPortal(<dialog ref={ref} className="ev-preview ev-ui" aria-label="招式对照" data-pending-popup="upgrade" onCancel={close}>
  <article className="panel">
   <GamePopupClose label="关闭招式对照" onClose={close}/>
   <h2>招式对照</h2>
   {paths.length>1&&<div className="ev-options">{paths.map((p,i)=><button key={p.key} aria-pressed={i===index} onClick={()=>{setIndex(i);setAfter(true);}}>{p.recipe.name}</button>)}</div>}
   <Rehearsal path={r} after={after}/>
   <div className="ev-options">{[false,true].map(mode=><button key={String(mode)} aria-pressed={mode===after} onClick={()=>setAfter(mode)}>
    <SkillIcon id={r.id} icon={mode?r.icon:undefined}/>{mode?'进化后':'进化前'} · {mode?r.recipe.name:skill.name}</button>)}</div>
   <p>{skill.name} {need} 级 ＋ {charmName(r.recipe.charm)} ＋ 进化金箱</p>
   {choice&&<p className="ev-missing">{project(game,r,choice).verdict}</p>}
   <p>{after?r.recipe.description:skill.description}</p>
   <button className="dark" onClick={close}>返回</button>
  </article>
 </dialog>,document.body);
}
