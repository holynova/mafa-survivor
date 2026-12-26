import {legion,wooolEffects} from './woool';
import {signature} from './signatures';
import {addFieldAssets} from './field-assets';
import {footstepKey} from './footsteps';
import {WARD_RADIUS} from './chapter-challenge';
import {enemyActionCue} from "./enemy-action-cue";
import {ordinaryHealthBarIds} from './health-bar-visibility';

import {runtimeDiagnostics,observeRuntime} from "./runtime-diagnostics";
import {stormSpells,classicSpells,visualPreferences,DEFAULT_VISUAL,floatingPresentation,effectOpacity} from './visual-settings';
import {atlasResidency,unusedAtlasPages} from './asset-residency';
import {heroThreat,eliteScale,monsterName,enemyDangerZones,type DangerZone} from './encounters';
import {drawHeroFooting,DANGER_DEPTH,drawDanger,enemyMagic} from './danger-render';
import {eligibleEvolutions} from './survivor-evolutions';
import {invisible} from "./taoist";
import {cameraWorldView,frameBounds,intersectsView,type ViewRect} from './render-visibility';
import Phaser from "phaser";
import {alignCameraScroll,battleViewport,survivorCameraPadding} from "./camera-grid";
import {heroPose} from "./hero-pose";
import {enemyInsight} from "./enemy-insight";
import {effectSprites,poisonTint} from "./effect-visual";
import {dropVisuals,lootName} from "./loot-visual";
import {simulationInput} from "./simulation";
import { mapObjectAlpha, mapObjectDepth, coversActor, foregroundCoversActor, type Occluder } from "./map-render";
import { assetUrl, isGraybox } from "./release";
import { sounds } from "./sound";
import { getWorldLayout, setWorldLayouts, type WorldLayout } from "./world";
import { MovementInput, clearOnPhaseChange, inputDiagnostics } from "./input";
import { SCENERY, MAPS, STATIONARY_MONSTERS, isBossKind, type MapId } from "./content";
let battleBottomInset=0;
export function setBattleInset(height:number) {battleBottomInset=Math.max(0,height);}
import { resolveAppearance, weaponBehind } from "./appearance";
import { game, WORLD, type Enemy } from "./game";
import {PET_HIT_WINDOW} from "./rules";
import {indexSceneAssets,openingMonsters,sceneMonsterKinds,skillAssetModels,startingAppearance,type SceneSelection} from "./scene-assets";
export type Manifest = {
  world?: WorldLayout;
  worlds?: Partial<Record<MapId, WorldLayout>>;
  pages: {
    key: string;
    image: string;
    data: string;
    width: number;
    height: number;
    lazy?: boolean;
    bytes?: number;
    group?: string;
  }[];
  animations: Record<string, string[]>;
  frames: Record<
    string,
    {
      dx: number;
      dy: number;
      width: number;
      height: number;
      texture: string;
      originX: number;
      originY: number;
    }
  >;
  rightsStatus: string;
};
export let assets: Manifest;
export function setAssetManifest(manifest: Manifest) {
  assets = manifest;
  setWorldLayouts(manifest.worlds ?? (manifest.world ? { biche: manifest.world } : {}));
}
let rendererReady = false;
export const readyListeners = new Set<() => void>();
export const isReady = () => rendererReady;
export let frameMS = 0;
export const renderMetrics={updateMS:0,drawRequests:0,culled:0,bodies:0,labels:0,pool:0,atlasPages:0,atlasRGBABytes:0,evictedAtlases:0,ordinaryHealthBars:0};
export const appearanceStatus = { loading: true, error: "", loaded: 0, total: 0, selection: "" };
let lobbySelection:SceneSelection;
const selectionKey=({classId,mapId}:SceneSelection)=>classId+'/'+mapId;
export function setLobbyAssetSelection(classId:SceneSelection['classId'],mapId:MapId) {
  lobbySelection={classId,mapId};
}
export function sceneAssetsReady(classId:SceneSelection['classId'],mapId:MapId) {
  return !appearanceStatus.loading&&!appearanceStatus.error&&appearanceStatus.selection===selectionKey({classId,mapId});
}
let initializeRequest:Promise<void>|undefined;
let manifestError=false;
export function initializeGameAssets() {
  if(prepareEngine()) return;
  initializeRequest??=fetch(assetUrl("runtime.json"),{signal:AbortSignal.timeout(20000)}).then(async response=>{
    if(!response.ok) throw new Error("无法读取素材清单");
    const manifest=await response.json();
    setAssetManifest(isGraybox?manifest:addFieldAssets(manifest));
    manifestError=false;
    boot();
  }).catch(error=>{
    console.error("Asset manifest failed",error);
    manifestError=true;
    appearanceStatus.error="无法读取素材清单，请重试";
    appearanceStatus.loading=false;
    game.emit();
  }).finally(()=>{initializeRequest=undefined;});
}
export function retryGameAssets() {
  if(!manifestError) {
    engine?.scene.getScene<BattleScene>("battle").retryAssets();
    return;
  }
  manifestError=false;
  appearanceStatus.error="";
  appearanceStatus.loading=true;
  game.emit();
  initializeGameAssets();
}
function prepareEngine() {
  if(engine) return true;
  if(!isGraybox) return false;
  setAssetManifest({pages:[],animations:{},frames:{},rightsStatus:"NO_THIRD_PARTY_ASSETS"});
  boot();
  return true;
}
export const cameraStatus={height:0,zoom:1,bottomInset:0,worldTop:0,heroFootY:0,heroCrowdCovered:false};
class BattleScene extends Phaser.Scene {
  private coverBounds=new Phaser.Geom.Rectangle();
  private safeBottomWorld=0;
  private cameraCenterOffset=0;
  private visibleView:ViewRect|null=null;
  private inView(x:number,y:number,width:number,height:number){return !game.survivorMode||game.phase==="lobby"||!this.visibleView||intersectsView({x,y,width,height},this.visibleView);}
  private autopilotClock=-1;
  private autopilotAction={x:0,y:0};
  private bodies = new Map<string, Phaser.GameObjects.Image>();
  private pool: Phaser.GameObjects.Image[] = [];
  private labels = new Map<number, Phaser.GameObjects.Text>();
  private seenLabels=new Set<number>();
  private ordinaryBars=new Set<number>();
  private showLootNames=false;
  private deathStartedAt:number|null=null;
  private bars!: Phaser.GameObjects.Graphics;
  private danger!: Phaser.GameObjects.Graphics;
  private dangerMemory = new Map<string,DangerZone>();
  private movementInput!: MovementInput;
  private accumulator = 0;
  private lastRun = "";
  private testVisualEpoch = 0;
  private nextFootstep = 0;
  private rightFootstep = false;
  private seen = new Set<string>();
  private drag: { id: number; x: number; y: number } | null = null;
  private corpses: {
    kind: string;
    dir: number;
    x: number;
    y: number;
    at: number;
  }[] = [];
  private lastEnemies = new Map<number, Enemy>();
  private occluders: Occluder[] = [];
  private worldObjects: Phaser.GameObjects.GameObject[] = [];
  private paintedMap: MapId | null = null;
  private assetIndex!:ReturnType<typeof indexSceneAssets>;
  private pageIndex=new Map<string,Manifest["pages"][number]>();
  private failedPages = new Set<string>();
  private heroLook: { body: string; weapon: string | null } = { body: "dress-1", weapon: "weapon-8" };
  private viewportKey="";
  private retainedPages=new Set<string>();
  private nextResourceSweep=0;
  constructor() {
    super("battle");
  }
  retryAssets() {
    this.failedPages.clear();
  }
  create() {
    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h);
    this.syncViewport();
    this.cameras.main.roundPixels=false;
    this.assetIndex=indexSceneAssets(assets);
    this.pageIndex=new Map(assets.pages.map(page=>[page.key,page]));
    this.load.on("loaderror",(file:Phaser.Loader.File)=>{
      this.failedPages.add(file.multiFile?.key??file.key);
      console.error("Asset loading failed",file.key,file.src);
    });
    this.bars = this.add.graphics().setDepth(5000);
    this.danger = this.add.graphics().setDepth(game.survivorMode ? DANGER_DEPTH : 1900);
    this.movementInput = new MovementInput(
      window,
      () => game.phase === "battle",
      ()=>game.useBloodPotion(),
    );
    const stopPhaseInput=clearOnPhaseChange(game,()=>this.clearInput());
    this.game.events.once(Phaser.Core.Events.DESTROY,stopPhaseInput);
    const stopDiagnostics=observeRuntime(this.game.canvas);
    this.game.events.once(Phaser.Core.Events.DESTROY,stopDiagnostics);
    this.game.canvas.tabIndex = 0;
    this.game.canvas.setAttribute("aria-label", "游戏战场");
    this.game.events.once(Phaser.Core.Events.DESTROY, () =>
      this.movementInput.destroy(),
    );
    // MovementInput consumes directions only during battle. Global Phaser
    // capture also swallowed arrows on paused range inputs and select controls.
    const editingControl=(e:KeyboardEvent)=>!!(e.target as Element|null)?.closest?.('input, textarea, select, button, summary, [contenteditable=true]');
    this.input.keyboard!.on("keydown-ESC", () => {if(!document.querySelector("dialog[open]"))game.pause();});
    this.input.keyboard!.on("keydown-P", (e:KeyboardEvent) => {if(!editingControl(e))game.pause();});
    this.input.keyboard!.on("keydown-SPACE", (e:KeyboardEvent) => {if(game.phase==="battle"&&!editingControl(e)){e.preventDefault();game.useManualSkill();}});
    this.input.keyboard!.on("keydown-ALT",()=>{this.showLootNames=true;});
    this.input.keyboard!.on("keyup-ALT",()=>{this.showLootNames=false;});
    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      if (game.phase === "upgrade" && ["1", "2", "3"].includes(e.key) &&
          !document.querySelector('[data-pending-popup="upgrade"]')) {
        const c = game.choices[Number(e.key) - 1];
        if (c) game.choose(c.id);
      }
    });
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (game.phase === "battle" && p.downElement?.tagName === "CANVAS") {
        // Phaser prevents the browser's default pointer focus. Return keyboard
        // control after the user finishes editing a test input or checkbox.
        this.game.canvas.focus({ preventScroll: true });
        this.drag = { id: p.id, x: p.x, y: p.y };
      }
    });
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.drag?.id === p.id) this.drag = null;
    });
    this.input.on("pointerupoutside", () => {
      this.drag = null;
    });
    this.game.events.on(Phaser.Core.Events.BLUR, () => {
      this.clearInput();
      if (game.phase === "battle") game.pause();
    });
    window.addEventListener("blur", () => this.clearInput());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.clearInput();
        if (game.phase === "battle") game.pause();
      }
    });
    document.addEventListener("clear-game-input", () => this.clearInput());
    this.scale.on("resize", () => this.syncViewport());
    // Mobile orientation changes can resize the fixed host after Phaser's
    // window resize event. Observe the actual available canvas rectangle.
    if(typeof ResizeObserver!=='undefined'){
      const observer=new ResizeObserver(([{contentRect:{width,height}}])=>{
        if(width>0&&height>0&&(this.scale.width!==width||this.scale.height!==height))
          this.scale.resize(Math.round(width),Math.round(height));
      });
      observer.observe(this.game.canvas.parentElement!);
      this.events.once('shutdown',()=>observer.disconnect());
    }
    rendererReady = true;
    for (const f of readyListeners) f();
    game.emit();
  }
  private centerCamera(x:number,y:number) {
    this.syncViewport();
    const camera=this.cameras.main;
    camera.centerOn(x,y+this.cameraCenterOffset);
    camera.scrollX=alignCameraScroll(camera.scrollX,camera.zoomX,camera.width*camera.originX,camera.x,{min:camera.clampX(-Number.MAX_SAFE_INTEGER),max:camera.clampX(Number.MAX_SAFE_INTEGER)});
    camera.scrollY=alignCameraScroll(camera.scrollY,camera.zoomY,camera.height*camera.originY,camera.y,{min:camera.clampY(-Number.MAX_SAFE_INTEGER),max:camera.clampY(Number.MAX_SAFE_INTEGER)});
    this.visibleView=cameraWorldView(camera.scrollX,camera.scrollY,camera.width,camera.height,camera.zoomX,camera.zoomY);
    if(import.meta.env.DEV)Object.assign(cameraStatus,{height:camera.height,zoom:camera.zoomY,bottomInset:battleBottomInset,
      worldTop:this.visibleView.y,heroFootY:camera.y+(game.player.y-this.visibleView.y)*camera.zoomY});
  }
  private syncViewport() {
    const fullScreen=game.survivorMode&&game.phase!=="lobby",zoom=this.zoom();
    const view=battleViewport(this.scale.width,this.scale.height,fullScreen||game.phase==="lobby" ? 0 : battleBottomInset);
    const padding=fullScreen?survivorCameraPadding(battleBottomInset,zoom,(game.layout?.renderHeight??WORLD.h)-WORLD.h):{bottom:0,centerOffset:0};
    this.safeBottomWorld=padding.bottom;this.cameraCenterOffset=padding.centerOffset;
    const key=`${view.width}/${view.height}/${zoom}/${this.safeBottomWorld}`;
    if(key===this.viewportKey)return;
    this.viewportKey=key;
    this.cameras.main.setViewport(0,0,view.width,view.height).setZoom(zoom).setBounds(0,0,WORLD.w,WORLD.h+this.safeBottomWorld);
  }
  private zoom() {
    return this.scale.width < 700 ? 1.15 : 1.5;
  }
  private clearInput() {
    this.showLootNames=false;
    this.drag = null;
    game.touchInput = {x:0,y:0};
    game.input = { x: 0, y: 0 };
    this.input.keyboard?.resetKeys();
    this.movementInput?.clear();
  }
  private paintGround(mapId:MapId) {
    for (const object of this.worldObjects) object.destroy();
    this.worldObjects = [];
    this.occluders = [];
    this.paintedMap = mapId;
    if (this.textures.exists("terrain")) this.textures.remove("terrain");
    if (isGraybox) {
      const g = this.add.graphics().setDepth(-100);
      this.worldObjects.push(g);
      g.fillStyle(0x18221e, 1).fillRect(0, 0, WORLD.w, WORLD.h);
      g.lineStyle(1, 0x2c3d33, 0.45);
      for (let x = 0; x < WORLD.w; x += 96) g.lineBetween(x, 0, x, WORLD.h);
      for (let y = 0; y < WORLD.h; y += 96) g.lineBetween(0, y, WORLD.w, y);
      for (const object of SCENERY)
        g.fillStyle(0x63715c, 1).fillCircle(object.x, object.y, object.r + 8);
      return;
    }
    const map = getWorldLayout(mapId);
    const renderHeight=Math.max(WORLD.h,Math.min(WORLD.h+192,map?.renderHeight??WORLD.h));
    const texture = this.textures.createCanvas("terrain", WORLD.w, renderHeight)!;
    const context = texture.context;
    context.imageSmoothingEnabled = false;
    context.fillStyle = mapId === "biche" ? "#252a1e" : "#11100e";
    context.fillRect(0, 0, WORLD.w, renderHeight);
    const paint = (key: string, x: number, y: number, bottom = false) => {
      const meta = assets.frames[key];
      if (!meta) return;
      const f = this.textures.getFrame(meta.texture, key);
      context.drawImage(
        f.source.image as HTMLImageElement,
        f.cutX,
        f.cutY,
        f.cutWidth,
        f.cutHeight,
        x,
        bottom ? y - f.cutHeight : y,
        f.cutWidth,
        f.cutHeight,
      );
    };
    if (map) {
      for (const tile of map.tiles)
        paint(
          "map/" + tile.texture.toString(16).toUpperCase().padStart(8, "0"),
          tile.x,
          tile.y,
        );
      for (const o of map.objects)
        if (o.depth === 0)
          paint(
            "map/" + o.texture.toString(16).toUpperCase().padStart(8, "0"),
            o.x,
            o.y,
            true,
          );
    } else {
      const f = assets.frames["ground/3"];
      for (let y = 0; y < WORLD.h; y += f.height)
        for (let x = 0; x < WORLD.w; x += f.width) paint("ground/3", x, y);
    }
    texture.refresh();
    // Tone down the bright grass and canopy together, preserving source strip opacity.
    const landscapeTint=game.survivorMode && mapId==="biche" ? 0xc3c9d6 : 0xffffff;
    this.worldObjects.push(this.add.image(0, 0, "terrain").setOrigin(0).setDepth(-100).setTint(landscapeTint));
    const alphaMasks = new Map<string, Uint8Array>();
    if (map)
      for (const o of map.objects) {
        if (o.depth === 0) continue;
        const key =
            "map/" + o.texture.toString(16).toUpperCase().padStart(8, "0"),
          f = assets.frames[key];
        if (!f) continue;
        const image = this.add
          .image(o.x, o.y, f.texture, key)
          .setOrigin(0, 1)
          .setDepth(mapObjectDepth(o, map.cellHeight))
          .setTint(landscapeTint)
          .setAlpha(mapObjectAlpha(o, f.width, f.height, mapObjectDepth(o, map.cellHeight), null));
        this.worldObjects.push(image);
        if (!alphaMasks.has(key)) {
          const frame = this.textures.getFrame(f.texture, key);
          const canvas = document.createElement("canvas");
          canvas.width = f.width; canvas.height = f.height;
          const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(frame.source.image as HTMLImageElement, frame.cutX, frame.cutY, f.width, f.height, 0, 0, f.width, f.height);
          const pixels = ctx.getImageData(0, 0, f.width, f.height).data;
          alphaMasks.set(key, Uint8Array.from({ length: f.width * f.height }, (_, i) => pixels[i * 4 + 3]));
        }
        this.occluders.push({ x: o.x, y: o.y, width: f.width, height: f.height, depth: image.depth, mask: alphaMasks.get(key)! });
      }
    else
      for (const o of SCENERY) {
        const key = "scenery/" + o.id,
          f = assets.frames[key];
        if (f)
          this.worldObjects.push(this.add
            .image(o.x, o.y, f.texture, key)
            .setOrigin(0.5, 1)
            .setDepth(o.y));
      }
    this.worldObjects.push(this.add
      .graphics()
      .lineStyle(2, 0xd8c894, 0.45)
      .strokeRect(24, 36, WORLD.w - 48, WORLD.h - 60)
      .setDepth(-1));
  }
  private draw(
    key: string,
    frame: string,
    x: number,
    y: number,
    depth: number,
    alpha = 1,
    scale = 1,
    offset = true,
    cull = true,
  ) {
    if(import.meta.env.DEV)renderMetrics.drawRequests++;
    if (isGraybox) {
      this.bars.fillStyle(0xcbb368, alpha).fillRect(x - 4, y - 4, 8, 8);
      return;
    }
    if (!assets.frames[frame]) return;
    if(!this.textures.exists(assets.frames[frame].texture)){
      this.queuePages([assets.frames[frame].texture]);return;
    }
    if(cull&&game.survivorMode&&game.phase!=="lobby"&&this.visibleView&&!intersectsView(frameBounds(assets.frames[frame],x,y,scale,offset),this.visibleView)){if(import.meta.env.DEV)renderMetrics.culled++;return;}
    this.seen.add(key);
    let image = this.bodies.get(key);
    if (!image) {
      image =
        this.pool.pop() ??
        this.add.image(0, 0, assets.frames[frame].texture, frame);
      this.bodies.set(key, image);
    }
    const f = assets.frames[frame];
    image
      .setTexture(f.texture, frame)
      .setVisible(true)
      .setOrigin(offset ? 0 : 0.5)
      .setPosition(
        offset ? x + -f.originX * scale : x,
        offset ? y + -f.originY * scale : y,
      )
      .setDepth(depth)
      .setAlpha(alpha)
      .setScale(scale)
      .setRotation(0)
      .setFlipX(false)
      .clearTint();
  }
  requestPreview(key:string) {this.queuePages([key]);}
  private queuePages(missing:Iterable<string>,limit=4) {
    // Finish the in-flight batch first. A changed selection never queues a second obsolete batch.
    if(this.load.isLoading()) return;
    for(const key of missing) {
      const page=this.pageIndex.get(key);
      if(page&&!this.failedPages.has(key)&&!this.textures.exists(key)) {
        this.load.atlas(key,assetUrl(page.image),assetUrl(page.data));
        if(--limit===0) break;
      }
    }
    if(this.load.list.size) this.load.start();
  }
  private prepareScene(selection:SceneSelection,live:ReadonlySet<string>) {
    const key=selectionKey(selection);
    const initial=game.survivorMode?this.assetIndex.openingPages(selection):this.assetIndex.selectionPages(selection);
    const needed=new Set([...initial,...live]);
    const missing=[...needed].filter(key=>!this.textures.exists(key));
    let total=0,loaded=0;
    for(const key of needed) {
      this.retainedPages.add(key);
      const bytes=this.pageIndex.get(key)?.bytes??1;
      total+=bytes;
      if(this.textures.exists(key)) loaded+=bytes;
    }
    const error=missing.some(key=>this.failedPages.has(key))?"游戏资源加载失败，请重试":"";
    const progress={selection:key,total,loaded,loading:missing.length>0,error};
    if(progress.selection!==appearanceStatus.selection||progress.loaded!==appearanceStatus.loaded||
      progress.total!==appearanceStatus.total||progress.loading!==appearanceStatus.loading||error!==appearanceStatus.error) {
      Object.assign(appearanceStatus,progress);
      game.emit();
    }
    if(missing.length) this.queuePages(missing);
    else if(game.survivorMode&&game.phase!=="lobby"&&game.clock>=3) {
      // Only issue one speculative request at a time. A map change or a
      // newly equipped item takes priority as soon as that request ends.
      const upcoming=this.assetIndex.selectionPages(selection);
      for(const page of upcoming) this.retainedPages.add(page);
      if(game.phase==="battle") this.queuePages(upcoming,1);
    }
    return !progress.loading;
  }
  /** Reuse the exact source silhouette; contrast both light leaves and dark trunks. */
  private coverSilhouette(key:string,frame:string,x:number,y:number,depth:number,alpha:number,scale=1,tint=0xffe2a0,reveal=false){
    for(const [index,[dx,dy]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
      const edge=`${key}-edge-${index}`;
      this.draw(edge,frame,x+dx,y+dy,depth-.3,alpha*.85,scale);
      this.bodies.get(edge)?.setTintFill(reveal?0xffe29a:0x181509);
    }
    // Replay the actual equipped frame above the occluder, including its original colors.
    if(reveal){this.draw(key,frame,x,y,depth,alpha,scale);return;}
    this.draw(key,frame,x,y,depth,alpha*.62,scale);
    this.bodies.get(key)?.setTintFill(tint);
  }
  private crowdCoversHero(x:number,y:number){
    for(const [key,image] of this.bodies){
      if(!this.seen.has(key)||!/^(enemy|pet)-\d+$/.test(key)||image.depth<=y+.5)continue;
      if(foregroundCoversActor(image.getBounds(this.coverBounds),image.depth,{x,y}))return true;
    }
    return false;
  }
  private hero(motion: string, dir: number, x: number, y: number, time: number, depth: number, alpha: number) {
    const desired=game.phase==="lobby"?startingAppearance:resolveAppearance(game.classId,game.equipment);
    const needed=this.assetIndex.pagesFor([desired.body,desired.body+'-shadow',...(desired.weapon?[desired.weapon]:[])]);
    for(const key of needed) this.retainedPages.add(key);
    const missing=[...needed].filter(key=>!this.textures.exists(key));
    if(!missing.length) this.heroLook=desired;
    else this.queuePages(missing);
    const body = assets.animations[`${this.heroLook.body}/${motion}/${dir}`];
    if (!body?.length) return;
    const terminalDeath=motion==="death" && !(game.mode==="test" && game.test.pose==="death");
    const liveAttack=motion==="attack" && !(game.mode==="test" && game.test.pose!=="live");
    const attackFrame=Math.min(body.length-1,Math.max(0,Math.floor((1-(game.player.attackUntil-game.clock)/.35)*body.length)));
    const frame = body[liveAttack ? attackFrame : terminalDeath ? Math.min(body.length-1,Math.floor(time*9)) : Math.floor(time * 9) % body.length];
    const index = Number(frame.split("/").at(-1));
    const matching = (name: string) => assets.animations[`${name}/${motion}/${dir}`]?.find((f) => Number(f.split("/").at(-1)) === index);
    const shadow = matching(this.heroLook.body + "-shadow");
    if (shadow) this.draw("hero-shadow", shadow, x, y, -40, alpha * 0.46);
    const weapon = this.heroLook.weapon && matching(this.heroLook.weapon);
    if (weapon) this.draw("hero-weapon", weapon, x, y, depth + (weaponBehind(motion, dir, index) ? -0.1 : 0.1), alpha);
    this.draw("hero", frame, x, y, depth, alpha);
    const environment=game.phase!=="lobby"&&this.occluders.some(part=>coversActor(part,{x,y}));
    const crowd=game.survivorMode&&game.phase!=="lobby"&&this.crowdCoversHero(x,y);
    if(import.meta.env.DEV)cameraStatus.heroCrowdCovered=crowd;
    if (environment||crowd) {

      this.coverSilhouette("hero-cover",frame,x,y,5100,alpha,1,undefined,game.survivorMode);
      if (weapon) {
        this.coverSilhouette("weapon-cover",weapon,x,y,5100+(weaponBehind(motion,dir,index)?-.1:.1),alpha,1,undefined,game.survivorMode);
      }
    }
  }
  private actor(
    key: string,
    name: string,
    motion: string,
    dir: number,
    x: number,
    y: number,
    time: number,
    depth: number,
    alpha = 1,
    scale = 1,
    height = 0,
  ) {
    if (isGraybox) {
      const color = key.startsWith("hero")
        ? 0xdec78b
        : key.startsWith("pet")
          ? 0x8abfa1
          : 0xc4766a;
      const radius = (isBossKind(name) ? 26 : 12) * scale;
      this.bars
        .fillStyle(color, alpha)
        .fillCircle(x, y - 12, radius)
        .lineStyle(2, 0x102016, 1)
        .strokeCircle(x, y - 12, radius);
      const angle = ((dir - 2) * Math.PI) / 4;
      this.bars
        .lineStyle(3, 0xe8e1c4, alpha)
        .lineBetween(
          x,
          y - 12,
          x + Math.cos(angle) * (radius + 8),
          y - 12 + Math.sin(angle) * (radius + 8),
        );
      return;
    }
    if (key === "hero") {
      this.hero(motion, dir, x, y, time, depth, alpha);
      return;
    }
    if(STATIONARY_MONSTERS.includes(name)) {
      // These source monsters have one fixed body direction and no walk cycle.
      dir=0;
      if(motion==="walk")motion="idle";
    }
    const shadowFrames = assets.animations[`${name}-shadow/${motion}/${dir}`];
    if (shadowFrames?.length) this.draw(key + "-shadow", shadowFrames[Math.floor(time * 9) % shadowFrames.length], x, y, -40, alpha * 0.46, scale);
    const frames =
      assets.animations[`${name}/${motion}/${dir}`] ??
      assets.animations[`${name}/idle/${dir}`];
    if (frames?.length) {
      const frame=frames[Math.floor(time * 9) % frames.length];
      this.draw(
        key,
        frame,
        x,
        y - height,
        depth,
        alpha,
        scale,
      );
      // Friendly summons remain locatable beneath intact original scenery.
      // Keep their source animation and invisibility alpha; enemies stay occluded.
      if(key.startsWith("pet-") && this.occluders.some(part=>coversActor(part,{x,y}))){
        if(game.survivorMode && game.classId==="taoist")
          this.draw(key+"-cover",frame,x,y-height,4090+depth/2000,alpha*.85,scale);
        else this.coverSilhouette(key+"-cover",frame,x,y-height,4090,alpha*.7,scale,0xbde5c4);
      }
    }
  }
  private fx(
    key: string,
    name: string,
    x: number,
    y: number,
    time: number,
    depth: number,
    scale = 1,
    frameRate = 10,
    rotation = 0,
    alpha = 1,
    flipX = false,
  ) {
    if (isGraybox) {
      this.bars
        .lineStyle(2, name.includes("fire") ? 0xd89f64 : 0x83b3c1, 0.65)
        .strokeCircle(x, y - 10, (name.includes("beam") ? 30 : 15) * scale);
      return;
    }
    const frames = assets.animations[name];
    if (frames?.length) {
      this.draw(
        key,
        frames[Math.floor(time * frameRate) % frames.length],
        x,
        y,
        depth,
        alpha,
        scale,
        true,
        rotation===0,
      );
      if(rotation||flipX) {
        const frame=assets.frames[frames[Math.floor(time*frameRate)%frames.length]];
        this.bodies.get(key)?.setFlipX(flipX).setOrigin(flipX?1-frame.originX/frame.width:frame.originX/frame.width,frame.originY/frame.height).setPosition(x,y).setRotation(rotation);
      }
    }
  }
  private label(id:number,text:string,x:number,y:number,color:string,alpha=1,size=12,loot=false) {
    this.seenLabels.add(id);
    let label=this.labels.get(id);
    if(!label){
      label=this.add.text(0,0,"",loot?
        {fontFamily:"system-ui, sans-serif",fontStyle:"600",resolution:3,backgroundColor:"#171109e6",
          padding:{x:5,y:2},stroke:"#171109",strokeThickness:1}:
        {fontFamily:"SimSun, Songti SC, serif",stroke:"#16130b",strokeThickness:3}).setOrigin(.5).setDepth(6000);
      if(loot) label.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
      this.labels.set(id,label);
    }
    label.setPosition(x,y).setText(text).setColor(color).setAlpha(alpha).setFontSize(size);
    return label;
  }
  update(_time: number, delta: number) {
    runtimeDiagnostics.timestamp(performance.now(),game.phase==="battle");
    if (!rendererReady) return;
    const measuredStart=import.meta.env.DEV?performance.now():0;
    this.retainedPages.clear();
    if(import.meta.env.DEV){renderMetrics.drawRequests=0;renderMetrics.culled=0;renderMetrics.ordinaryHealthBars=0;}
    const selection=game.phase==="lobby"?(lobbySelection??game):game;
    let live=new Set<string>();
    if(!isGraybox&&game.phase!=="lobby") {
      const look=resolveAppearance(game.classId,game.equipment);
      const kinds=new Set([...game.enemies,...game.pets,...this.corpses].map(actor=>actor.kind));
      live=this.assetIndex.pagesFor([look.body,look.body+'-shadow',...(look.weapon?[look.weapon]:[]),
        ...game.skills.flatMap(skill=>skillAssetModels(skill.id)),
        ...game.effects.map(effect=>effect.kind),...game.projectiles.map(p=>p.visual??p.skill??'fireball'),
        ...[...kinds].flatMap(kind=>[kind,kind+'-shadow'])]);
    }
    if(!this.prepareScene(selection,live)) {this.accumulator=0;return;}
    if (this.paintedMap !== selection.mapId) {
      this.paintGround(selection.mapId); this.corpses = []; this.lastEnemies.clear();
    }
    frameMS = frameMS * 0.95 + delta * 0.05;
    if (this.testVisualEpoch !== game.test.visualEpoch) {
      this.testVisualEpoch = game.test.visualEpoch;
      this.corpses = []; this.lastEnemies.clear();
    }
    if (this.lastRun !== game.runId) {
      this.lastRun = game.runId;
      this.nextFootstep = game.clock;
      this.rightFootstep = false;
      this.dangerMemory.clear();
      this.ordinaryBars.clear();
      this.corpses = [];
      this.lastEnemies.clear();
      this.accumulator = 0;
      this.autopilotClock=-1;this.autopilotAction={x:0,y:0};
      this.heroLook = { body: "dress-1", weapon: "weapon-8" };
      if(game.phase!=="lobby") void sounds.preloadMonsters(game.survivorMode
        ?openingMonsters(game.mapId):sceneMonsterKinds(game.mapId,game.classId));
    }
    if (game.phase === "battle") {
      const axes = this.movementInput.axes;
      let x = axes.x,
        y = axes.y;
      const previousHeld=inputDiagnostics.held,previousEvent=inputDiagnostics.last;
      inputDiagnostics.last = this.movementInput.lastEvent;
      inputDiagnostics.held = [...this.movementInput.held].join(" ") || "无";
      inputDiagnostics.x = x;
      inputDiagnostics.y = y;
      if(game.mode==="test" && (previousHeld!==inputDiagnostics.held || previousEvent!==inputDiagnostics.last))game.emit();
      const p = this.input.activePointer;
      if (this.drag && p.isDown && x === 0 && y === 0) {
        x = Phaser.Math.Clamp((p.x - this.drag.x) / 45, -1, 1);
        y = Phaser.Math.Clamp((p.y - this.drag.y) / 45, -1, 1);
      }
      if(x===0 && y===0){x=game.touchInput.x;y=game.touchInput.y;}
      game.input = { x, y };
      const manual = this.movementInput.held.size > 0 || !!(this.drag && p.isDown) ||
        game.touchInput.x !== 0 || game.touchInput.y !== 0;
      this.accumulator +=
        game.mode === "test" && game.test.pose !== "live"
          ? 0
          : Math.min(delta / 1000, 0.1) *
            (game.mode === "test" ? game.test.speed : 1);
      while (this.accumulator >= 1 / 60) {
        if(game.mode==="test" && game.test.autowalk && !manual) {
          if(game.clock>=this.autopilotClock){
            this.autopilotAction=simulationInput(game,this.autopilotAction);
            this.autopilotClock=game.clock+1/6;
          }
          game.input=this.autopilotAction;
        }
        game.step(1 / 60);
        this.accumulator -= 1 / 60;
      }
    } else {
      this.accumulator = 0;
      this.drag = null;
    }
    const finalBossId = game.survival.finalBossId;
    const finalEncounter = finalBossId > 0 && !game.survival.finalBossDefeated;
    sounds.syncMusic(game.mapId, game.phase, game.enemies.some(e => e.hp > 0 && isBossKind(e.kind)),
      game.survivorMode||game.phase==="lobby", finalEncounter);
    if (game.phase !== "lobby") {
      const audio=game.audioEvents.splice(0);
      for (const key of audio) sounds.play(key);
      if(game.mode==="test" && audio.some(key=>key==="hurt" || key==="death" || key.startsWith("monster:")))game.emit();
      if(game.phase==="battle"){
      if (game.player.moving && game.clock >= this.nextFootstep) {
        sounds.play(game.survivorMode ? footstepKey(game.mapId, this.rightFootstep) : 'step');
        this.rightFootstep = !this.rightFootstep;
        this.nextFootstep = game.clock + 0.34;
      }
      }
    } else game.audioEvents = [];
    this.seen.clear();
    this.seenLabels.clear();
    this.bars.clear();
    this.danger.clear();
    const groundDepth=game.survivorMode?DANGER_DEPTH:1900;
    if(this.danger.depth!==groundDepth)this.danger.setDepth(groundDepth);
    const lootLabels:Phaser.Geom.Rectangle[]=[];
    if(game.survivorMode)for(const chest of game.survival.chests){
      const {x,y,eligible}=chest;
      if(!this.inView(x-65,y-50,130,70))continue;
      this.draw('chest-'+chest.id,eligible?'item/金币（超）':'item/金币（大）',x,y,-30,1,1,false);
      if(this.occluders.some(part=>coversActor(part,chest)))continue;
      const name=eligible?(eligibleEvolutions(game).length?'可进化':game.survival.storedEvolution?'金箱强化':'进化金箱'):'强化宝箱';
      lootLabels.push(this.label(-4000000-chest.id,name,x,y-27,eligible?'#ffe29a':'#c5e9ff',1,12,true).getBounds());
    }
    const challenge = game.survival.challenge;
    if (game.survivorMode && challenge.status === 'active' && challenge.ward) {
      const {x, y} = challenge.ward;
      this.danger.fillStyle(0x80c2a4, .14).fillCircle(x, y, WARD_RADIUS);
      this.danger.lineStyle(3, 0x19372c, .95).strokeCircle(x, y, WARD_RADIUS);
      this.danger.lineStyle(1, 0xb1ebd0, 1).strokeCircle(x, y, WARD_RADIUS - 2);
    }
    const t = game.clock;
    if (game.phase === "lobby") {
      const preview=game.survivorMode?getWorldLayout(selection.mapId)?.spawn:null;
      const x=preview?.x??WORLD.w/2+80,y=preview?.y??WORLD.h/2;
      this.centerCamera(x-10,y+(preview?this.scale.height*.25/this.zoom():0));
      this.actor(
        "hero",
        selection.classId,
        "idle",
        5,
        x,
        y,
        _time / 1000,
        100,
      );
      const previewOffsets=[[230,-150],[310,100],[-110,170],[-220,-140]];
      (game.survivorMode?openingMonsters(selection.mapId):MAPS[selection.mapId].monsterPool).slice(0,previewOffsets.length).forEach((kind,i) => {
        const [dx,dy]=previewOffsets[i];
        this.actor(
          "lobby-" + i,
          kind,
          "idle",
          i,
          x + dx,
          y + dy,
          _time / 1000,
          y + dy,
        );
      });
    } else {
      this.centerCamera(game.player.x, game.player.y);
      this.ordinaryBars=game.survivorMode
        ?ordinaryHealthBarIds(game.enemies,game.player,this.visibleView??undefined,visualPreferences.effects,this.ordinaryBars)
        :new Set();
      const liveIds=new Set(game.enemies.map(e=>e.id));
      for (const [id, e] of this.lastEnemies)
        if (!liveIds.has(id) && e.hp <= 0)
          this.corpses.push({
            kind: e.kind,
            dir: e.dir,
            x: e.x,
            y: e.y,
            at: t,
          });
      this.lastEnemies = new Map(game.enemies.map((e) => [e.id, e]));
      this.corpses = this.corpses.filter((c) => t - c.at < 1);
      this.corpses
        .slice(-40)
        .forEach((c, i) =>
          this.actor(
            "corpse-" + i,
            c.kind,
            "death",
            c.dir,
            c.x,
            c.y,
            Math.min(0.9, t - c.at),
            c.y,
            1 - (t - c.at),
          ),
        );
      const activeZones=new Set<string>();
      for (const e of game.enemies) {
        const airborne=e.bossJumpTarget && game.clock>=(e.bossJumpWindupUntil ?? Infinity) && game.clock<(e.bossJumpUntil ?? 0);
        const jumpHeight=airborne ? Math.sin(Math.PI*Math.max(0,Math.min(1,(game.clock-(e.bossJumpWindupUntil ?? 0))/0.6)))*75 : 0;
        const motion =
          e.dormant ? "stone" : (e.awakenAt ?? 0)>game.clock ? "awaken" : e.windup > 0 || e.rift || e.shock || e.rangedFireAt !== undefined || e.stompAt !== undefined || (e.chargeWindupUntil ?? 0) > game.clock ? "attack" : t - e.hitAt < 0.17 ? "hurt" : "walk";
        const scale = eliteScale(e);
        this.actor(
          "enemy-" + e.id,
          e.kind,
          motion,
          e.dir,
          e.x,
          e.y,
          motion === "awaken" ? e.kind==="chulong" ? Math.min(9,Math.floor((game.clock-((e.awakenAt ?? 0)-1))*10))/9 : Math.min(5,Math.floor((game.clock-((e.awakenAt ?? 0)-0.8))/0.8*6))/9 : t - e.born,
          e.y,
          1,
          scale,
          jumpHeight,
        );
        const tint=poisonTint(e,game.clock);
        if(tint!==undefined)this.bodies.get("enemy-"+e.id)?.setTint(tint);
        const insight=enemyInsight(game,e);
        if(insight&&this.inView(e.x-200,e.y-110,400,120))this.label(-1000000-e.id,insight,e.x,e.y-90,"#e6dfaf",1,11);
        const cue=enemyActionCue(e,t,game.survivorMode);
        const ordinaryBar=e.hp<e.maxHp&&(!game.survivorMode||isBossKind(e.kind)||this.ordinaryBars.has(e.id));
        if ((e.elite || ordinaryBar || insight || cue)&&this.inView(e.x-90,e.y-110,180,120)) {
          if(import.meta.env.DEV&&!e.elite&&!isBossKind(e.kind))renderMetrics.ordinaryHealthBars++;
          const elite=e.elite&&!isBossKind(e.kind),w=isBossKind(e.kind)?72:elite?64:32,h=elite?8:4,y=elite?(this.bodies.get("enemy-"+e.id)?.getBounds().top??e.y-92)-(game.survivorMode?22:12):e.y-58;
          this.bars.fillStyle(0x100706,.95).fillRect(e.x-w/2-2,y-2,w+4,h+4);
          this.bars.fillStyle(elite?0xe5a248:0xb23832,1).fillRect(e.x-w/2,y,w*Math.max(0,e.hp/e.maxHp),h);
          if(elite){
            this.bars.lineStyle(1,0xd9b36d,.9).strokeRect(e.x-w/2-2,y-2,w+4,h+4);
            const label=this.label(-2000000-e.id,cue?.text??(game.survivorMode&&game.survival.challenge.status==='active'&&game.survival.challenge.enemyId===e.id?'悬赏 · ':'精英 · ')+monsterName(e.kind),e.x,y-14,cue?.state==='windup'?'#ffe5ce':'#ffd398',1,cue?14:12);
            const backed=cue||game.survivorMode;
            const background=backed?'#21160eea':'rgba(0,0,0,0)',padding=backed?4:0;
            if(label.style.backgroundColor!==background)label.setBackgroundColor(background);
            if(label.padding.left!==padding)label.setPadding(padding,backed?2:0);
          }
          if(cue){
            if(!elite){
              const label=this.label(-3000000-e.id,cue.text,e.x,y-14,'#ffe5ce',1,14);
              if(label.style.backgroundColor!=='#21160e')label.setBackgroundColor('#21160e');
              if(label.padding.left!==4)label.setPadding(4,2);
            }
            const cy=y+h+5;
            this.bars.fillStyle(0x160e09,.95).fillRect(e.x-w/2-1,cy-1,w+2,6);
            this.bars.fillStyle(cue.state==='windup'?0xdb5142:0xd4c17f,1).fillRect(e.x-w/2,cy,w*cue.progress,4);
            // Fixed end marks and text preserve meaning without color or flashing.
            this.bars.lineStyle(1,0xffe5ce,.95).lineBetween(e.x-w/2,cy-1,e.x-w/2,cy+5).lineBetween(e.x+w/2,cy-1,e.x+w/2,cy+5);
          }
        }
        if(e.elite||isBossKind(e.kind)){
          const zones=enemyDangerZones(e,t,game.survivorMode);
          for(const zone of zones){
            drawDanger(this.danger,zone,0,game.survivorMode&&visualPreferences.reduceFlash,game.survivorMode,zone.shape!=='sector'&&zone.rift?signature(e.kind).color:undefined);
            if(!game.survivorMode){activeZones.add(zone.id);this.dangerMemory.set(zone.id,zone);}
          }
          if(game.survivorMode&&!isGraybox){
            // A ranged windup or charge trail can have no ground warning.
            for(let j=0;j<Math.max(1,zones.length);j++){
              enemyMagic(e,zones[j],t,visualPreferences.reduceFlash).forEach((f,i)=>
                this.fx('enemy-magic-'+e.id+'-'+j+'-'+i,f.name,f.x,f.y,f.time,f.depth,f.scale,12,0,f.alpha));
            }
          }
        }else{
          const layer=game.survivorMode?this.danger:this.bars;
          if(e.windup>0)layer.fillStyle(0xf1b070,.22).fillEllipse(e.x,e.y+1,52,25);
          if(e.chargeTarget&&(e.chargeWindupUntil??0)>game.clock){
            drawDanger(layer,{shape:'lane',id:'charge',x:e.x,y:e.y,toX:e.chargeTarget.x,toY:e.chargeTarget.y,
              width:64,charge:true,progress:0,until:e.chargeWindupUntil!},0,false,game.survivorMode);
          }
          if((e.awakenAt??0)>game.clock)this.danger.fillStyle(0xe7803e,.28).fillCircle(e.x,e.y,42);
        }
      }
      for(const [id,zone] of this.dangerMemory){
        if(activeZones.has(id))continue;
        const living=game.enemies.some(e=>e.id===Number(id.split(':')[0])&&e.hp>0);
        if(!game.survivorMode&&living&&t>=zone.until&&t-zone.until<.25)drawDanger(this.danger,zone,1-(t-zone.until)/.25);
        else this.dangerMemory.delete(id);
      }
      for (const p of game.pets) {
        const hurt=t<(p.hitUntil ?? 0);
        this.actor(
          "pet-" + p.id,
          p.kind,
          hurt ? "hurt" : t < p.attackUntil ? "attack" : "walk",
          p.dir,
          p.x,
          p.y,
          hurt ? t-((p.hitUntil ?? 0)-PET_HIT_WINDOW) : t - p.born,
          p.y,
          invisible(game,p.id) ? 0.4 : 1,
          p.source==="skeleton"&&legion(game)?1.18:1,
        );
        if(!game.survivorMode)this.bars
          .lineStyle(1, 0x83c88a, 0.8)
          .strokeEllipse(p.x, p.y + 3, 32, 16);
        this.bars
          .fillStyle(0x19351b, 0.9)
          .fillRect(p.x - 18, p.y - 54, 36, 3)
          .fillStyle(0x8bbd79, 1)
          .fillRect(p.x - 18, p.y - 54, (36 * p.hp) / p.maxHp, 3);
      }
      const mouse=this.cameras.main.getWorldPoint(this.input.activePointer.x,this.input.activePointer.y);
      for (const d of game.drops) {
        if(!this.inView(d.x-180,d.y-200,360,240))continue;
        for(const [i,part] of dropVisuals(d).entries()) {
          const key=`drop-${d.id}-${i}`;
          this.draw(key+"-shadow",part.frame,d.x+part.dx+1,d.y+part.dy-1,-31,.45,1,false);
          this.bodies.get(key+"-shadow")?.setTintFill(0);
          this.draw(key,part.frame,d.x+part.dx,d.y+part.dy,-30,1,1,false);
        }
        if(this.showLootNames || game.mode==="test" && game.test.lootLabels || d.itemId || d.heal || Math.hypot(mouse.x-d.x,mouse.y-d.y)<24) {
          if(this.occluders.some(part=>coversActor(part,d)))continue;
          const label=this.label(-d.id,lootName(d),d.x,d.y-23,d.heal ? "#ffc5a7" : "#ffe3a0",1,13,true);
          let bounds=label.getBounds();
          for(let shift=0;shift<9 && lootLabels.some(old=>Phaser.Geom.Intersects.RectangleToRectangle(old,bounds));shift++) {
            label.y-=19;bounds=label.getBounds();
          }
          lootLabels.push(bounds);
        }
      }
      for (const p of game.projectiles)
        this.fx(
          "p-" + p.id,
          p.visual === "poison" ? "poison" : p.visual === "womaFlame" ? "womaFlame/"+Math.floor(p.dir/2) : (p.visual === "arrow" ? "arrow" : p.skill ?? "fireball") + "/" + p.dir,
          p.x,
          p.y - (p.height ?? 0),
          t,
          Math.max(2200,p.y+300),
          p.visual === "poison" ? 0.55 : 0.8,
        );
      const visual=game.survivorMode?visualPreferences:DEFAULT_VISUAL;
      for (const f of game.effects) {
        if (f.kind === "firewall") {
          const r = f.radius / 64;
          [
            [0, 0],
            [-30, 0],
            [30, 0],
            [0, -18],
            [0, 18],
          ].forEach(([x, y], i) =>
            this.fx(
              "fx-" + f.id + "-" + i,
              "firewall",
              f.x + x * r,
              f.y + y * r,
              t + i * 0.1,
              40,
              r,10,0,effectOpacity(f.kind,visual.effects),
            ),
          );
        } else {
          effectSprites(f,classicSpells,stormSpells).forEach((sprite,index)=>this.fx(
            "fx-" + f.id+"-"+index,
            sprite.animation,
            sprite.x,
            sprite.y,
            sprite.time,
            f.ground?DANGER_DEPTH-1:sprite.depth,
            sprite.scale??(["explosion", "ice", "nova", "repulse"].includes(f.kind)
              ? Math.max(0.8, f.radius / 120)
              : 1),
            sprite.frameRate,sprite.rotation,(f.alpha??1)*effectOpacity(f.kind,visual.effects)*
              (visual.reduceFlash&&(wooolEffects.some(k=>k===f.kind)||f.kind==='nova'||f.kind==='beam')?.5:1),sprite.flipX,
          ));
        }
      }
      if(game.phase==="dead" && game.player.hp<=0)this.deathStartedAt ??= _time;
      else this.deathStartedAt=null;
      const hero=heroPose(game,_time/1000,this.deathStartedAt===null ? 0 : (_time-this.deathStartedAt)/1000);
      if(game.mode==="test" && game.test.showDetection)this.bars.lineStyle(2,0x71c9e8,.55).strokeCircle(game.player.x,game.player.y,game.detectionRange);
      this.actor(
        "hero",
        game.classId,
        hero.motion,
        hero.dir,
        game.player.x,
        game.player.y,
        hero.time,
        game.player.y + 0.5,
        invisible(game,0) ? 0.4 : 1,
      );
      if(!visual.reduceFlash && hero.motion==="hurt" && t-(game.player.hitUntil-.45)<.09)
        for(const key of ["hero","hero-weapon","hero-cover","weapon-cover"])this.bodies.get(key)?.setTint(0xff9890);
      if (hero.motion!=="death" && t < game.player.shieldUntil)
        this.fx(
          "shield",
          "shield",
          game.player.x,
          game.player.y,
          t,
          game.player.y + 1,
          1,
        );
      if(hero.motion!=="death"&&game.player.hp>0){
        const {x,y}=game.player;
        if(game.survivorMode){
          let threat:string|undefined;
          for(const e of game.enemies){
            threat=heroThreat(game,e);
            if(threat)break;
          }
          drawHeroFooting(this.danger,game.player,!!threat);
          if(threat)this.label(-5000000,threat,x,y+25,'#ffd6a1',1,13,true);
        }else this.bars.lineStyle(1,0xe4cc83,.65).strokeEllipse(x,y+3,30,15);
      }
      for (const f of floatingPresentation(game.floating,visual.numbers))this.label(f.id,f.text,f.x,f.y,f.color,Math.min(1,f.life*2),15);
    }
    for (const [id, label] of this.labels)
      if (!this.seenLabels.has(id)) {
        label.destroy();
        this.labels.delete(id);
      }
    for (const [key, image] of this.bodies)
      if (!this.seen.has(key)) {
        image.setVisible(false);
        if(game.survivorMode&&this.pool.length>=512)image.destroy();else this.pool.push(image);
        this.bodies.delete(key);
      }
    // Sweep only between loader batches, after dead sprites have left the display list.
    // Visible actors, retained corpses, current equipment and the whole current chapter
    // stay pinned. Hidden pooled Images must release their Frame before its Texture.
    if(!this.load.isLoading()&&performance.now()>=this.nextResourceSweep){
      this.nextResourceSweep=performance.now()+5000;
      for(const sprite of this.bodies.values())this.retainedPages.add(sprite.texture.key);
      const loaded=new Set(assets.pages.filter(p=>this.textures.exists(p.key)).map(p=>p.key));
      const unused=unusedAtlasPages(assets.pages,loaded,this.retainedPages);
      if(unused.length){
        const retiring=new Set(unused);
        for(const sprite of this.pool)if(retiring.has(sprite.texture.key))sprite.setTexture('__DEFAULT');
        for(const key of unused){this.textures.remove(key);this.cache.json.remove(key);loaded.delete(key);}
        renderMetrics.evictedAtlases+=unused.length;
      }
      const residency=atlasResidency(assets.pages,loaded);
      renderMetrics.atlasPages=residency.pages;renderMetrics.atlasRGBABytes=residency.rgbaBytes;
    }
    if(import.meta.env.DEV){renderMetrics.updateMS=performance.now()-measuredStart;renderMetrics.bodies=this.bodies.size;renderMetrics.labels=this.labels.size;renderMetrics.pool=this.pool.length;}
  }
}
let engine: Phaser.Game | null = null;
/** Draw from Phaser's resident originals, including lazily loaded equipment. */
export function drawSurvivorArt(ctx: CanvasRenderingContext2D, name: string, portrait = false) {
  if (!engine || !assets) return false;
  const direction = 4;
  const appearance = portrait ? resolveAppearance(game.classId, game.equipment) : null;
  const body = appearance && assets.animations[`${appearance.body}/idle/${direction}`]?.[0];
  const index = body ? Number(body.split("/").at(-1)) : 0;
  const weapon = appearance?.weapon && assets.animations[`${appearance.weapon}/idle/${direction}`]
    ?.find(frame => Number(frame.split("/").at(-1)) === index);
  const names = portrait
    ? (weapon && weaponBehind("idle", direction, index) ? [weapon, body] : [body, weapon])
    : [name.startsWith("item/") && assets.frames[name.replace("item/", "package/")]
      ? name.replace("item/", "package/") : name];
  const layers = names.flatMap(key => {
    const meta = key && assets.frames[key];
    if (!meta || !engine!.textures.exists(meta.texture)) return [];
    const frame = engine!.textures.getFrame(meta.texture, key);
    const image=frame?.source.image;
    if (!frame || !image || image instanceof Uint8Array) return [];
    return [{frame, image, x: portrait ? -meta.originX : 0, y: portrait ? -meta.originY : 0}];
  });
  if (!layers.length || (portrait && layers.length !== names.filter(Boolean).length)) return false;
  const left = Math.min(...layers.map(layer => layer.x));
  const top = Math.min(...layers.map(layer => layer.y));
  const width = Math.max(...layers.map(layer => layer.x + layer.frame.cutWidth)) - left;
  const height = Math.max(...layers.map(layer => layer.y + layer.frame.cutHeight)) - top;
  const scale = Math.min((ctx.canvas.width - 4) / width, (ctx.canvas.height - 4) / height);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.imageSmoothingEnabled = false;
  for (const {frame, image, x, y} of layers) {
    ctx.drawImage(image, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight,
      (ctx.canvas.width - width * scale) / 2 + (x - left) * scale,
      (ctx.canvas.height - height * scale) / 2 + (y - top) * scale,
      frame.cutWidth * scale, frame.cutHeight * scale);
  }
  return true;
}
export function liveFramePosition(frame:string) {
  const meta=assets?.frames[frame];
  if(!meta||!engine?.textures.exists(meta.texture)) return;
  const found=engine.textures.getFrame(meta.texture,frame);
  if(found) return {x:found.cutX,y:found.cutY};
}
function boot() {
  if (engine) return;
  engine = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "world",
    backgroundColor: isGraybox ? "#1d271f" : "#100c08",
    // Native image loading avoids copying large atlases through XHR/blob buffers.
    loader: { imageLoadType: "HTMLImageElement" },
    pixelArt: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scene: [BattleScene],
    audio: { noAudio: true },
    render: { roundPixels: true },
    fps: { target: 60 },
  });
}

// A read-only view of the same atlas used by the battlefield. Rehearsals never
// instantiate a second Phaser game, advance the run or write to its RNG.
export function previewSprite(ctx:CanvasRenderingContext2D,key:string,age:number,x:number,y:number,scale:number,fps:number,loop:boolean){
 if(!assets||!engine||age<0)return;
 const names=assets.animations[key];
 if(!names?.length)return;
 const i=Math.floor(age*fps);
 const name=names[loop?i%names.length:i];
 const meta=assets.frames[name];
 if(!meta)return;
 if(!engine.textures.exists(meta.texture)){
  engine.scene.getScene<BattleScene>('battle')?.requestPreview(meta.texture);
  return;
 }
 const frame=engine.textures.getFrame(meta.texture,name);
 const img=frame?.source.image;
 if(!img||img instanceof Uint8Array)return;
 ctx.drawImage(img,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,x-meta.originX*scale,y-meta.originY*scale,frame.cutWidth*scale,frame.cutHeight*scale);
}
export function previewTerrain(ctx:CanvasRenderingContext2D){
 if(!engine?.textures.exists('terrain'))return;
 const img=engine.textures.get('terrain').getSourceImage();
 if(!(img instanceof HTMLCanvasElement||img instanceof HTMLImageElement))return;
 const {width:w,height:h}=ctx.canvas;
 ctx.drawImage(img,Math.max(0,Math.min(img.width-w,game.player.x-w/2)),Math.max(0,Math.min(img.height-h,game.player.y-h/2)),w,h,0,0,w,h);
}
