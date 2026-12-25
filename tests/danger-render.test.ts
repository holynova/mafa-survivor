import {expect,it} from 'vitest';
import type Phaser from 'phaser';
import {drawDanger} from '../src/danger-render';

function graphics(){
 const calls:{method:string;args:unknown[]}[]=[];
 const g=new Proxy({}, {get:(_t,key)=> (...args:unknown[])=>{
  calls.push({method:String(key),args});
  return g;
 }}) as Phaser.GameObjects.Graphics;
 return {g,calls};
}

it('uses a fill only and keeps the damage radius with reduced flash',()=>{
 const zone={id:'test',shape:'circle' as const,x:50,y:70,radius:130,progress:.5,until:1};
 for(const reduceFlash of [false,true]){
  const {g,calls}=graphics();
  drawDanger(g,zone,0,reduceFlash);
  expect(calls.map(call=>call.method)).toEqual(['fillStyle','fillCircle']);
  expect(calls[1].args).toEqual([50,70,130]);
 }
});

it('fills the same locked attack lane during the impact without a stroke',()=>{
 const {g,calls}=graphics();
 drawDanger(g,{id:'lane',shape:'lane',x:10,y:20,toX:110,toY:20,width:32,progress:1,until:1},.5);
 expect(calls.map(call=>call.method)).toEqual(['fillStyle','fillPoints']);
 expect(calls[1].args).toEqual([[{x:10,y:36},{x:110,y:36},{x:110,y:4},{x:10,y:4}],true]);
});

it('marks the true stomp radius in both flash modes, with segmented ground markers',()=>{
 for(const reduced of [false,true]){
  for(const progress of [.25,.75]){
   const {g,calls}=graphics();
   drawDanger(g,{id:'stomp',shape:'circle',x:50,y:70,radius:130,progress,until:1},0,reduced,true);
   expect(calls.some(c=>c.method==='strokeCircle'||c.method==='fillCircle')).toBe(false);
   const segments=calls.filter(c=>c.method==='fillPoints');
   expect(segments.length).toBe(16);
   for(const segment of segments){
    const [left,tip,right]=segment.args[0] as {x:number;y:number}[];
    for(const point of [left,right])expect(Math.hypot(point.x-50,point.y-70)).toBeCloseTo(130);
    expect(Math.hypot(tip.x-50,tip.y-70)).toBeLessThan(130);
   }
  }
 }
});

it('keeps the charge boundary locked when the cue advances toward its target',()=>{
 const geometry=(progress:number)=>{
  const {g,calls}=graphics();
  drawDanger(g,{id:'charge',shape:'lane',x:10,y:20,toX:110,toY:20,width:32,progress,until:1},0,true,true);
  const strokes=calls.filter(c=>c.method==='strokePoints');
  const arrow=strokes.find(c=>!c.args[1])?.args[0] as {x:number;y:number}[];
  return {boundary:strokes[0].args[0],tip:arrow[1]};
 };
 const start=geometry(0),end=geometry(1);
 expect(start.boundary).toEqual(end.boundary);
 expect(start.tip.x).toBeLessThan(end.tip.x);
 expect(end.tip).toEqual({x:110,y:20});
});
