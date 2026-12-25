export const DIFFICULTIES=['story','normal','hard'] as const;
export type Difficulty=typeof DIFFICULTIES[number];
export const difficultyRules={
 story:{name:'轻松',hp:.8,damage:.65},
 normal:{name:'标准',hp:1,damage:1},
 hard:{name:'炼狱',hp:1.12,damage:1.2},
} satisfies Record<Difficulty,{name:string;hp:number;damage:number}>;
