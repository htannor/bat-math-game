// Persistent player state (localStorage) — defaults to Classic colorful mode
const State={
 d:{age:11,mode:'classic',coins:0,adHeart:false,premium:false,hearts:0,freeze:0,keys:1,chars:['curl','dragon','owl'],bgs:['candy','night','professor','castle_hall'],char:'curl',bg:'candy',classicRestored:false},
 load(){
  try{Object.assign(this.d,JSON.parse(localStorage.mathGame||'{}'))}catch(e){}
  if(!this.d.chars.includes('curl'))this.d.chars.unshift('curl');
  if(!this.d.bgs.includes('candy'))this.d.bgs.unshift('candy');
  // Restore clean colorful classic version by default for existing sessions
  if(!this.d.classicRestored){
   this.d.mode='classic';
   this.d.bg='candy';
   if(this.d.char==='owl')this.d.char='curl';
   this.d.classicRestored=true;
   this.save();
  }
 },
 save(){localStorage.mathGame=JSON.stringify(this.d)},
 shownCoins(){return Math.floor(this.d.coins||0)},
 addCoins(n){this.d.coins=Math.round(((this.d.coins||0)+n)*2)/2;this.save();this.refresh()},
 spendCoins(n){if(this.shownCoins()<n)return false;this.d.coins=Math.round((this.d.coins-n)*2)/2;this.save();this.refresh();return true},
 refresh(){
  document.querySelectorAll('.coinsView').forEach(e=>e.textContent=this.shownCoins());
  document.querySelectorAll('.keysView').forEach(e=>e.textContent=this.d.keys||0);
  const b=document.getElementById('coinBadge');if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
 }
};
State.load();
