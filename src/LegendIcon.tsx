const paths = {
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 1m6 0 4-1M5 13l4 1',
 records:'M6 3h13a2 2 0 0 1 2 2v2h-4m0-2a2 2 0 0 1 2-2M17 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2h10v2a2 2 0 0 0 2 2M6 17V3m3 5h5m-5 4h4',
 settings:'M9 5l1-3h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2-2v-2L2 9l2-3.5L7 6zM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
 check:'M4 12l5 5L20 6',
};
export function LegendIcon({name}:{name:keyof typeof paths}){
 return <svg aria-hidden="true" className="legend-icon" width="22" height="22" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
