import {useState} from 'react';
import {game} from './game';
import {ITEMS,getItem,SLOT_KEYS,SLOT_NAMES,STAT_NAMES,type Item,type Slot} from './content';
import {sellPrice} from './rules';
import {BAG_SIZE,gearSlots,setManualGear,equipFromBag,recycleFromBag,EQUIPMENT_PREFERENCES,setEquipmentPreference,toggleEquipmentLock} from './auto-equipment';
import {SurvivorArt} from './SurvivorArt';
import {primaryRange} from './equipment';

const labels={offense:'输出',survival:'生存',summon:'召唤'};
const gear=(slot:Slot)=>game.equipment[slot] ? getItem(game.equipment[slot]!.itemId) : undefined;

function EquipmentReadout({label,item,after=false}: {label:string;item:Item;after?:boolean}) {
  const stats=item.slot==='weapon'?primaryRange(game.classId,item.stats):null;
  const prefix=game.classId==='wizard'?'mc':game.classId==='warrior'?'dc':'sc';
  const values:string[]=[];
  const {stats:bonuses}=item;
  for(const key of ['dc','mc','sc','def','mdef'] as const){
    if(stats&&key===prefix)continue;
    const min=bonuses[`${key}_min`]??0,max=bonuses[`${key}_max`]??0;
    if(min||max)values.push(STAT_NAMES[`${key}_min`].replace('下限','')+' '+min+'–'+max);
  }
  for(const [key,value] of Object.entries(bonuses)){
    if(!value||/_(min|max)$/.test(key)||stats&&prefix==='mc'&&key==='mc_flat')continue;
    values.push((STAT_NAMES[key as keyof typeof STAT_NAMES]??key)+' '+(value>0?'+':'')+value);
  }
  if(stats)values.unshift(stats.label+' '+stats.min+'–'+stats.max);
  return <div className="bronze-gear-readout" data-after={after}>
    <span className="bronze-item-slot"><SurvivorArt name={item.icon}/></span>
    <div><small>{label}</small><strong>{item.name}</strong>
      <p>{values.join(' · ') || `${item.tier} 阶`}</p></div>
  </div>;
}

export function SurvivorEquipment(){
  const [slot,setSlot] = useState<Slot>('weapon');
  const [selected,select]=useState<number|null>(null);
  const {manualGear,bag}=game.survival;
  const stored=selected===null?undefined:bag[selected];
  const candidate=stored&&getItem(stored.itemId);
  const item=gear(slot);
  function inspect(index:number){
    if(index===selected){select(null);return;}
    const slots=gearSlots(getItem(bag[index].itemId));
    setSlot(slots.find(s=>!game.survival.equipmentLocks.includes(s))??slots[0]);
    select(index);
  }
  const latest=game.telemetry.equipmentFinds(game.runId).reverse().find(find=>find.slot===slot&&find.to===item?.id);
  const prior=ITEMS.find(candidate=>candidate.id===latest?.from);
  const locked=game.survival.equipmentLocks.includes(slot);
  const appearanceKey=[game.classId,gear('weapon')?.id,gear('armor')?.id].join('/');
  return <>
    <div className="survivor-tabs" aria-label="本局换装方式">
      <button aria-pressed={!manualGear} onClick={()=>setManualGear(game,false)}>自动换装</button>
      <button aria-pressed={manualGear} onClick={()=>setManualGear(game,true)}>手动换装</button>
    </div>
    <p className="gear-hint">{manualGear?'空位自动穿戴，替换件进背包。包满后新装备留在地上。':'自动换上更优装备，回收落选装备。已入包的装备保留。'}</p>
    <div className="bronze-paper-doll" aria-label="角色装备栏">
      {([SLOT_KEYS.filter((_,i)=>i%2===0),SLOT_KEYS.filter((_,i)=>i%2!==0)]).map((column,i)=>
        <div className="bronze-gear-column" key={i}>{column.map(key=>{
          const equipped=gear(key);
          return <button className="bronze-item-slot" key={key} aria-pressed={slot===key} title={SLOT_NAMES[key]}
            aria-label={`${SLOT_NAMES[key]} · ${equipped?.name??'空置'}`} onClick={()=>{setSlot(key);if(candidate&&!gearSlots(candidate).includes(key))select(null);}}>
            {equipped ? <SurvivorArt name={equipped.icon}/> : <span className="bronze-empty-slot">{SLOT_NAMES[key]}</span>}
          </button>;
        })}</div>)}
      <div className="bronze-paper-doll-figure"><SurvivorArt portrait name={appearanceKey}/></div>
    </div>
    {(manualGear||bag.length>0)&&<div className="bronze-bag" aria-label="本局背包">
      {Array.from({length:BAG_SIZE},(_,i)=>{
        const entry=bag[i]&&getItem(bag[i].itemId);
        return <button key={i} className="bronze-item-slot" disabled={!entry} aria-pressed={selected===i}
          aria-label={'背包 '+(i+1)+' · '+(entry?.name??'空置')} onClick={()=>inspect(i)}>
          {entry&&<SurvivorArt name={entry.icon}/>}
        </button>;
      })}
    </div>}
    {candidate&&stored&&selected!==null?<>
      <div className="bronze-gear-compare" data-compare={!!item}>
        {item&&<><EquipmentReadout label={SLOT_NAMES[slot]+' · 在身'} item={item}/><span className="bronze-gear-arrow">→</span></>}
        <EquipmentReadout label="背包" item={candidate} after/>
      </div>
      {gearSlots(candidate).length>1&&<div className="survivor-tabs">{gearSlots(candidate).map(s=>
        <button key={s} aria-pressed={slot===s} onClick={()=>setSlot(s)}>{SLOT_NAMES[s]}</button>)}</div>}
      <div className="survivor-tabs">
        <button className="survivor-primary" disabled={locked} onClick={()=>{if(equipFromBag(game,selected,slot))select(null);}}>
          {locked?'部位已锁定':'换上'+SLOT_NAMES[slot]}</button>
        <button onClick={()=>{if(recycleFromBag(game,selected))select(null);}}>回收 +{sellPrice(stored.paid,candidate.price)} 金</button>
      </div>
    </>:<div className="bronze-gear-compare" data-compare={!!prior}>
      {prior&&<><EquipmentReadout label="更换前" item={prior}/><span className="bronze-gear-arrow" aria-hidden="true">→</span></>}
      {item ? <EquipmentReadout label={prior?'当前穿戴':SLOT_NAMES[slot]} item={item} after={!!prior}/>
        : <p>{SLOT_NAMES[slot]}空置，拾取适合职业的装备后自动穿戴。</p>}
    </div>}
    <button className="survivor-primary" disabled={!item} aria-pressed={locked} onClick={()=>toggleEquipmentLock(game,slot)}>
      {locked?'解锁装备':'锁定装备'}
    </button>
    {!manualGear&&<details className="survivor-more">
      <summary>同阶装备偏好 · {labels[game.survival.equipmentPreference]}</summary>
      <div className="survivor-tabs" aria-label="同阶装备偏好">{EQUIPMENT_PREFERENCES.map(value=>
        <button key={value} aria-pressed={game.survival.equipmentPreference===value} onClick={()=>setEquipmentPreference(game,value)}>{labels[value]}</button>)}</div>
      <p>未锁定部位优先穿高阶，同阶按偏好比较。锁定后保留当前装备，其他掉落自动出售。</p>
    </details>}
  </>;
}
