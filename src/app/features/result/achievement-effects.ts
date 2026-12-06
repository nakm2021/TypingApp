import { GameResult } from '../../models/app.models';

interface Route {
  name: string;
  icon: string;
  hue: number;
  step: number;
  unit: string;
  value: (result: GameResult) => number;
}

const routes: Route[] = [
  {name:'流星便',icon:'☄️',hue:205,step:100,unit:'点',value:r=>r.score},
  {name:'鶴の舞',icon:'🪶',hue:320,step:50,unit:'正解打鍵',value:r=>r.correctKeys},
  {name:'花火大会',icon:'🎆',hue:18,step:25,unit:'コンボ',value:r=>r.maxCombo},
  {name:'紙吹雪パレード',icon:'🎊',hue:275,step:2,unit:'問クリア',value:r=>r.completedQuestions},
  {name:'音速列車',icon:'🚄',hue:170,step:50,unit:' KPM',value:r=>r.correctKeys>=20?r.kpm:0},
  {name:'水晶庭園',icon:'💎',hue:185,step:10,unit:'打鍵以上・ノーミス',value:r=>r.mistakes===0?r.correctKeys:0},
  {name:'逆転キッチン',icon:'🍳',hue:42,step:10,unit:'正解打鍵以上・ミスから復帰',value:r=>r.mistakes>0&&r.completedQuestions>0?r.correctKeys:0},
  {name:'深海探査',icon:'🐙',hue:230,step:30,unit:'秒プレイ',value:r=>r.mode==='endless'?r.elapsedSeconds:0},
  {name:'初級どうぶつ園',icon:'🐾',hue:100,step:1,unit:'問クリア・初級',value:r=>r.difficulty==='beginner'?r.completedQuestions:0},
  {name:'上級魔法陣',icon:'🔮',hue:290,step:1,unit:'問クリア・上級',value:r=>r.difficulty==='advanced'?r.completedQuestions:0},
];

const tiers=['序章','点火','加速','共鳴','転調','満開','飛翔','極光','最高潮','フィナーレ'];

export const achievementEffects = routes.flatMap((route, family) =>
  tiers.map((tier, index) => {
    const level=index+1;
    const threshold=route.step*level;
    return {
      id:`achievement-${family}-${level}`,
      name:`${route.name}・${tier}`,
      icon:route.icon, hue:(route.hue+index*11)%360, family, level,
      condition:`${threshold}${route.unit}`,
      matches:(result: GameResult) => route.value(result)>=threshold,
    };
  }),
);

export function selectAchievement(result: GameResult): typeof achievementEffects[number] | undefined {
  // 条件を満たした各経路の最高段階から一つ選ぶ。
  const candidates=achievementEffects.filter((effect,index) =>
    effect.matches(result) &&
    (achievementEffects[index+1]?.family!==effect.family || !achievementEffects[index+1].matches(result)),
  );
  return candidates[Math.floor(Math.random()*candidates.length)];
}

export function drawAchievement(
  ctx: CanvasRenderingContext2D, effect: typeof achievementEffects[number],
  width: number, height: number, time: number,
) {
  const count=24+effect.level*6;
  for(let i=0;i<count;i++){
    const speed=.12+effect.level*.015;
    const phase=i/count, angle=phase*Math.PI*2+time*(.7+effect.level*.12);
    const drift=(phase+time*speed)%1;
    const radius=drift*Math.min(width,height)*.58;
    const x=width*(.5+.42*Math.sin(angle*(1+effect.family%3)))+Math.cos(angle)*radius*.25;
    const y=height*(effect.family%2===0?drift:1-drift);
    const size=2+effect.level*.6+i%5;
    ctx.fillStyle=`hsla(${effect.hue+i%17} 90% 68% / .75)`;
    ctx.strokeStyle=ctx.fillStyle;
    ctx.beginPath();
    switch(effect.family){
      case 0: ctx.moveTo(x,y);ctx.lineTo(x-40,y-22);ctx.stroke();break;
      case 1: ctx.ellipse(x,y,size*2,size/2,angle,0,7);ctx.fill();break;
      case 2: ctx.arc(width/2+Math.cos(angle)*radius,height/2+Math.sin(angle)*radius,size/2,0,7);ctx.fill();break;
      case 3: ctx.fillRect(x,y,size,size*1.7);break;
      case 4: ctx.fillRect((phase*width+time*320)%width,y,45+size*4,2);break;
      case 5: ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.fill();break;
      case 6: ctx.fillText(['✦','✧','⋆'][i%3],x,y);break;
      case 7: ctx.arc(x,y,size*1.3,0,7);ctx.stroke();break;
      case 8: ctx.arc(x,y,size,0,7);ctx.arc(x+size,y-size,size/2,0,7);ctx.fill();break;
      case 9: ctx.arc(width/2,height/2,radius,angle,angle+.12);ctx.stroke();break;
    }
  }
}
