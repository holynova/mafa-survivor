import {expect,it} from 'vitest';
import type Phaser from 'phaser';
import {drawHeroFooting,drawDanger} from '../src/danger-render';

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

it('only fills locked footprints without borders, arrows or moving edges',()=>{
 for(const reduced of [false,true]){
  const base={id:'spell',x:50,y:70,until:1};
  const lane={...base,shape:'lane' as const,toX:300,toY:70,width:96};
  for(const zone of [
    {...base,shape:'circle' as const,radius:130},
    {...base,shape:'sector' as const,radius:100,angle:0,halfAngle:1},
    lane,{...lane,charge:true},{...lane,rift:true},{...lane,venom:true}
  ]){
   const shape=(progress:number)=>{
    const {g,calls}=graphics();
    drawDanger(g,{...zone,progress},0,reduced,true);
    expect(calls.map(c=>c.method)).toEqual(['fillStyle',zone.shape==='circle'?'fillCircle':'fillPoints']);
    return calls[1].args;
   };
   expect(shape(0)).toEqual(shape(1));
   if(zone.shape==='circle')expect(shape(.5)).toEqual([50,70,130]);
  }
 }
});

it('centers the hero glow on the feet and distinguishes danger without strokes',()=>{
 const glow=(danger:boolean)=>{
  const {g,calls}=graphics();
  drawHeroFooting(g,{x:120,y:78},danger);
  expect(calls.every(c=>['fillStyle','fillEllipse'].includes(c.method))).toBe(true);
  expect(calls[1].args.slice(0,2)).toEqual([120,80]);
  return calls[0].args[0];
 };
 expect(glow(true)).not.toBe(glow(false));
});
