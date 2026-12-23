// Persistent player state (localStorage)
const State={
 d:{age:11,coins:0,adHeart:false,premium:false,hearts:0,freeze:0,keys:0,chars:['curl','dragon'],bgs:['candy','night','professor'],char:'curl',bg:'candy'},
 load(){try{Object.assign(this.d,JSON.parse(localStorage.mathGame||'{}'))}catch(e){}},
 save(){localStorage.mathGame=JSON.stringify(this.d)},
 shownCoins(){return Math.floor(this.d.coins||0)},
 addCoins(n){this.d.coins=Math.round(((this.d.coins||0)+n)*2)/2;this.save();this.refresh()},
 spendCoins(n){if(this.shownCoins()<n)return false;this.d.coins=Math.round((this.d.coins-n)*2)/2;this.save();this.refresh();return true},
 refresh(){document.querySelectorAll('.coinsView').forEach(e=>e.textContent=this.shownCoins());const b=document.getElementById('coinBadge');if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
};
State.load();
