const codes: Record<string, string> = {
  w: "KeyW",
  a: "KeyA",
  s: "KeyS",
  d: "KeyD",
  ArrowUp: "ArrowUp",
  ArrowLeft: "ArrowLeft",
  ArrowDown: "ArrowDown",
  ArrowRight: "ArrowRight",
};
export function movement(keys: ReadonlySet<string>) {
  return {
    x:
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft")),
    y:
      Number(keys.has("KeyS") || keys.has("ArrowDown")) -
      Number(keys.has("KeyW") || keys.has("ArrowUp")),
  };
}
export class MovementInput {
  readonly held = new Set<string>();
  lastEvent = "尚未收到方向按键";
  constructor(
    private target: EventTarget,
    private active: () => boolean,
    private onPotion?:()=>void,
  ) {
    target.addEventListener("keydown", this.down, { capture: true });
    target.addEventListener("keyup", this.up, { capture: true });
  }
  private down = (raw: Event) => {
    const e = raw as KeyboardEvent;
    const code =
      e.code || codes[e.key?.length === 1 ? e.key.toLowerCase() : e.key];
    const potion=code==="KeyQ" || e.key?.toLowerCase()==="q";
    if (!Object.values(codes).includes(code) && !(potion && this.onPotion)) return;
    this.lastEvent = `${e.code || "无 code"} / ${e.key}`;
    const element = e.target as HTMLElement | null;
    if (
      !this.active() ||
      e.metaKey ||
      e.ctrlKey ||
      element?.closest?.("input, textarea, select, [contenteditable=true]")
    )
      return;
    if(potion){if(!e.repeat)this.onPotion?.();e.preventDefault();return;}
    // A repeat after pause/focus reset is not a fresh movement gesture.
    if(e.repeat && !this.held.has(code))return;
    this.held.add(code);
    e.preventDefault();
  };
  private up = (raw: Event) => {
    const e = raw as KeyboardEvent;
    this.held.delete(
      e.code || codes[e.key?.length === 1 ? e.key.toLowerCase() : e.key],
    );
  };
  get axes() {
    return movement(this.held);
  }
  clear() {
    this.held.clear();
  }
  destroy() {
    this.target.removeEventListener("keydown", this.down, { capture: true });
    this.target.removeEventListener("keyup", this.up, { capture: true });
  }
}
export const inputDiagnostics = {
  last: "尚未收到方向按键",
  held: "无",
  x: 0,
  y: 0,
};

/** Reset before accepting input for a new scene. The first painted frame may
 * arrive later, after the player has already pressed a key or started a drag. */
export function clearOnPhaseChange(
 source:Pick<import('./game').Game,'phase'|'runId'|'mapId'|'subscribe'>,
 clear:()=>void,
){
 let {phase,runId,mapId}=source;
 return source.subscribe(()=>{
  if(source.phase===phase&&source.runId===runId&&source.mapId===mapId)return;
  ({phase,runId,mapId}=source);
  clear();
 });
}
