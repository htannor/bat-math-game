// Shop screen: buy and equip characters / backgrounds
const Shop={
 render(){
  document.querySelectorAll('.coinsView').forEach(e=>e.textContent=State.shownCoins());
  const draw=(list,ownedKey,selKey,box)=>{
   document.getElementById(box).innerHTML=list.map(x=>{
    const own=State.d[ownedKey].includes(x.id),sel=State.d[selKey]===x.id;
    const btn=own?(sel?'<small>✔ נבחר</small>':`<button data-act="eq" data-k="${ownedKey}" data-id="${x.id}">בחר</button>`)
                 :`<button data-act="buy" data-k="${ownedKey}" data-id="${x.id}">🪙 ${x.price}</button>`;
    return `<div class="item ${sel?'sel':''}">${x.e||'🖼️'}<small>${x.n}</small>${btn}</div>`}).join('');
  };
  draw(CHARS,'chars','char','shopChars');draw(BGS,'bgs','bg','shopBgs');
  document.getElementById('freezeCount').textContent=State.d.freeze;document.getElementById('heartCount').textContent=State.d.hearts;
  Shop.applyBg();
 },
 applyBg(){document.body.style.background=BGS.find(b=>b.id===State.d.bg).c;document.body.style.backgroundAttachment='fixed'},
 tab(name){ // unified page: scroll #shop container directly below sticky #shopBar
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
 onClick(e){
  const t=e.target.closest('button')||e.target;
  if(t.id==='topHomeBtn'||t.id==='backBtn')return Main.show('menu');
  if(t.dataset.tab)return Shop.tab(t.dataset.tab);
  if(t.id==='watchAd')return Shop.watchAd();
  if(t.dataset.act==='power'){
   const cost=t.dataset.id==='freeze'?20:30;
   if(!State.spendCoins(cost)){document.getElementById('shopMsg').textContent='אין מספיק מטבעות 🪙';return}
   State.d[t.dataset.id==='freeze'?'freeze':'hearts']++;State.save();
   document.getElementById('shopMsg').textContent='נקנה! 🎉';Shop.render();return}
  if(t.dataset.act==='pay'){document.getElementById('shopMsg').textContent='רכישה אמיתית תחובר בהמשך';return}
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
