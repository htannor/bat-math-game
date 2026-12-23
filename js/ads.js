// Rewarded video ads adapter:
// 1. Uses real Google H5 Games Ads (window.adBreak) when ADS_CONFIG.adSenseClient ('ca-pub-...') is set on an approved domain.
// 2. Uses real CrazyGames / Poki rewarded ad SDK automatically if embedded on those portals.
// 3. Falls back cleanly to the built-in 5s interactive demo ad until an adult publisher account is connected.
const ADS_CONFIG={
 adSenseClient:'' // Adult (18+) owner: paste Google AdSense/H5 Games Publisher ID 'ca-pub-XXXXXXXXXXXXXXXX' here
};
if(ADS_CONFIG.adSenseClient&&typeof document!=='undefined'){
 const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';
 s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS_CONFIG.adSenseClient;
 document.head.appendChild(s);
 window.adsbygoogle=window.adsbygoogle||[];
 window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o)};
}

const Ads={
 list:[
  {bg:'linear-gradient(135deg,#7c2d12,#b45309,#f59e0b)',e:'🪄',name:'חנות השרביטים הקסומה',line:'שרביטי אלון וכוכבים לכל תלמיד באקדמיה!',cta:'לגלות עוד'},
  {bg:'linear-gradient(135deg,#312e81,#6d28d9,#c026d3)',e:'🦉',name:'דואר ינשופים מהיר',line:'משלוח מגילות וחבילות קסם תוך דקות!',cta:'לשליחה'},
  {bg:'linear-gradient(135deg,#064e3b,#059669,#34d399)',e:'🧪',name:'שיקויי ריכוז לחשבון',line:'פותרים תרגילים במהירות האור!',cta:'לצפייה'}
 ],
 play(onReward){
  // Try real Google H5 Games Rewarded Ad if configured
  if(ADS_CONFIG.adSenseClient&&typeof window.adBreak==='function'){
   let rewarded=false;
   window.adBreak({
    type:'reward',name:'coins_or_heart',
    beforeReward(showAdFn){showAdFn()},
    adViewed(){rewarded=true},
    adDismissed(){},
    adBreakDone(info){if(rewarded)onReward();else if(info&&info.breakStatus!=='dismissed')Ads.playDemo(onReward)}
   });
   return;
  }
  // Try CrazyGames SDK if hosted on CrazyGames
  if(window.CrazyGames&&window.CrazyGames.SDK&&window.CrazyGames.SDK.ad){
   window.CrazyGames.SDK.ad.requestAd('rewarded',{adFinished:()=>onReward(),adError:()=>Ads.playDemo(onReward)});
   return;
  }
  this.playDemo(onReward);
 },
 playDemo(onReward){
  const ad=this.list[Math.floor(Math.random()*this.list.length)],total=5;
  const o=document.createElement('div');o.className='adOverlay';o.style.background=ad.bg;
  o.innerHTML=`<div class="adTop"><span class="adBadge">פרסומת (מצב הדגמה)</span>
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
