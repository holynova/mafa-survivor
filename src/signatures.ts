import type {Point} from './world';

type Element='hellfire'|'ice'|'nova'|'poison'|'explosion'|'talismanHit'|'lightning';
// [angle in degrees, distance behind, distance ahead, lateral offset, forward offset]
type Stroke=[number,number,number,number?,number?];
const strike=(name:string,color:number,magic:Element,width:number,windup:number,
  pattern:Stroke[],returning?:Stroke[])=>({name,color,magic,width,windup,pattern,returning});
const cross:Stroke[]=[[0,310,310],[90,310,310]];
const signatures:Record<string,ReturnType<typeof strike>>={
 boss:strike('狱火裂阵',0xf04414,'hellfire',112,1.12,cross),
 corpseKing:strike('寒锁囚牢',0x57b8fc,'ice',92,1.32,[[0,300,330],[0,300,330,170],[0,300,330,-170]],[[90,280,280],[90,280,280,0,178]]),
 womaLord:strike('沃玛雷扇',0xa573ff,'lightning',102,1.24,[[0,180,390],[-34,0,540,0,-180],[34,0,540,0,-180]],[[0,340,340],[65,300,300],[-65,300,300]]),
 zumaLord:strike('祭坛封门',0xf3aa27,'talismanHit',108,1.28,[[90,295,295],[0,238,240,160],[0,238,240,-160]],[[0,340,340],[90,320,320,0,150],[90,320,320,0,-150]]),
 chulong:strike('蚀骨毒牙',0x97ce32,'poison',128,1.25,[[26,365,190],[-26,365,190]],[[0,345,345],[0,325,325,200],[0,325,325,-200]]),
 whiteBoar:strike('裂地重锤',0xff9248,'explosion',158,1.42,[[90,360,360],[0,0,320]],[[0,360,360],[90,245,245]]),
 redMoon:strike('血月蛛网',0xde275e,'nova',94,1.38,[[30,335,335],[-30,335,335],[90,335,335]],[[0,340,340],[48,300,300],[-48,300,300]]),
 overlord:strike('霸刀斩阵',0xedef82,'talismanHit',124,1.24,[[43,365,365],[-43,365,365]],[[90,350,350],[90,350,350,0,195],[90,350,350,0,-195]]),
 orcWarrior:strike('截路斧',0xbd6726,'explosion',145,1.14,[[63,255,310]]),
 womaWarrior:strike('燃魂叉',0xf35f48,'hellfire',102,1.1,[[16,160,315],[-16,160,315]]),
 zumaGuard:strike('护殿重击',0xe5ad48,'talismanHit',140,1.22,[[90,275,275],[0,260,0]]),
 pincer:strike('沙刃',0xd8a03e,'talismanHit',126,1.05,[[0,215,340],[35,0,225]]),
 scorpionSnake:strike('蝎尾毒刺',0x9ec643,'poison',121,1.08,[[0,275,225],[0,150,270,-170]]),
 redBoar:strike('赤焰奔袭',0xff5421,'hellfire',160,1.1,[[0,95,430]]),
 blackBoar:strike('碎石横撞',0xb28762,'explosion',156,1.21,[[72,270,310]]),
 moonSpider:strike('月蚀',0x8c87e1,'nova',118,1.22,[[60,220,280],[-60,220,280]]),
 tianlangSpider:strike('天狼毒网',0x4cc3a3,'poison',96,1.24,[[0,280,280],[90,210,210,0,80]]),
 orcBrave:strike('破军斧',0xe77527,'hellfire',176,1.02,[[0,320,320]]),
 skeletonWarrior:strike('断骨斩',0x8fcbf8,'ice',156,1.1,[[90,300,300]]),
 womaBrave:strike('电弧双刃',0x8368ff,'nova',106,1.13,[[0,290,305],[0,245,280,168]]),
 giantBug:strike('地刺突阵',0xe5aa34,'explosion',134,1.18,[[0,135,360],[90,170,170,0,118]]),
 evilPincer:strike('铁钳合击',0xe6583c,'talismanHit',110,1.12,[[39,0,325],[-39,0,325],[0,260,0]]),
 evilSnake:strike('蛇行瘴气',0xc5d740,'poison',148,1.22,[[28,310,310],[90,240,210,0,-155]]),
 oneEyeSpider:strike('蛛丝猎网',0x65d5af,'poison',94,1.16,[[50,250,250],[-50,250,250]]),
 boss_kong:strike('血拳崩山',0xcf392c,'explosion',146,1.36,[[0,205,345],[90,235,235]]),
 boss_blood:strike('灰烬葬雷',0x75a3dd,'lightning',104,1.28,[[90,295,295],[90,265,265,0,184]]),
 boss_ox:strike('牛魔开天',0xff6724,'hellfire',118,1.22,[[0,255,360],[45,0,355,0,-125],[-45,0,355,0,-125]]),
};
export const signature=(id:string)=>signatures[id]??signatures.orcBrave;

export function strikePlan(id:string,center:Point,angle:number,follow:boolean,enraged:boolean){
 const spec=signature(id);
 const pattern:Stroke[]=follow&&enraged&&id==='boss'?[[0,310,310],[60,310,310],[120,310,310]]:
    follow&&spec.returning?spec.returning:spec.pattern;
 return pattern.map(([degrees,back,front,side=0,ahead=0])=>({
   anchor:{x:center.x+ahead*Math.cos(angle)-side*Math.sin(angle),
           y:center.y+ahead*Math.sin(angle)+side*Math.cos(angle)},
   direction:angle+degrees*Math.PI/180,back,front,
 }));
}
