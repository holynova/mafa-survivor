const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {resolve,extname,sep}=require('node:path');
const {gzipSync}=require('node:zlib');
const assert=require('node:assert/strict');

const root=resolve('dist');
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav'};
const files=new Map();
const server=createServer((req,res)=>{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=resolve(root,'.'+(path==='/'?'/index.html':path));
 if(!file.startsWith(root+sep))return res.writeHead(403).end();
 const ext=extname(file);
 const compress=['.js','.css','.json','.html'].includes(ext);
 if(!files.has(file)){
  let data;
  try{data=readFileSync(file);}catch{return res.writeHead(404).end();}
  files.set(file,compress?gzipSync(data):data);
 }
 const body=files.get(file);
 res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream',
  'Cache-Control':ext==='.html'?'no-store':'public,max-age=3600',
  'Content-Length':body.length,...(compress?{'Content-Encoding':'gzip'}:{})});
 res.end(body);
});
async function trial(browser,origin){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  const p=await context.newPage();
  const cdp=await context.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs',{urls:['*cloud.umami.is*']});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:500000});
  p.setDefaultTimeout(16000);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  const current=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mafa-survival-run-v1')).current.state);
  for(const warm of [false,true]){
   await p.goto(origin+'/?survivor',{waitUntil:'domcontentloaded'});
   await p.locator(warm?'.resume-current':'.camp-home .survivor-primary').click();
   if(warm)await p.getByText('继续',{exact:true}).click();
   else await p.locator('.camp-go:enabled').click();
   await p.waitForSelector('.bronze-pause-button');
   await p.waitForSelector('.game-preload',{state:'detached'});
   const start=await current();
   await p.keyboard.down('d');
   const inputMS=await p.evaluate(()=>Math.round(performance.now()));
   await p.waitForTimeout(200);
   await p.keyboard.up('d');
   await p.locator('.bronze-pause-button').click();
   await p.getByText('保存并回大厅').click();
   await p.waitForSelector('.resume-current');
   const saved=await current();
   assert.equal(start.runId,saved.runId);
   assert(saved.player.x>start.player.x&&saved.clock>start.clock,'input did not move the hero');
   assert.deepEqual(errors,[]);
   const assets=await p.evaluate(ms=>performance.getEntriesByType('resource').filter(r=>r.responseEnd<=ms&&r.name.startsWith(location.origin)).reduce((total,r)=>total+r.transferSize,0),inputMS);
   console.log(JSON.stringify({warm,inputMS,assets,dx:Math.round(saved.player.x-start.player.x)}));
   await p.goto('about:blank');
  }
 }finally{await context.close();}
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});
  for(let i=0;i<Number(process.argv[2]||5);i++)await trial(browser,'http://127.0.0.1:'+server.address().port);
 }finally{await browser?.close();server.close();server.closeAllConnections();}
})().catch(e=>{console.error(e);process.exitCode=1;});
