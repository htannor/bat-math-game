// Sound effects (WebAudio, no files) and visual juice: confetti, floating points, shake
const Sfx={
 // Browsers block audio until a user gesture: create and resume the context on the first tap/key
 unlock(){
  try{this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume()}catch(e){}
  // iOS: a played <audio> element switches the page to the media channel, so sound works even in silent mode
  if(!this.silentEl){
   try{
    const wav='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    this.silentEl=new Audio(wav);this.silentEl.loop=true;this.silentEl.play().catch(()=>{this.silentEl=null});
   }catch(e){}
  }
 },
 // Spoken title line. If assets/voice.mp3 is added (a real recording) it will be preferred over text-to-speech.
 say(text){
  if(this.muted)return;
  const tts=()=>{
   if(!('speechSynthesis' in window))return;
   const u=new SpeechSynthesisUtterance(text);u.lang='he-IL';u.pitch=0.55;u.rate=0.95;u.volume=1;
   const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith('he'));if(v)u.voice=v;
   speechSynthesis.cancel();speechSynthesis.speak(u);
  };
  this.stopSay();
  try{const a=this.voiceEl=new Audio('assets/voice.mp3');a.onerror=tts;a.play().catch(tts)}catch(e){tts()}
 },
 stopSay(){
  if(this.voiceEl){try{this.voiceEl.pause()}catch(e){}this.voiceEl=null}
  if('speechSynthesis' in window)speechSynthesis.cancel();
 },
 chirp(){ // bat squeak at the start of each exercise
  this.beep(2200,.06,'sine',.05);this.beep(2800,.07,'sine',.05,.07);this.beep(2400,.06,'sine',.04,.15);
 },
 ctx:null,muted:localStorage.mute==='1',
 beep(freq,dur=0.12,type='square',vol=0.08,delay=0,slide=0){
  if(this.muted)return;
  try{
   this.unlock();
   const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(freq+slide,t+dur);
   g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
   o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+dur);
  }catch(e){}
 },
 tap(){this.beep(520,.07,'triangle',.07)},
 good(){this.beep(660,.08,'triangle',.07,0,260);this.beep(990,.14,'sine',.08,.07,320);this.beep(1320,.12,'sine',.06,.15)},
 bad(){this.beep(260,.18,'sawtooth',.09,0,-90);this.beep(150,.28,'sawtooth',.09,.1,-40);if(navigator.vibrate)navigator.vibrate(120)},
 coin(){this.beep(1200,.06,'square',.05);this.beep(1600,.1,'square',.05,.06)},
 level(){[523,659,784,1047].forEach((f,i)=>this.beep(f,.16,'square',.07,i*.1))},
 // Continuous rising tone while the character climbs; pitch follows its height
 riseStart(){
  if(this.muted||this.rise)return;
  try{
   this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();
   const o=this.ctx.createOscillator(),g=this.ctx.createGain(),l=this.ctx.createOscillator(),lg=this.ctx.createGain();
   o.type='triangle';g.gain.value=0.035;l.frequency.value=7;lg.gain.value=14;
   l.connect(lg).connect(o.frequency);o.connect(g).connect(this.ctx.destination);
   o.start();l.start();this.rise={o,g,l};
  }catch(e){}
 },
 riseUpdate(p){if(this.rise)this.rise.o.frequency.setTargetAtTime(220+Math.min(p,1)*760,this.ctx.currentTime,0.03)},
 riseStop(){if(this.rise){try{this.rise.o.stop();this.rise.l.stop()}catch(e){}this.rise=null}},
 toggle(){this.muted=!this.muted;if(!this.muted){this.unlock();setTimeout(()=>this.tap(),50)}localStorage.mute=this.muted?'1':'0';if(this.muted)this.riseStop();else if(typeof Game!=='undefined'&&Game.running)this.riseStart();this.paintBtn()},
 paintBtn(){const b=document.getElementById('muteBtn');if(b)b.textContent=this.muted?'🔇':'🔊'}
};
const Fx={
 float(text,color='#fde047'){
  const q=document.getElementById('q');if(!q)return;
  const r=q.getBoundingClientRect(),e=document.createElement('div');
  e.className='floatTxt';e.textContent=text;e.style.color=color;
  e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top)+'px';
  document.body.appendChild(e);setTimeout(()=>e.remove(),900);
 },
 shake(){document.getElementById('app').classList.remove('shake');void document.getElementById('app').offsetWidth;document.getElementById('app').classList.add('shake')},
 confetti(n=36){
  const em=['🎉','⭐','✨','💎','🪙','🎊'];
  for(let i=0;i<n;i++){
   const e=document.createElement('div');e.className='confetti';e.textContent=em[i%em.length];
   e.style.left=Math.random()*100+'vw';e.style.animationDuration=(1.2+Math.random()*1.2)+'s';
   e.style.fontSize=(18+Math.random()*22)+'px';e.style.animationDelay=Math.random()*.3+'s';
   document.body.appendChild(e);setTimeout(()=>e.remove(),2800);
  }
 }
};

['pointerdown','touchstart','keydown','click'].forEach(ev=>document.addEventListener(ev,()=>Sfx.unlock(),{passive:true}));
