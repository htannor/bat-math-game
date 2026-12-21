// Persistent player state (localStorage)
const State={
 d:{age:11,coins:0,adHeart:false,premium:false,hearts:0,freeze:0,keys:0,chars:['curl','dragon'],bgs:['candy','night','professor'],char:'curl',bg:'candy'},
 load(){try{Object.assign(this.d,JSON.parse(localStorage.mathGame||'{}'))}catch(e){}},
 save(){localStorage.mathGame=JSON.stringify(this.d)},
 addCoins(n){this.d.coins+=n;this.save();this.refresh()},
 refresh(){document.querySelectorAll('.coinsView').forEach(e=>e.textContent=this.d.coins);const b=document.getElementById('coinBadge');if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
};
State.load();
