// Screen navigation and event wiring
const Main={
 show(id){
  ['menu','loading','game','over','shop'].forEach(s=>document.getElementById(s).classList.toggle('hide',s!==id));
  window.scrollTo(0,0);
  const wiz=State.d.mode==='wizard';
  document.body.classList.toggle('wizardMode',wiz);
  if(id==='loading'){
   document.body.style.background=BGS.find(b=>b.id===(wiz?'castle_hall':'candy')).c;
  }else Shop.applyBg();
  // Show moving staircases only on the home menu when castle_hall is explicitly chosen
  const bgObj=BGS.find(b=>b.id===State.d.bg)||BGS[0];
  const st=document.getElementById('movingStairs');
  if(st)st.classList.toggle('hide',id!=='menu'||!bgObj.stairs);
  // Coin badge is always visible except on home (has its own) and loading
  document.getElementById('coinBadge').classList.toggle('hide',id==='menu'||id==='loading');
  State.refresh();
  if(id==='shop'){Shop.render();document.getElementById('shop').scrollTop=0}
  if(id==='menu'){
   Shop.applyBg();
   document.getElementById('mainTitle').textContent=wiz?'דו-קרב הקוסמים בחשבון ⚡':'מי תופס את העטלף לפני שהוא עף למעלה?';
   document.getElementById('modeBtn').textContent=wiz?'🦇 חזרה למצב רגיל':'🪄 מצב קוסמים: כבוי';
   document.querySelectorAll('.coinsView').forEach(e=>e.textContent=State.shownCoins());
   document.querySelectorAll('.keysView').forEach(e=>e.textContent=State.d.keys||0);
   document.querySelectorAll('.heartsView').forEach(e=>e.textContent=State.d.adHeart?1:0);
   document.getElementById('age').value=State.d.age||11;
   Main.paintAge();
   const ch=CHARS.find(c=>c.id===State.d.char)||CHARS[0];
   document.getElementById('equipped').innerHTML='<div class="item tap"><div class="heroArt">'+ch.e+'</div><small>'+ch.n+' • לחץ להחלפה 👆</small></div>';
  }
 },
 clampAge(v){return Math.max(4,Math.min(99,Math.round(+v||11)))},
 paintAge(){
  const a=Main.clampAge(document.getElementById('age').value);
  State.d.age=a;State.save();
  const info=Game.tierInfo(a);
  const topics=State.d.premium?info.topics:info.freeTopics;
  document.getElementById('ageBadge').innerHTML=`<b>${info.grade}</b> • ${topics}`;
 },
 toggleMode(){
  State.d.mode=State.d.mode==='wizard'?'classic':'wizard';
  if(State.d.mode==='wizard'&&State.d.bg==='candy')State.d.bg='castle_hall';
  if(State.d.mode==='classic'&&State.d.bg==='castle_hall')State.d.bg='candy';
  State.save();Main.show('menu');
 },
 play(){
  const age=Main.clampAge(document.getElementById('age').value);
  document.getElementById('age').value=age;Main.paintAge();
  Main.show('loading');
  const fill=document.getElementById('barFill'),pct=document.getElementById('barPct');
  const tip=TIPS[Math.floor(Math.random()*TIPS.length)];
  document.getElementById('tipTitle').textContent=tip.t;
  document.getElementById('tipBody').innerHTML=tip.b;
  document.getElementById('tipDots').innerHTML='';
  let p=0;fill.style.width='0';pct.textContent='0%';
  const iv=setInterval(()=>{p+=4;fill.style.width=Math.min(p,100)+'%';pct.textContent=Math.min(p,100)+'%';
   if(p>=100){clearInterval(iv);setTimeout(()=>{Main.show('game');Game.start(age)},150)}},110);
 }
};
// Preload loading art, castle hall, staircase cutout, and duel wizard sprites
['assets/loading.jpg','assets/wizard_loading.jpg','assets/castle_hall.jpg','assets/stair_bridge.webp','assets/hero_wizard.webp','assets/dark_wizard.webp'].forEach(u=>{(new Image()).src=u});
const $=id=>document.getElementById(id);
$('playBtn').onclick=Main.play;$('againBtn').onclick=Main.play;
$('modeBtn').onclick=()=>Main.toggleMode();
$('shopBtn').onclick=()=>Main.show('shop');$('overShopBtn').onclick=()=>Main.show('shop');
$('homeBtn').onclick=()=>Main.show('menu');
$('topHomeBtn').onclick=()=>Main.show('menu');
$('backBtn').onclick=()=>Main.show('menu');
// Quick-buy / ad buttons on the home screen (500 coins for 5 NIS; ads & payments in demo until account linked)
$('menu').addEventListener('click',e=>{
 const btn=e.target.closest('button')||e.target;
 const a=btn.dataset.act;if(!a)return;
 const msg=t=>{$('menuMsg').textContent=t};
 if(a==='addcoins'){msg('מצב הדגמה (500 🪙 ב-₪5): קיבלת 🪙 500 לבדיקה');State.addCoins(500)}
 else if(a==='addkeys'){msg('מצב הדגמה: קיבלת 🔑 10 מפתחות לפתיחת תיבות הקסם בחנות!');State.d.keys=(State.d.keys||0)+10;State.save();State.refresh()}
 else if(a==='adcoins'||a==='addheart'){
  if(a==='addheart'&&State.d.adHeart){msg('כבר יש לך ❤️ נוסף למשחק הבא');return}
  Ads.play(()=>{
   if(a==='adcoins'){State.addCoins(20);msg('קיבלת 🪙 20!')}else{State.d.adHeart=true;State.save();msg('❤️ נוסף למשחק הבא בלבד!')}
   Main.show('menu')});
  return;
 }
 Main.show('menu');
});
// Tap the hero character on the home screen to cycle through owned characters
$('equipped').addEventListener('click',()=>{
 const own=CHARS.filter(c=>State.d.chars.includes(c.id));
 const i=own.findIndex(c=>c.id===State.d.char);
 State.d.char=own[(i+1)%own.length].id;State.save();Main.show('menu');
 const el=$('equipped').firstChild;el.classList.add('bounce');
});
// Age stepper and live grade badge
$('age').addEventListener('input',()=>{if($('age').value!=='')Main.paintAge()});
$('age').addEventListener('change',()=>{$('age').value=Main.clampAge($('age').value);Main.paintAge()});
$('ageDown').onclick=()=>{$('age').value=Main.clampAge((+$('age').value||11)-1);Main.paintAge()};
$('ageUp').onclick=()=>{$('age').value=Main.clampAge((+$('age').value||11)+1);Main.paintAge()};
// Premium (monthly subscription) - demo activation only
const paintPlan=()=>{$('planNote').textContent=State.d.premium?'⭐ פרימיום פעיל: כל הכשפים פתוחים':'בחינם: כשפי חיבור בלבד • מפתחות פותחים תיבות קסם בחנות!';$('premiumBtn').classList.toggle('hide',State.d.premium);Main.paintAge()};
$('premiumBtn').onclick=()=>$('paywall').classList.remove('hide');
$('payClose').onclick=()=>$('paywall').classList.add('hide');
$('paySub').onclick=()=>{State.d.premium=true;State.save();$('paywall').classList.add('hide');paintPlan()};
$('age').value=State.d.age||11;
paintPlan();
$('freezeBtn').onclick=()=>Game.freeze();
$('go').addEventListener('pointerdown',e=>{e.preventDefault();Game.press()});
$('shop').addEventListener('click',Shop.onClick);
document.addEventListener('keydown',e=>{if(e.code==='Space'&&Game.running){e.preventDefault();Game.press()}});
Main.show('menu');

// Global click sound, mute toggle
document.addEventListener('click',e=>{if(e.target.closest('button')&&e.target.id!=='muteBtn'&&!e.target.closest('#game'))Sfx.tap()});
$('muteBtn').onclick=()=>Sfx.toggle();Sfx.paintBtn();
