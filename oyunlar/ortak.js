/* Akıl Oyunları: oyuncu adı, oyun başına skor tablosu ve ortak oyun yardımcıları.
   Skorlar tarayıcının localStorage'ında tutulur (aynı cihaz/tarayıcıdaki tüm oyuncular). */
(function(){
const KEY='akil-oyunlari-v1';
let D={player:'',scores:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')D={player:String(s.player||''),scores:s.scores&&typeof s.scores==='object'?s.scores:{}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n).toLocaleString('tr-TR');

const GAMES=[
  {id:'sayi',ad:'Sayı Hafızası',yol:'sayi-hafiza/index.html',acik:'Masadaki sayıları ezberle, kapanınca kurala göre sırayla bul.'},
  {id:'klavye',ad:'Klavye Hafızası',yol:'klavye-hafiza/index.html',acik:'Klavyede yanan harf ve rakamların yerini hatırla.'},
  {id:'renk',ad:'Renk Hafızası',yol:'renk-hafiza/index.html',acik:'Yeşil ve kırmızı kutulardaki sayıların rengini bul.'},
  {id:'kelime',ad:'Kelime Avı',yol:'kelime-avi/index.html',acik:'Bir kelimenin paragrafta kaç kere geçtiğini say.'},
  {id:'telefon',ad:'Telefon Hafızası',yol:'telefon-hafiza/index.html',acik:'Telefon numaralarını ezberle, seçileni eksiksiz yaz.'}
];

const Skor={
  GAMES,esc,num,
  player:()=>D.player.trim()||'Misafir',
  rawPlayer:()=>D.player,
  setPlayer(n){D.player=String(n).slice(0,16);save()},
  list:g=>Array.isArray(D.scores[g])?D.scores[g]:[],
  add(g,puan,not){
    const e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),ad:Skor.player(),puan:Math.max(0,Math.round(puan)),not:not||'',t:Date.now()};
    const a=Skor.list(g).slice();a.push(e);a.sort((x,y)=>y.puan-x.puan||x.t-y.t);
    D.scores[g]=a.slice(0,100);save();return e.id;
  },
  best(g,ad){ad=ad||Skor.player();const e=Skor.list(g).find(x=>x.ad===ad);return e?e.puan:0},
  players(g){return new Set(Skor.list(g).map(e=>e.ad)).size},
  table(g,hi,n){
    n=n||5;const a=Skor.list(g);
    if(!a.length)return '<p class="empty">Henüz skor yok. İlk sen ol!</p>';
    const rows=a.slice(0,n).map((e,i)=>[e,i]);
    const hiI=a.findIndex(e=>e.id===hi);if(hiI>=n)rows.push([a[hiI],hiI]);
    const me=Skor.player();
    return '<ol class="lb">'+rows.map(([e,i])=>`<li class="${e.id===hi||(!hi&&e.ad===me)?'me':''}"><b>${i+1}</b><span>${esc(e.ad)}<small>${esc(e.not)}</small></span><b>${num(e.puan)}</b></li>`).join('')+'</ol>';
  },
  nameField:()=>`<label class="who">Oyuncu adı <input id="playerName" maxlength="16" autocomplete="nickname" placeholder="Adını yaz" value="${esc(D.player)}"></label>`
};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='playerName')Skor.setPlayer(e.target.value)});

let ac,muted=false;
try{muted=localStorage.getItem('akil-ses')==='0'}catch(e){}
const Ui={
  get muted(){return muted},
  toggleMute(){muted=!muted;try{localStorage.setItem('akil-ses',muted?'0':'1')}catch(e){}return muted},
  beep(f,d,type){
    if(muted)return;d=d||.09;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}
  },
  ok(n){Ui.beep(480+(n||0)*70)},
  win(){Ui.beep(880,.2,'triangle')},
  fail(){Ui.beep(150,.35,'sawtooth')},
  start(){Ui.beep(660,.12,'triangle')},
  hearts:(n,max)=>Array.from({length:max||3},(_,i)=>`<span class="${i<n?'':'off'}">♥</span>`).join(''),
  /* Oyun durumu ve sık kullanılan ekran parçaları */
  game(id){
    const $=s=>document.querySelector(s);
    const G={id,level:1,score:0,lives:3,phase:'intro',timer:0,t0:0,ms:0,$,
      hud(){
        $('#lv').textContent=G.level;$('#sc').textContent=num(G.score);$('#hp').innerHTML=Ui.hearts(G.lives);
        $('#bs').textContent=num(Math.max(Skor.best(id),G.score));
        const s=$('#snd');if(s){s.textContent=muted?'Ses kapalı':'Ses açık';s.setAttribute('aria-pressed',String(!muted))}
      },
      panel(h){const p=$('#panel');p.hidden=!h;p.innerHTML=h||''},
      foot(h){$('#foot').innerHTML=h||''},
      rule(h){$('#rt').innerHTML=h},
      countdown(sec,onEnd,onTick){
        clearInterval(G.timer);G.t0=performance.now();G.ms=sec*1000;
        const bar=$('#bar'),se=$('#sec');
        const tick=()=>{const left=G.left();bar.style.width=(left/G.ms*100)+'%';se.textContent=(left/1000).toFixed(1).replace('.',',')+' sn';if(onTick)onTick(left);if(left<=0){G.stop();onEnd()}};
        G.timer=setInterval(tick,50);tick();
      },
      left(){return Math.max(0,G.ms-(performance.now()-G.t0))},
      stop(){clearInterval(G.timer);$('#bar').style.width='0';$('#sec').textContent=''},
      toast(t,bad){const el=$('#toast');el.textContent=t;el.classList.toggle('bad',!!bad);el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1100)},
      intro(steps){G.phase='intro';G.panel(`<div class="card"><h2>Nasıl oynanır?</h2><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>${Skor.nameField()}<button class="btn" id="start">Oyuna başla</button></div>`);G.foot('');G.hud()},
      reset(){G.level=1;G.score=0;G.lives=3},
      over(){
        G.stop();G.phase='over';
        const hid=Skor.add(id,G.score,'Seviye '+G.level);
        G.panel(`<div class="card"><h2>Oyun bitti</h2><p><b>${esc(Skor.player())}</b>, sonucun kaydedildi.</p><div class="stats"><div><small>Seviye</small><b>${G.level}</b></div><div><small>Puan</small><b>${num(G.score)}</b></div><div><small>En iyin</small><b>${num(Skor.best(id))}</b></div></div><h3>Skor tablosu</h3>${Skor.table(id,hid,5)}<button class="btn" id="again">Yeniden oyna</button><a class="link" href="../">Diğer oyunlar</a></div>`);
        G.foot('');G.hud();
      }
    };
    document.addEventListener('click',e=>{if(e.target.id==='snd'){Ui.toggleMute();G.hud()}});
    return G;
  }
};
const rnd=(a,b)=>a+Math.random()*(b-a);
Ui.rnd=rnd;Ui.ri=(a,b)=>Math.floor(rnd(a,b+1));
Ui.pick=a=>a[Math.floor(Math.random()*a.length)];
Ui.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
window.Skor=Skor;window.Ui=Ui;
})();
