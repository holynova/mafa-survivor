import { SurvivorApp } from "./SurvivorApp";
import React from "react";
import { createRoot } from "react-dom/client";
import { readSurvivalSave } from "./survivor-save";
const Classic = React.lazy(async()=>({default:(await import("./App")).App}));
import { initializeGameAssets,renderMetrics,setLobbyAssetSelection } from "./renderer";
import "./style.css";
import { game } from "./game";

const survivor=new URLSearchParams(location.search).has("survivor");
game.survivorMode=survivor;
let last:ReturnType<typeof readSurvivalSave>=null;
if(survivor){
  try{last=readSurvivalSave(localStorage);}catch{/* The lobby explains blocked storage. */}
}
setLobbyAssetSelection(last?.state.classId??(survivor?"warrior":game.classId),last?.state.mapId??game.mapId);
const root = createRoot(document.getElementById("root")!);
root.render(survivor ? <SurvivorApp /> : <React.Suspense fallback={null}><Classic /></React.Suspense>);
initializeGameAssets();

// Development-only simulation handle for reproducible browser QA and profiling.
declare global {
  interface Window {
    __MAFA__?: typeof game;
    __MAFA_RENDER__?: typeof renderMetrics;
  }
}
if (import.meta.env.DEV) {window.__MAFA__ = game;window.__MAFA_RENDER__=renderMetrics;}
