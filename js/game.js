// Core gameplay: Israeli grade-level math curriculum by age, rising character, lives, levels
const clean=x=>Math.round(x*100)/100;
const rInt=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const wrapNeg=n=>n<0?`(${n})`:String(n);

const Game={
 age:11,level:1,score:0,earned:0,lives:2,maxLives:2,streak:0,running:false,pos:0,speed:0,last:0,lastT:undefined,isTrue:true,frozenUntil:0,

 // Age brackets aligned with Israeli school grades (גן through תיכון)
 tierInfo(age){
  if(age<=5)return{id:'kinder',grade:'גן (גיל 4–5)',topics:'חיבור עד 10',freeTopics:'חיבור עד 10',baseSpeed:0.17,allowNeg:false};
  if(age===6)return{id:'g1',grade:'כיתה א׳ (גיל 6)',topics:'חיבור וחיסור עד 20',freeTopics:'חיבור עד 20',baseSpeed:0.20,allowNeg:false};
  if(age<=8)return{id:'g2',grade:'כיתה ב׳ (גיל 7–8)',topics:'עד 100 והתחלת לוח הכפל',freeTopics:'חיבור דו-ספרתי עד 100 ו-3 מחוברים',baseSpeed:0.23,allowNeg:false};
  if(age===9)return{id:'g3',grade:'כיתה ג׳ (גיל 9)',topics:'לוח הכפל, חילוק וסדר פעולות',freeTopics:'חיבור עד 300 ו-3 מחוברים',baseSpeed:0.25,allowNeg:false};
  if(age===10)return{id:'g4',grade:'כיתה ד׳ (גיל 10)',topics:'כפל וחילוק מתקדם, סוגריים ושברים',freeTopics:'חיבור מאות ושברים עשרוניים',baseSpeed:0.26,allowNeg:false};
  if(age<=12)return{id:'g56',grade:'כיתה ה׳–ו׳ (גיל 11–12)',topics:'שברים, עשרוניים, אחוזים וסדר פעולות',freeTopics:'חיבור מאות, שברים ועשרוניים',baseSpeed:0.27,allowNeg:false};
  if(age<=14)return{id:'g78',grade:'חטיבה ז׳–ח׳ (גיל 13–14)',topics:'מספרים שליליים, חזקות, שורשים ואחוזים',freeTopics:'חיבור מספרים שליליים ועשרוניים',baseSpeed:0.29,allowNeg:true};
  return{id:'high',grade:'תיכון ומבוגרים (15+)',topics:'חזקות, שורשים, שליליים, אחוזים וכפל מהיר',freeTopics:'חיבור מהיר רב-איברי, שליליים ועשרוניים',baseSpeed:0.31,allowNeg:true};
 },

 // Free-mode generators (addition-only, scaled properly to each age bracket)
 buildFree(age,L){
  if(age<=5){
   const cap=Math.min(10,6+L);const a=rInt(1,cap-1),b=rInt(1,cap-a);
   return{parts:[a,'+',b],r:a+b};
  }
  if(age===6){
   const cap=Math.min(30,14+L*3);const a=rInt(2,cap-2),b=rInt(2,cap-a);
   return{parts:[a,'+',b],r:a+b};
  }
  if(age<=8){
   if(L>=2&&Math.random()<0.3){
    const a=rInt(4,20+L*3),b=rInt(4,20+L*3),c=rInt(2,15);
    return{parts:[a,'+',b,'+',c],r:a+b+c,slow:true,alts:[a+b+c+10,a+b+c-10]};
   }
   const hi=Math.min(95,35+L*10),a=rInt(10,hi),b=rInt(8,Math.max(12,100-a+L*5));
   return{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10]};
  }
  if(age===9){
   if(Math.random()<0.35){
    const a=rInt(12,45+L*6),b=rInt(12,45+L*6),c=rInt(8,30);
    return{parts:[a,'+',b,'+',c],r:a+b+c,slow:true,alts:[a+b+c+10,a+b+c-10]};
   }
   const a=rInt(35,140+L*25),b=rInt(25,130+L*20);
   return{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10,a+b+20]};
  }
  if(age===10){
   if(Math.random()<0.35){
    const a=rInt(1,9+L)+0.5,b=rInt(1,9+L)+(Math.random()<0.6?0.5:0);
    return{parts:[a,'+',b],r:clean(a+b),alts:[clean(a+b+1),clean(a+b-1)]};
   }
   const a=rInt(80,260+L*35),b=rInt(60,240+L*30);
   return{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10,a+b+100]};
  }
  if(age<=12){
   const k=Math.random();
   if(k<0.38){
    const a=rInt(1,9+L)+rInt(1,9)/10,b=rInt(1,9+L)+rInt(1,9)/10;
    return{parts:[a,'+',b],r:clean(a+b),slow:true,alts:[clean(a+b+1),clean(a+b-1),clean(a+b+0.2)]};
   }
   if(k<0.65){
    const d=pick([4,5,8,10]),n1=rInt(1,d-1),n2=d-n1+(Math.random()<0.5?0:d);
    return{parts:[`${n1}/${d}`,'+',`${n2}/${d}`],r:clean((n1+n2)/d),slow:true,alts:[clean((n1+n2)/d+1),n1+n2]};
   }
   const a=rInt(120,380+L*45),b=rInt(110,360+L*40);
   return{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10,a+b+20]};
  }
  // Ages 13+: signed addition, decimals, and multi-term mental sums
  const k=Math.random();
  if(k<0.45){
   const a=rInt(-35-L*5,35+L*5)||-12,b=rInt(-35-L*5,35+L*5)||15;
   const negA=a<0?a:-Math.abs(a); // guarantee at least one negative
   return{parts:[wrapNeg(negA),'+',wrapNeg(b)],r:negA+b,alts:[Math.abs(negA)+Math.abs(b),-(negA+b)]};
  }
  if(k<0.75){
   const a=clean(rInt(25,180+L*15)/10),b=clean(rInt(-120,160)/10)||4.5;
   return{parts:[wrapNeg(a),'+',wrapNeg(b)],r:clean(a+b),slow:true,alts:[clean(a+b+1),clean(a+b-1)]};
  }
  const a=rInt(-30,50),b=rInt(15,60),c=rInt(-40,-5);
  return{parts:[wrapNeg(a),'+',b,'+',wrapNeg(c)],r:a+b+c,slow:true,alts:[a+b-c,a+b+c+10]};
 },

 // Full grade-level generators (Premium)
 buildFull(age,L){
  // Kindergarten (4-5)
  if(age<=5){
   if(L>=3&&Math.random()<0.35){
    const a=rInt(3,8),b=rInt(1,a-1);return{parts:[a,'−',b],r:a-b};
   }
   const cap=Math.min(10,6+L),a=rInt(1,cap-1),b=rInt(1,cap-a);
   return{parts:[a,'+',b],r:a+b};
  }
  // Grade 1 (6)
  if(age===6){
   const cap=Math.min(28,16+L*3);
   if(Math.random()<0.45){const a=rInt(5,cap),b=rInt(1,a-1);return{parts:[a,'−',b],r:a-b}}
   const a=rInt(2,cap-2),b=rInt(2,cap-a);return{parts:[a,'+',b],r:a+b};
  }
  // Grade 2 (7-8)
  if(age<=8){
   if((age===8||L>=2)&&Math.random()<0.35){
    const a=pick([2,3,4,5,10]),b=rInt(2,Math.min(10,6+L));
    return{parts:[a,'×',b],r:a*b,alts:[a*(b+1),a*(b-1),a+b]};
   }
   const hi=Math.min(99,45+L*10);
   if(Math.random()<0.5){const a=rInt(18,hi),b=rInt(6,a-4);return{parts:[a,'−',b],r:a-b,alts:[a-b+10,a-b-10]}}
   const a=rInt(12,hi-10),b=rInt(9,Math.min(hi-5,100-a+L*6));
   return{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10]};
  }
  // Grade 3 (9)
  if(age===9){
   const t=pick(['mul','mul','div','addsub','order']);
   if(t==='mul'){const a=rInt(2,10),b=rInt(2,Math.min(10,6+L));return{parts:[a,'×',b],r:a*b,alts:[a*(b+1),a*(b-1)]}}
   if(t==='div'){const b=rInt(2,9),r=rInt(2,10);return{parts:[b*r,'÷',b],r,alts:[r+1,r-1,r+2]}}
   if(t==='order'){const a=rInt(3,20),b=rInt(2,6),c=rInt(2,6);return{parts:[a,'+',b,'×',c],r:a+b*c,slow:true,alts:[(a+b)*c,a+b*c+b]}}
   const a=rInt(35,160+L*25),b=rInt(18,a-8);
   return Math.random()<0.5?{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10]}:{parts:[a,'−',b],r:a-b,alts:[a-b+10,a-b-10]};
  }
  // Grade 4 (10)
  if(age===10){
   const t=pick(['mul','div','order','parens','frac','addsub']);
   if(t==='mul'){const a=rInt(4,12+L),b=rInt(3,9);return{parts:[a,'×',b],r:a*b,alts:[a*(b+1),(a+1)*b]}}
   if(t==='div'){const b=rInt(3,9),r=rInt(4,12+L);return{parts:[b*r,'÷',b],r,alts:[r+1,r-1,r+2]}}
   if(t==='order'){
    const a=rInt(8,30),b=rInt(3,8),c=rInt(3,8);
    return Math.random()<0.5?{parts:[a,'+',b,'×',c],r:a+b*c,slow:true,alts:[(a+b)*c]}:{parts:[b,'×',c,'−',rInt(3,b*c-2)],get r(){return this.parts[0]*this.parts[2]-this.parts[4]},slow:true};
   }
   if(t==='parens'){const a=rInt(3,12),b=rInt(3,12),c=rInt(2,7);return{parts:['(',a,'+',b,')','×',c],r:(a+b)*c,slow:true,alts:[a+b*c,(a+b)*(c+1)]}}
   if(t==='frac'){const d=pick([2,3,4,5,10]),n=d===2?1:rInt(1,d-1),k=rInt(2,10+L);return{parts:[`${n}/${d}`,'של',d*k],r:n*k,slow:true,alts:[(n+1)*k,d*k-n]}}
   const a=rInt(80,280+L*30),b=rInt(35,a-15);
   return Math.random()<0.5?{parts:[a,'+',b],r:a+b,alts:[a+b+10,a+b-10]}:{parts:[a,'−',b],r:a-b,alts:[a-b+10,a-b-10]};
  }
  // Grades 5-6 (11-12) — fractions, decimals, percentages, order of operations & parentheses (no negatives yet)
  if(age<=12){
   const t=pick(['frac','dec','pct','order','parens','muldiv']);
   if(t==='frac'){
    const d=pick([3,4,5,6,8,10]),n=rInt(1,d-1),k=rInt(3,11+L);
    return{parts:[`${n}/${d}`,'של',d*k],r:n*k,slow:true,alts:[n*(k+1),(d-n)*k]};
   }
   if(t==='dec'){
    const mode=rInt(0,2);
    if(mode===0){const a=clean(rInt(12,95)/10),b=clean(rInt(12,85)/10);return{parts:[a,'+',b],r:clean(a+b),slow:true,alts:[clean(a+b+1),clean(a+b-1)]}}
    if(mode===1){const a=clean(rInt(35,120)/10),b=clean(rInt(8,Math.floor(a*10)-4)/10);return{parts:[a,'−',b],r:clean(a-b),slow:true,alts:[clean(a-b+1),clean(a-b-0.5)]}}
    const a=pick([0.5,1.5,2.5,3.5,4.5,0.25]),b=pick([2,4,6,8]);
    return{parts:[a,'×',b],r:clean(a*b),slow:true,alts:[clean(a*b+b/2),clean(a*b+1)]};
   }
   if(t==='pct'){
    const p=pick([10,20,25,50,75]),step=p===25||p===75?4:p===20?5:10,n=step*rInt(2,14+L*2);
    return{parts:[p+'%','של',n],r:clean(n*p/100),slow:true,alts:[clean(n*p/100+step),clean(n*(100-p)/100)]};
   }
   if(t==='order'){
    const a=rInt(8,35),b=rInt(3,9),c=rInt(3,9);
    return Math.random()<0.55?{parts:[a,'+',b,'×',c],r:a+b*c,slow:true,alts:[(a+b)*c,a+b*c+c]}:{parts:[b*c+a,'−',b,'×',c],r:a,slow:true,alts:[a+b,b*c]};
   }
   if(t==='parens'){
    const a=rInt(4,16),b=rInt(3,14),c=rInt(3,8);
    return Math.random()<0.5?{parts:['(',a,'+',b,')','×',c],r:(a+b)*c,slow:true,alts:[a+b*c,(a+b)*(c-1)]}:{parts:['(',a+b,'−',b,')','×',c],r:a*c,slow:true,alts:[(a+b)*c-b,a*(c+1)]};
   }
   if(Math.random()<0.5){const a=rInt(6,15+L),b=rInt(4,11);return{parts:[a,'×',b],r:a*b,alts:[a*(b+1),(a-1)*b]}}
   const b=rInt(4,12),r=rInt(5,14+L);return{parts:[b*r,'÷',b],r,alts:[r+1,r-1,r+2]};
  }
  // Middle school Grades 7-8 (13-14) — negative numbers, powers, square roots, percentages
  if(age<=14){
   const t=pick(['negAddSub','negMulDiv','power','root','pct','negOrder','frac']);
   if(t==='negAddSub'){
    const a=rInt(5,32+L*3),b=a+rInt(4,28+L*3);
    return Math.random()<0.5?{parts:[a,'−',b],r:a-b,alts:[b-a,a-b-2]}:{parts:[wrapNeg(-b),'+',a],r:a-b,alts:[b-a,-(a+b)]};
   }
   if(t==='negMulDiv'){
    const a=-rInt(3,11),b=rInt(3,10)*(Math.random()<0.4?-1:1);
    return Math.random()<0.6?{parts:[wrapNeg(a),'×',wrapNeg(b)],r:a*b,alts:[-(a*b),a*b+a]}:{parts:[wrapNeg(a*b),'÷',wrapNeg(a)],r:b,alts:[-b,b+2]};
   }
   if(t==='power'){
    if(Math.random()<0.3){const a=rInt(2,5);return{parts:[a+'³'],r:a*a*a,alts:[a*3,a*a]}}
    const a=rInt(4,13+Math.min(L,4));return{parts:[a+'²'],r:a*a,alts:[a*2,(a+1)*(a+1)]};
   }
   if(t==='root'){const r=rInt(4,13+Math.min(L,3));return{parts:['√'+(r*r)],r,alts:[r+1,r-1,r*2]}}
   if(t==='pct'){
    const p=pick([15,20,25,30,40,60,75,120]),n=20*rInt(1,10+L);
    return{parts:[p+'%','של',n],r:clean(n*p/100),slow:true,alts:[clean(n*p/100+10),clean(n*p/100-10)]};
   }
   if(t==='negOrder'){
    const a=rInt(10,30),b=-rInt(2,7),c=rInt(3,8);
    return{parts:[a,'+',wrapNeg(b),'×',c],r:a+b*c,slow:true,alts:[(a+b)*c,a-b*c]};
   }
   const d=pick([4,5,6,8,9]),n=rInt(2,d-1),k=rInt(4,13+L);
   return{parts:[`${n}/${d}`,'של',d*k],r:n*k,slow:true,alts:[n*(k+1),(d-n)*k]};
  }
  // High school & Adults (15+)
  const t=pick(['powExpr','root','negExpr','pctAdv','fastMul','fracDec']);
  if(t==='powExpr'){
   if(Math.random()<0.5){const a=rInt(11,18);return{parts:[a+'²'],r:a*a,alts:[a*a+10,a*a-10,(a-1)*(a-1)]}}
   const a=rInt(2,4),b=rInt(3,9);return{parts:[a+'³','+',b+'²'],r:a*a*a+b*b,slow:true,alts:[a*3+b*2,a*a+b*b]};
  }
  if(t==='root'){const r=rInt(7,16);return{parts:['√'+(r*r)],r,alts:[r+2,r-1,r+1]}}
  if(t==='negExpr'){
   const a=-rInt(4,11),b=rInt(3,9)*(Math.random()<0.5?-1:1),c=rInt(5,25);
   return{parts:[wrapNeg(a),'×',wrapNeg(b),'−',c],r:a*b-c,slow:true,alts:[-(a*b)-c,a*b+c]};
  }
  if(t==='pctAdv'){
   const p=pick([15,35,45,65,85,125,150]),n=20*rInt(2,12+L);
   return{parts:[p+'%','של',n],r:clean(n*p/100),slow:true,alts:[clean(n*p/100+10),clean(n*p/100-10)]};
  }
  if(t==='fastMul'){const a=rInt(12,19+L),b=rInt(11,16);return{parts:[a,'×',b],r:a*b,slow:true,alts:[a*b+10,a*b-10,a*(b+1)]}}
  const a=pick([1.25,2.5,3.75,4.5]),b=pick([4,6,8,12]);
  return{parts:[a,'×',b],r:clean(a*b),slow:true,alts:[clean(a*b+2),clean(a*b-1)]};
 },

 // Build a believable wrong result (never negative or 0-for-positive for ages < 13)
 makeWrong(r,info,alts){
  const ok=v=>v!==r&&!Number.isNaN(v)&&(info.allowNeg||(r>0?v>0:v>=0));
  const pool=(alts||[]).map(clean).filter(ok);
  if(pool.length&&Math.random()<0.55)return pick(pool);
  const isInt=Number.isInteger(r);
  const big=isInt&&Math.abs(r)>=40;
  for(let tries=0;tries<20;tries++){
   let d;
   if(!isInt)d=pick([-1.5,-1,-0.5,0.5,1,1.5]);
   else if(big&&Math.random()<0.5)d=pick([-20,-10,10,20]);
   else d=pick([-3,-2,-1,1,2,3,4]);
   const cand=clean(r+d);
   if(ok(cand))return cand;
  }
  return clean(r+1);
 },

 newQ(){
  this.resolving=false;
  const info=this.tierInfo(this.age);
  const q=State.d.premium?this.buildFull(this.age,this.level):this.buildFree(this.age,this.level);
  const r=clean(q.r);
  this.isTrue=(this.lastT===undefined||(this.lastT===this.isTrue&&Math.random()<0.6))?!this.isTrue:Math.random()<0.5;
  this.lastT=this.isTrue;
  const shown=this.isTrue?r:this.makeWrong(r,info,q.alts);
  this.curExpr=q.parts.join(' ');this.curAns=r;this.curShown=shown;
  const isOp=t=>['+','−','×','÷','='].includes(t);
  document.getElementById('q').innerHTML=[...q.parts,'=',shown].map(t=>`<span${isOp(t)?' class="op"':''}>${t}</span>`).join('');
  this.pos=0;
  const rawSpeed=Math.min(info.baseSpeed+(this.level-1)*0.024,0.88);
  this.speed=q.slow?rawSpeed*0.84:rawSpeed;
  Sfx.chirp();
 },

 castDuel(who){
  const arena=document.getElementById('duelArena'),burst=document.getElementById('spellBurst');
  if(!arena)return;
  arena.classList.remove('heroCast','darkCast');
  void arena.offsetWidth;
  arena.classList.add(who==='hero'?'heroCast':'darkCast');
  if(burst)burst.textContent=who==='hero'?'💥✨':'⚡☠️';
 },
 showFeedback(ok,html){
  const fb=document.getElementById('feedbackBox');
  if(!fb)return;
  fb.className='feedbackBox '+(ok?'right':'wrong');
  fb.innerHTML=html;
 },

 showFreeze(){document.getElementById('freezeLeft').textContent=State.d.freeze;document.getElementById('freezeBtn').disabled=State.d.freeze<=0},
 freeze(){if(!this.running||this.resolving||State.d.freeze<=0)return;State.d.freeze--;State.save();this.frozenUntil=performance.now()+3000;this.showFreeze();Sfx.coin();this.showFeedback(true,'❄️ לחש הקפאה הופעל ל-3 שניות!')},
 hearts(lost){
  const box=document.getElementById('lives');
  let html='';
  for(let i=0;i<this.maxLives;i++){
   if(i<this.lives)html+='<span class="heart">❤️</span>';
   else if(lost&&i===this.lives)html+='<span class="heart fall">❤️<i class="minus">-1</i></span>';
   else html+='<span class="heart gone">🖤</span>';
  }
  box.innerHTML=html;
  if(lost){const s=document.getElementById('score');s.classList.remove('flashRed');void s.offsetWidth;s.classList.add('flashRed');}
 },
 start(age){
  const bonus=(State.d.adHeart?1:0)+Math.min(State.d.hearts,3);State.d.hearts-=Math.min(State.d.hearts,3);State.d.adHeart=false;State.save();this.frozenUntil=0;this.showFreeze();
  Object.assign(this,{age,level:1,score:0,earned:0,lives:2+bonus,maxLives:2+bonus,streak:0,running:true,resolving:false,lastT:undefined,lastMistakeHtml:''});
  const wiz=State.d.mode==='wizard';
  const info=this.tierInfo(age),gg=document.getElementById('gameGrade');
  if(gg)gg.innerHTML=`<b>${info.grade}</b> • ${State.d.premium?'כל הפעולות':'חיבור בלבד'}`;
  const ch=CHARS.find(c=>c.id===State.d.char)||CHARS[0];
  document.getElementById('curl').innerHTML=ch.e;
  ['lvl','score','gcoins'].forEach((id,i)=>document.getElementById(id).textContent=[1,0,0][i]);
  const fb=document.getElementById('feedbackBox');if(fb)fb.className='feedbackBox hide';
  const lm=document.getElementById('lastMistake');if(lm)lm.innerHTML='';
  this.hearts();this.newQ();
  Sfx.say(wiz?'דו קרב הקוסמים מתחיל!':'מי תופס את העטלף לפני שהוא עף למעלה?');
  Sfx.riseStart();this.last=performance.now();requestAnimationFrame(t=>this.loop(t));
 },
 loop(t){
  if(!this.running)return;
  if(!this.resolving&&t>=this.frozenUntil)this.pos+=this.speed*(t-this.last)/1000;
  this.last=t;
  const tr=document.getElementById('track');document.getElementById('curl').style.bottom=Math.min(this.pos,1)*(tr.clientHeight-46)+'px';
  if(!this.resolving)Sfx.riseUpdate(this.pos);
  if(!this.resolving&&this.pos>=1){
   this.isTrue?this.miss('time'):this.good('skip',5);
  }
  if(this.running)requestAnimationFrame(t2=>this.loop(t2));
 },
 good(kind,pts){
  Sfx.stopSay();
  const wiz=State.d.mode==='wizard';
  if(wiz)this.castDuel('hero');
  this.score+=pts;this.streak++;Sfx.good();Sfx.coin();Fx.float('+'+pts);this.earned=Math.round((this.earned+1.5)*2)/2;State.addCoins(1.5);
  const eq=`<b dir="ltr">${this.curExpr} = ${this.curAns}</b>`;
  let banner=kind==='skip'
   ?`✅ צדקת שלא לחצת! התשובה הנכונה: ${eq}`
   :(wiz?`✅ צדקת! הכישוף פגע! (${eq})`:`✅ כל הכבוד! צדקת! (${eq})`);
  if(this.streak%5===0){
   this.level++;document.getElementById('lvl').textContent=this.level;
   this.earned=Math.round((this.earned+5)*2)/2;State.addCoins(5);
   State.d.keys=(State.d.keys||0)+1;State.save();State.refresh();
   banner=`🎉 עלית לשלב ${this.level}! קיבלת +5 🪙 ו-+1 🔑! (${eq})`;
   Sfx.level();Fx.confetti();
  }
  this.showFeedback(true,banner);
  document.getElementById('score').textContent=this.score;
  document.getElementById('gcoins').textContent=Math.floor(this.earned);
  this.newQ();
 },
 miss(reason){
  if(this.resolving)return;
  this.resolving=true;
  Sfx.stopSay();
  const wiz=State.d.mode==='wizard';
  if(wiz)this.castDuel('dark');
  Sfx.bad();Fx.shake();Fx.float('✖','#f87171');this.lives--;this.streak=0;this.hearts(true);
  const eq=`<b dir="ltr">${this.curExpr} = ${this.curAns}</b>`;
  const hitTxt=wiz?'קוסם האופל פגע — ':'';
  const detail=reason==='time'
   ?`⏱️ לא הספקת! ${hitTxt}התרגיל היה נכון: ${eq}`
   :`❌ טעית! ${hitTxt}היה כתוב <span dir="ltr">${this.curShown}</span> והתשובה הנכונה: ${eq}`;
  this.lastMistakeHtml=detail;
  this.showFeedback(false,detail);
  if(this.lives<=0){
   setTimeout(()=>{if(this.running)this.end()},1200);
   return;
  }
  setTimeout(()=>{if(this.running)this.newQ()},1700);
 },
 press(){
  if(!this.running||this.resolving)return;
  this.isTrue?this.good('hit',10+Math.round((1-this.pos)*10)):this.miss('wrongPress');
 },
 end(){
  this.running=false;Sfx.riseStop();Sfx.stopSay();
  document.getElementById('fl').textContent=this.level;
  document.getElementById('fs').textContent=this.score;
  document.getElementById('fc').textContent=Math.floor(this.earned);
  const lm=document.getElementById('lastMistake');
  if(lm){lm.innerHTML=this.lastMistakeHtml||'';lm.classList.toggle('hide',!this.lastMistakeHtml)}
  Main.show('over');
 }
};
