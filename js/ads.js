// Simulated rewarded video ad (demo only - replace with a real ad SDK, e.g. AdMob, in the Android app)
const Ads={
 list:[
  {bg:'linear-gradient(135deg,#f472b6,#fb923c)',e:'🍦',name:'גלידה קסומה',line:'הטעם שכל הילדים אוהבים!',cta:'לטעום'},
  {bg:'linear-gradient(135deg,#6366f1,#06b6d4)',e:'🤖',name:'רובוטים בחלל',line:'משחק הרפתקאות חדש. שחקו עכשיו!',cta:'להורדה'},
  {bg:'linear-gradient(135deg,#22c55e,#facc15)',e:'📒',name:'מחברות חכמות',line:'ללמוד מתמטיקה בכיף ובצבעים',cta:'לצפייה'}
 ],
 play(onReward){
  const ad=this.list[Math.floor(Math.random()*this.list.length)],total=5;
  const o=document.createElement('div');o.className='adOverlay';o.style.background=ad.bg;
  o.innerHTML=`<div class="adTop"><span class="adBadge">פרסומת</span>
    <div class="adRing"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="rg bgc"/><circle cx="20" cy="20" r="17" class="rg fg" id="adArc"/></svg><b id="adNum">${total}</b></div></div>
   <div class="adBody"><div class="adEmoji">${ad.e}</div><div class="adName">${ad.name}</div><div class="adLine">${ad.line}</div>
    <div class="adCta">${ad.cta}</div></div>
   <div class="adBottom"><div id="adMsg">הפרס יופיע בעוד כמה שניות...</div><button id="adClose" class="adClose" disabled>🎁 קבל פרס</button></div>`;
  document.body.appendChild(o);
  const arc=o.querySelector('#adArc'),num=o.querySelector('#adNum'),btn=o.querySelector('#adClose');
  const C=2*Math.PI*17;arc.style.strokeDasharray=C;arc.style.strokeDashoffset=0;
  let t=0;const iv=setInterval(()=>{
   t+=0.1;arc.style.strokeDashoffset=C*(t/total);num.textContent=Math.max(0,Math.ceil(total-t));
   if(t>=total){clearInterval(iv);num.textContent='✓';o.querySelector('#adMsg').textContent='תודה שצפית!';btn.disabled=false;btn.classList.add('ready')}
  },100);
  btn.onclick=()=>{o.remove();onReward()};
 }
};
