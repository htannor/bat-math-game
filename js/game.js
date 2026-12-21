// Core gameplay: exercises, rising character, lives, levels
const Game={
 age:8,level:1,score:0,earned:0,lives:2,streak:0,running:false,pos:0,speed:0,last:0,lastT:undefined,isTrue:true,
 ops(){if(!State.d.premium)return['+'];const a=this.age;return a<=6?['+']:a<=8?['+','-']:a<=10?['+','-','×']:['+','-','×','÷']},
 maxNum(){return Math.round(this.age*2+this.level*4)},
 rnd(n){return 2+Math.floor(Math.random()*n)},
 // Each generator returns {parts:[tokens], r:result}. Harder types appear with age and level.
 gens:{
  basic(G){
   const o=G.ops(),op=o[Math.floor(Math.random()*o.length)],m=G.maxNum();
   let a=G.rnd(m),b=G.rnd(m),r;const A=G.age+G.level*2,B=Math.floor(G.age*0.7)+G.level;
   if(op==='-'&&b>a)[a,b]=[b,a];
   if(op==='×'){a=G.rnd(A);b=G.rnd(B)}
   if(op==='÷'){b=G.rnd(B);r=G.rnd(A);a=b*r}
   else r=op==='+'?a+b:op==='-'?a-b:a*b;
   return {parts:[a,op==='-'?'−':op,b],r};
  },
  order(G){ // order of operations: a + b × c  /  a × b − c
   const a=G.rnd(20),b=G.rnd(9),c=G.rnd(9),k=Math.floor(Math.random()*3);
   if(k===0)return {parts:[a,'+',b,'×',c],r:a+b*c};
   if(k===1)return {parts:[a,'×',b,'−',c],r:a*b-c};
   return {parts:[a*c,'−',b,'×',c],r:a*c-b*c};
  },
  parens(G){ // (a + b) × c
   const a=G.rnd(15),b=G.rnd(15),c=G.rnd(8);
   return {parts:['(',a,'+',b,')','×',c],r:(a+b)*c};
  },
  percent(G){ // x% of n
   const p=[10,20,25,50,75][Math.floor(Math.random()*5)],n=4*G.rnd(25+G.level*5);
   return {parts:[p+'%','של',n],r:n*p/100};
  },
  square(G){const a=G.rnd(10+G.level);return {parts:[a+'²'],r:a*a}},
  negative(G){ // subtraction below zero
   const a=G.rnd(20),b=a+G.rnd(20);return {parts:[a,'−',b],r:a-b};
  },
  decimal(G){ // a.5 + b.5 style
   const a=G.rnd(30)/2,b=G.rnd(30)/2;return {parts:[a,'+',b],r:a+b};
  },
  fraction(G){ // fraction of a number: 3/4 של 24
   const d=[2,3,4,5,10][Math.floor(Math.random()*5)],n=1+Math.floor(Math.random()*(d-1)),k=G.rnd(12);
   return {parts:[n+'/'+d,'של',d*k],r:n*k};
  }
 },
 pickType(){
  const a=this.age,L=this.level;
  if(!State.d.premium)return 'basic';
  if(a<=8)return 'basic';
  if(a<=10)return ['basic','order','negative'][Math.floor(Math.random()*(L>1?3:2))];
  const pool=['basic','basic','basic','order','percent','square','fraction','negative','decimal'];
  return pool[Math.floor(Math.random()*pool.length)];
 },
 newQ(){
  const {parts,r}=this.gens[this.pickType()](this);
  this.isTrue=(this.lastT===undefined||(this.lastT===this.isTrue&&Math.random()<0.6))?!this.isTrue:Math.random()<0.5;
  this.lastT=this.isTrue;
  let shown=r;
  if(!this.isTrue){
   const step=Number.isInteger(r)?1:0.5;
   do{shown=r+step*(Math.floor(Math.random()*7)-3)}while(shown===r);
  }
  const isOp=t=>['+','−','×','÷','='].includes(t);
  document.getElementById('q').innerHTML=[...parts,'=',shown].map(t=>`<span${isOp(t)?' class="op"':''}>${t}</span>`).join('');
  this.pos=0;this.speed=Math.min(0.26+this.level*0.025,0.9);Sfx.chirp();Sfx.say('מי תופס את העטלף לפני שהוא עף למעלה?');
 },
 showFreeze(){document.getElementById('freezeLeft').textContent=State.d.freeze;document.getElementById('freezeBtn').disabled=State.d.freeze<=0},
 freeze(){if(!this.running||State.d.freeze<=0)return;State.d.freeze--;State.save();this.frozenUntil=performance.now()+3000;this.showFreeze();Sfx.coin();document.getElementById('msg').textContent='❄️ קפוא!'},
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
  Object.assign(this,{age,level:1,score:0,earned:0,lives:2+bonus,maxLives:2+bonus,streak:0,running:true,lastT:undefined});
  document.getElementById('curl').textContent=CHARS.find(c=>c.id===State.d.char).e;
  ['lvl','score','gcoins'].forEach((id,i)=>document.getElementById(id).textContent=[1,0,0][i]);
  document.getElementById('msg').textContent='';
  this.hearts();this.newQ();Sfx.riseStart();this.last=performance.now();requestAnimationFrame(t=>this.loop(t));
 },
 loop(t){
  if(!this.running)return;
  if(t>=this.frozenUntil)this.pos+=this.speed*(t-this.last)/1000;this.last=t;
  const tr=document.getElementById('track');document.getElementById('curl').style.bottom=Math.min(this.pos,1)*(tr.clientHeight-46)+'px';Sfx.riseUpdate(this.pos);
  if(this.pos>=1){this.isTrue?this.miss('לא לחצת בזמן!'):this.good('נכון, לא לחצת על שגוי ✅',5)}
  if(this.running)requestAnimationFrame(t2=>this.loop(t2));
 },
 good(msg,pts){
  Sfx.stopSay();
  this.score+=pts;this.streak++;Sfx.good();Sfx.coin();Fx.float('+'+pts);this.earned+=1;State.addCoins(1);
  document.getElementById('msg').textContent=msg;
  if(this.streak%5===0){this.level++;document.getElementById('lvl').textContent=this.level;document.getElementById('msg').textContent='עלית לשלב '+this.level+'! 🎉 (+5 🪙)';this.earned+=5;State.addCoins(5);Sfx.level();Fx.confetti()}
  document.getElementById('score').textContent=this.score;
  document.getElementById('gcoins').textContent=this.earned;
  this.newQ();
 },
 miss(msg){
  Sfx.stopSay();
  Sfx.bad();Fx.shake();Fx.float('✖','#f87171');this.lives--;this.streak=0;this.hearts(true);document.getElementById('msg').textContent=msg;
  if(this.lives<=0)return this.end();
  this.newQ();
 },
 press(){
  if(!this.running)return;
  this.isTrue?this.good('כל הכבוד! ✅',10+Math.round((1-this.pos)*10)):this.miss('התרגיל שגוי! ❌');
 },
 end(){
  this.running=false;Sfx.riseStop();Sfx.stopSay();
  document.getElementById('fl').textContent=this.level;
  document.getElementById('fs').textContent=this.score;
  document.getElementById('fc').textContent=this.earned;
  Main.show('over');
 }
};
