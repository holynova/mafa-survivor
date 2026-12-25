// Optional offline export (sharp). Uses the game's atlas frames and map coordinates only.
const sharp = require('sharp');
const fs = require('node:fs');
const dirPath = 'public/assets/mir/';
const out = 'src/assets/native/';
const manifest = JSON.parse(fs.readFileSync(dirPath+'manifest.json'));
const atlas = new Map(), pages = new Map();
for (const page of manifest.pages) {
  const {frames} = JSON.parse(fs.readFileSync(dirPath+page.data));
  for (const [key,{frame}] of Object.entries(frames)) {
    if (key.startsWith('map/')) atlas.set(key,{...frame,path:dirPath+page.image});
  }
}

// Chapter order in survivor-progress.ts. Centers are world-space pixels.
const shots = {
  biche:[1110,590], mine:[1184,867], woma:[1104,720], zuma:[1160,686],
  mengzhong:[1080,421], centipede:[1150,1260], stone:[1060,700], shimu:[1132,1060],
  bairimen:[1270,588], redmoon:[965,576]
};

async function viewport(id,cx,cy,width,height) {
  const world = manifest.worlds[id];
  const depth = o => o.depth===3 ? 4000 : o.y-(o.depth===1 ? world.cellHeight : 0);
  const parts = [...world.tiles,...world.objects.filter(o=>!o.depth),
    ...world.objects.filter(o=>o.depth).sort((a,b)=>depth(a)-depth(b))];
  const layers = [];
  for (const [i,t] of parts.entries()) {
    const f = atlas.get('map/'+t.texture.toString(16).toUpperCase().padStart(8,'0'));
    if (!f) throw new Error('Missing terrain frame '+t.texture);
    const left=t.x-cx+width/2, top=t.y-cy+height/2-(i<world.tiles.length?0:f.h);
    if(left>=width||top>=height||left+f.w<=0||top+f.h<=0) continue;
    if(!pages.has(f.path)) pages.set(f.path,await sharp(f.path).ensureAlpha().raw().toBuffer({resolveWithObject:true}));
    const {data,info}=pages.get(f.path);
    const x=Math.max(0,-left), y=Math.max(0,-top);
    const w=Math.min(width-left,f.w)-x, h=Math.min(height-top,f.h)-y;
    const input=Buffer.alloc(w*h*4);
    for(let row=0;row<h;row++){
      const offset=((row+y+f.y)*info.width+x+f.x)*4;
      data.copy(input,row*w*4,offset,offset+w*4);
    }
    if(t.alpha) for(let n=3;n<input.length;n+=4) input[n]=Math.round(input[n]*96/255);
    layers.push({input,raw:{width:w,height:h,channels:4},left:left+x,top:top+y});
  }
  return sharp({create:{width,height,channels:4,background:'black'}}).composite(layers);
}

// Scale2x only selects existing neighboring pixels. Keep the thin blades,
// armor highlights and transparent silhouette in the original palette.
function doublePixels(data,width,height) {
  const src=new Uint32Array(data.buffer,data.byteOffset,width*height);
  const dst=new Uint32Array(4*src.length);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const i=y*width+x, j=y*4*width+x*2;
    const p=src[i], n=y?src[i-width]:p, s=y+1<height?src[i+width]:p;
    const w=x?src[i-1]:p, e=x+1<width?src[i+1]:p;
    const corner=n!==s&&w!==e;
    dst[j]=corner&&w===n?w:p;
    dst[j+1]=corner&&n===e?e:p;
    dst[j+2*width]=corner&&w===s?w:p;
    dst[j+2*width+1]=corner&&s===e?e:p;
  }
  return Buffer.from(dst.buffer);
}

// Same poses and weapon order as extract-poses.cjs. Include action shadows,
// anchored like the battle renderer. Each cell is 112x88 with feet at 52,68.
async function party() {
  const order=require('./equipment-appearance.json').weaponOrder;
  const cells=[];
  for(const [row,[armor,weapon,dir]] of [[6,14,4],[7,16,3],[8,19,5]].entries()){
    const frame=(id,i)=>manifest.animations[id+'/idle/'+dir][i];
    for(let i=0;i<4;i++){
      const pair=[frame('dress-'+armor,i),frame('weapon-'+weapon,i)];
      if(order[dir*10+i]) pair.reverse();
      const layers=[];
      for(const key of [frame('dress-'+armor+'-shadow',i),...pair]){
        const meta=manifest.frames[key], page=manifest.pages.find(p=>p.key===meta.texture);
        const {x,y,w,h}=JSON.parse(fs.readFileSync(dirPath+page.data)).frames[key].frame;
        const input=await sharp(dirPath+page.image).extract({left:x,top:y,width:w,height:h}).ensureAlpha().raw().toBuffer();
        if(key.includes('-shadow/')) for(let a=3;a<input.length;a+=4) input[a]=Math.round(input[a]*.46);
        layers.push({input,raw:{width:w,height:h,channels:4},left:52-meta.originX,top:68-meta.originY});
      }
      const cell=await sharp({create:{width:112,height:88,channels:4,background:'#0000'}})
        .composite(layers).raw().toBuffer();
      cells.push({input:doublePixels(cell,112,88),raw:{width:224,height:176,channels:4},left:i*224,top:row*176});
    }
  }
  await sharp({create:{width:896,height:528,channels:4,background:'#0000'}})
    .composite(cells).webp({lossless:true}).toFile(out+'party.webp');
}

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  await party();
  // One inventory cell, omitting the dividers and coin tray.
  await sharp(dirPath+'ui/panel.png').extract({left:57,top:98,width:35,height:35})
    .webp({lossless:true}).toFile(out+'wood.webp');
  await (await viewport('bairimen',1060,734,1200,848)).webp({quality:84}).toFile(out+'courtyard.webp');
  const tiles=[];
  for(const [id,[x,y]] of Object.entries(shots)){
    const i=tiles.length;
    const input=await (await viewport(id,x,y,480,192)).png().toBuffer();
    tiles.push({input,left:i%2*480,top:Math.floor(i/2)*192});
  }
  await sharp({create:{width:960,height:960,channels:4,background:'black'}})
    .composite(tiles).webp({quality:84}).toFile(out+'chapters.webp');
})();
