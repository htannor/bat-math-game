// Persistent player state (localStorage) — defaults to Wizard Castle Hall & Magical theme
const State={
 d:{age:11,coins:0,adHeart:false,premium:false,hearts:0,freeze:0,keys:1,chars:['owl','curl','dragon'],bgs:['castle_hall','candy','night','professor'],char:'owl',bg:'castle_hall',castleMigrated:false},
 load(){
  try{Object.assign(this.d,JSON.parse(localStorage.mathGame||'{}'))}catch(e){}
  // Ensure existing players automatically unlock the free Castle Hall & Snowy Owl and start in the Castle Hall once
  if(!this.d.chars.includes('owl'))this.d.chars.unshift('owl');
  if(!this.d.bgs.includes('castle_hall'))this.d.bgs.unshift('castle_hall');
  if(!this.d.castleMigrated){this.d.bg='castle_hall';if(this.d.char==='curl')this.d.char='owl';this.d.castleMigrated=true;this.save()}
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
