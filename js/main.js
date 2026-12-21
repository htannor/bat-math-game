// Screen navigation and event wiring
const Main={
 show(id){
  ['menu','loading','game','over','shop'].forEach(s=>document.getElementById(s).classList.toggle('hide',s!==id));
  // Loading screen always uses the same background for every player
  if(id==='loading')document.body.style.background=BGS.find(b=>b.id==='candy').c;
  else Shop.applyBg();
  // Coin badge is always visible except on home (has its own) and loading
  document.getElementById('coinBadge').classList.toggle('hide',id==='menu'||id==='loading');
  State.refresh();
  if(id==='shop')Shop.render();
  if(id==='menu'){Shop.applyBg();document.querySelectorAll('.coinsView').forEach(e=>e.textContent=State.d.coins);
   document.querySelectorAll('.heartsView').forEach(e=>e.textContent=State.d.adHeart?1:0);
   document.getElementById('equipped').innerHTML='<div class="item tap">'+CHARS.find(c=>c.id===State.d.char).e+'<small>לחץ להחלפה 👆</small></div>'}
 },
 play(){
  const age=+document.getElementById('age').value||8;
  Main.show('loading');
  const fill=document.getElementById('barFill'),pct=document.getElementById('barPct');
  const card=document.querySelector('.tipCard'),dots=document.getElementById('tipDots');
  const order=[...TIPS].sort(()=>Math.random()-.5).slice(0,2);
  dots.innerHTML=order.map(()=>'<i></i>').join('');
  let ti=-1;
  const showTip=()=>{ti=(ti+1)%order.length;card.classList.add('fade');
   setTimeout(()=>{document.getElementById('tipTitle').textContent=order[ti].t;
    document.getElementById('tipBody').innerHTML=order[ti].b;
    dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===ti));
    card.classList.remove('fade')},ti?250:0)};
  showTip();const tipIv=setInterval(showTip,5000);
  let p=0;fill.style.width='0';pct.textContent='0%';
  const iv=setInterval(()=>{p+=1;fill.style.width=Math.min(p,100)+'%';pct.textContent=Math.min(p,100)+'%';
   if(p>=100){clearInterval(iv);clearInterval(tipIv);setTimeout(()=>{Main.show('game');Game.start(age)},250)}},100);
 }
};
const $=id=>document.getElementById(id);
$('playBtn').onclick=Main.play;$('againBtn').onclick=Main.play;
$('shopBtn').onclick=()=>Main.show('shop');$('overShopBtn').onclick=()=>Main.show('shop');
$('homeBtn').onclick=()=>Main.show('menu');
$('topHomeBtn').onclick=()=>Main.show('menu');
$('backBtn').onclick=()=>Main.show('menu');
// Quick-buy / ad buttons on the home screen (ads and payments are demos)
$('menu').addEventListener('click',e=>{
 const a=e.target.dataset.act;if(!a)return;
 const msg=t=>{$('menuMsg').textContent=t};
 if(a==='addcoins'){msg('תשלום אמיתי עוד לא מחובר (הדגמה). קיבלת 🪙 1000 לבדיקה');State.addCoins(1000)}
 else if(a==='addkeys'){msg('תשלום אמיתי עוד לא מחובר (הדגמה). קיבלת 🔑 1000 לבדיקה');State.d.keys+=1000;State.save()}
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
// Premium (monthly subscription) - demo activation only; real billing must be verified server-side
const paintPlan=()=>{$('planNote').textContent=State.d.premium?'⭐ פרימיום פעיל: כל הפעולות פתוחות':'בחינם: חיבור בלבד';$('premiumBtn').classList.toggle('hide',State.d.premium)};
$('premiumBtn').onclick=()=>$('paywall').classList.remove('hide');
$('payClose').onclick=()=>$('paywall').classList.add('hide');
$('paySub').onclick=()=>{State.d.premium=true;State.save();$('paywall').classList.add('hide');paintPlan()};
paintPlan();
$('freezeBtn').onclick=()=>Game.freeze();
$('go').addEventListener('pointerdown',e=>{e.preventDefault();Game.press()}); // react on touch-down, not release
$('shop').addEventListener('click',Shop.onClick);
document.addEventListener('keydown',e=>{if(e.code==='Space'&&Game.running){e.preventDefault();Game.press()}});
Main.show('menu');

// Global click sound, mute toggle
document.addEventListener('click',e=>{if(e.target.closest('button')&&e.target.id!=='muteBtn'&&!e.target.closest('#game'))Sfx.tap()});
$('muteBtn').onclick=()=>Sfx.toggle();Sfx.paintBtn();
