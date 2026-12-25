import type {Game} from './game';
import type {RunLibrary} from './run-library';
/** Diagnostic timings are local only; no upload and no measured-memory claim. */
export const saveMetrics={writes:0,failures:0,snapshotMS:0,serializeMS:0,writeMS:0,characters:0};
export function writeSurvivalCheckpoint(g:Game,library:RunLibrary){
 const start=performance.now();
 const checkpoint=g.snapshotSurvival();
 saveMetrics.snapshotMS=performance.now()-start;
 if(checkpoint)library.save(checkpoint);
 return checkpoint;
}
