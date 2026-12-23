// Shop screen: buy/equip wizard items & castle backgrounds, open Mystery Magic Chest with keys
const Shop={
 render(){
  document.querySelectorAll('.coinsView').forEach(e=>e.textContent=State.shownCoins());
  document.querySelectorAll('.keysView').forEach(e=>e.textContent=State.d.keys||0);
  const draw=(list,ownedKey,selKey,box)=>{
   document.getElementById(box).innerHTML=list.map(x=>{
    const own=State.d[ownedKey].includes(x.id),sel=State.d[selKey]===x.id;
    const btn=own?(sel?'<small>✔ נבחר</small>':`<button data-act="eq" data-k="${ownedKey}" data-id="${x.id}">בחר</button>`)
                 :`<button data-act="buy" data-k="${ownedKey}" data-id="${x.id}">🪙 ${x.price}</button>`;
    return `<div class="item ${sel?'sel':''}"><div class="itemArt">${x.e||'🏰'}</div><small>${x.n}</small>${btn}</div>`}).join('');
  };
  draw(CHARS,'chars','char','shopChars');draw(BGS,'bgs','bg','shopBgs');
  document.getElementById('freezeCount').textContent=State.d.freeze;document.getElementById('heartCount').textContent=State.d.hearts;
  Shop.applyBg();
 },
 applyBg(){
  const bgObj=BGS.find(b=>b.id===State.d.bg)||BGS[0];
  document.body.style.background=bgObj.c;
  document.body.style.backgroundAttachment='fixed';
  const st=document.getElementById('movingStairs'),menu=document.getElementById('menu');
  if(st)st.classList.toggle('hide',!bgObj.stairs||(menu&&menu.classList.contains('hide')));
 },
 tab(name){
  const shopEl=document.getElementById('shop'),sec=document.getElementById('tab-'+name),bar=document.getElementById('shopBar');
  if(shopEl&&sec){
   const y=sec.getBoundingClientRect().top-shopEl.getBoundingClientRect().top+shopEl.scrollTop-(bar?bar.offsetHeight+8:0);
   shopEl.scrollTo({top:Math.max(0,y),behavior:'smooth'});
  }
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('sel',b.dataset.tab===name));
 },
 watchAd(){
  Ads.play(()=>{State.addCoins(20);Shop.render();document.getElementById('shopMsg').textContent='קיבלת 🪙 20!'});
 },
 openChest(){
  const msg=document.getElementById('shopMsg');
  if((State.d.keys||0)<3){msg.textContent='צריך 3 מפתחות 🔑 לפתיחת התיבה (מרוויחים מפתח בכל עליית שלב!)';return}
  State.d.keys-=3;
  // 45% chance to unlock an unowned skin if available, otherwise coins/power-ups
  const lockedChars=CHARS.filter(c=>!State.d.chars.includes(c.id));
  const lockedBgs=BGS.filter(b=>!State.d.bgs.includes(b.id));
  let rewardText='';
  if((lockedChars.length||lockedBgs.length)&&Math.random()<0.45){
   if(lockedChars.length&&(Math.random()<0.65||!lockedBgs.length)){
    const pick=lockedChars[Math.floor(Math.random()*lockedChars.length)];
    State.d.chars.push(pick.id);State.d.char=pick.id;
    rewardText=`🧰 התיבה נפתחה! זכית בפריט נדיר: ${pick.n}! ✨`;
   }else{
    const pick=lockedBgs[Math.floor(Math.random()*lockedBgs.length)];
    State.d.bgs.push(pick.id);State.d.bg=pick.id;
    rewardText=`🧰 התיבה נפתחה! זכית ברקע חדש: ${pick.n}! ✨`;
   }
  }else{
   const roll=Math.random();
   if(roll<0.5){const c=30+Math.floor(Math.random()*31);State.d.coins=Math.round(((State.d.coins||0)+c)*2)/2;rewardText=`🧰 התיבה נפתחה! מצאת אוצר של 🪙 ${c} מטבעות!`}
   else if(roll<0.78){State.d.freeze++;rewardText='🧰 התיבה נפתחה! קיבלת ❄️ לחש הקפאה!'}
   else{State.d.hearts++;rewardText='🧰 התיבה נפתחה! קיבלת ❤️ לב קסם נוסף!'}
  }
  State.save();State.refresh();Sfx.level();Fx.confetti(28);Shop.render();
  msg.textContent=rewardText;
 },
 onClick(e){
  const t=e.target.closest('button')||e.target;
  if(t.id==='topHomeBtn'||t.id==='backBtn')return Main.show('menu');
  if(t.dataset.tab)return Shop.tab(t.dataset.tab);
  if(t.id==='watchAd')return Shop.watchAd();
  if(t.dataset.act==='chest')return Shop.openChest();
  if(t.dataset.act==='power'){
   const cost=t.dataset.id==='freeze'?20:30;
   if(!State.spendCoins(cost)){document.getElementById('shopMsg').textContent='אין מספיק מטבעות 🪙';return}
   State.d[t.dataset.id==='freeze'?'freeze':'hearts']++;State.save();
   document.getElementById('shopMsg').textContent='נקנה! 🎉';Shop.render();return}
  if(t.dataset.act==='pay'){document.getElementById('shopMsg').textContent='רכישה בכסף אמיתי תחובר דרך חשבון חנות האפליקציות';return}
  if(!t.dataset.act)return;
  const list=t.dataset.k==='chars'?CHARS:BGS,item=list.find(x=>x.id===t.dataset.id),k=t.dataset.k;
  const sel=k==='chars'?'char':'bg';
  if(t.dataset.act==='buy'){
   if(!State.spendCoins(item.price)){document.getElementById('shopMsg').textContent='אין מספיק מטבעות 🪙';return}
   State.d[k].push(item.id);State.d[sel]=item.id;
   document.getElementById('shopMsg').textContent='נקנה! 🎉';
  }else State.d[sel]=item.id;
  State.save();Shop.render();
 }
};
