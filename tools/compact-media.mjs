// Build the web delivery formats separately. The source manifest and authorization
// checks always run against the imported PNGs and original sound effects.
import {execFile,spawnSync} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {cpSync,copyFileSync,rmSync,existsSync,readFileSync,mkdirSync,renameSync,writeFileSync,statSync} from 'node:fs';
import path from 'node:path';

const source='public/assets/mir',output='.cache/compact';
const load=file=>JSON.parse(readFileSync(path.join(source,file),'utf8'));
const has=tool=>spawnSync(tool,['-version'],{stdio:'ignore'}).status===0;
const run=promisify(execFile);

export async function prepareMedia(command){
 if(!existsSync(source+'/runtime.json'))return 'public';
 const webp=has('cwebp'),mp3=has('ffmpeg');
 if(!webp||!mp3)console.warn('Install cwebp and ffmpeg for smaller downloads. Missing codecs retain original files.');
 const manifest=load('runtime.json'),audio=load('audio/manifest.json');
 mkdirSync(output+'/audio',{recursive:true});
 const jobs=[];
 async function encode(file,format){
  const input=path.join(source,file);
  const hash=createHash('sha256').update(readFileSync(input)).update('q78-v1').digest('hex').slice(0,16);
  const name=file.replace(/\.[^.]+$/,'.'+format);
  const dest=path.join(output,name);
  const stamp=dest+'.hash';
  if(!existsSync(dest)||!existsSync(stamp)||readFileSync(stamp,'utf8')!==hash){
   const temp=dest+'.'+process.pid+'.'+format;
   if(format==='webp')await run('cwebp',['-quiet','-q','78','-m','4',input,'-o',temp]);
   else await run('ffmpeg',['-loglevel','error','-y','-i',input,'-map_metadata','-1','-codec:a','libmp3lame','-b:a','80k',temp]);
   renameSync(temp,dest);
   writeFileSync(stamp,hash);
  }
  return name;
 }
 for(const page of manifest.pages)jobs.push(async()=>{
  if(webp)page.image=await encode(page.image,'webp');
  page.bytes=statSync(path.join(webp?output:source,page.image)).size+statSync(path.join(source,page.data)).size;
 });
 if(mp3)for(const file of new Set(Object.values(audio.mapping)))jobs.push(async()=>{
  const name=path.basename(await encode('audio/'+file,'mp3'));
  for(const key in audio.mapping)if(audio.mapping[key]===file)audio.mapping[key]=name;
 });
 await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await jobs.shift()()}));
 writeFileSync(output+'/runtime.json',JSON.stringify(manifest));
 writeFileSync(output+'/audio/manifest.json',JSON.stringify({mapping:audio.mapping}));
 // Each target has its own serving tree. Keep filenames and atlas metadata in
 // sync, and never ship duplicate source images or unrelated stale cache files.
 const root='.cache/game-public-'+command;
 const target=root+'/assets/mir';
 rmSync(root,{recursive:true,force:true});
 cpSync('public',root,{dereference:true,recursive:true,filter:file=>
  !(webp&&/[/\\]mir[/\\]atlas-\d+\.png$/i.test(file))&&
  !(mp3&&/[/\\]mir[/\\]audio[/\\][^/\\]+\.wav$/i.test(file))
 });
 const publish=file=>copyFileSync(path.join(output,file),path.join(target,file));
 if(webp)for(const page of manifest.pages)publish(page.image);
 if(mp3)for(const file of new Set(Object.values(audio.mapping)))publish('audio/'+file);
 publish('runtime.json');
 publish('audio/manifest.json');
 console.log('Game delivery formats:',webp?'WebP':'PNG',mp3?'MP3':'WAV');
 return root;
}
