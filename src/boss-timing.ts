/** Seconds; shared by damage scheduling and warning progress. Legacy timings stay intact. */
export function shockWindup(kind:string,survivorMode:boolean){
 if(kind==='chulong')return .9;
 return survivorMode&&kind==='zumaLord'?1.15:.8;
}
export function stompWindup(kind:string,survivorMode:boolean){
 if(kind==='corpseKing')return survivorMode?1.25:1;
 if(survivorMode&&kind==='overlord')return 1.2;
 if(survivorMode&&kind==='redMoon')return 1.35;
 if(survivorMode&&kind==='whiteBoar')return 1.1;
 return .9;
}
export function stompRecovery(kind:string,survivorMode:boolean){
 if(survivorMode&&(kind==='corpseKing'||kind==='overlord'))return 1.6;
 return survivorMode&&(kind==='redMoon'||kind==='whiteBoar')?2.2:1;
}

/** Radius in world pixels, shared by warnings and the resolved hit. */
export function stompRadius(kind:string,survivorMode:boolean){
 return survivorMode&&kind==='redMoon'?110:130;
}
