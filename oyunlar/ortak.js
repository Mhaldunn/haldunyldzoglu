/* Akıl Oyunları: ortak altyapı
   - Oyuncu adı, oyun başına skorlar, gelişim geçmişi, rozetler (localStorage)
   - İsteğe bağlı çevrimiçi skor tablosu (Supabase, ayarlar.js)
   - Günün meydan okuması (?gunluk ile herkese aynı rastgele dizi)
   - Tema (koyu/açık) ve dil (Türkçe/English)
   - Oyun ekranı yardımcıları (Ui.game) */
(function(){
const KEY='akil-oyunlari-v1';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const arr=x=>Array.isArray(x)?x:[];
let D={player:'',scores:{},hist:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')D={player:String(s.player||''),scores:obj(s.scores),hist:obj(s.hist)}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const pref=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}};
const setPref=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* --- dil ve tema --- */
const LANG=pref('akil-dil','tr')==='en'?'en':'tr';
const THEME=pref('akil-tema','light')==='dark'?'dark':'light';
document.documentElement.dataset.theme=THEME;
document.documentElement.lang=LANG;
const L=(tr,en)=>LANG==='en'?en:tr;
window.L=L;

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n).toLocaleString(LANG==='en'?'en-US':'tr-TR');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};

const GAMES=[
  {id:'sayi',ad:['Sayı Hafızası','Number Memory'],yol:'sayi-hafiza/index.html',acik:['Masadaki sayıları ezberle, kapanınca kurala göre sırayla bul.','Memorise the numbers on the table, then find them in order.']},
  {id:'klavye',ad:['Klavye Hafızası','Keyboard Memory'],yol:'klavye-hafiza/index.html',acik:['Klavyede yanan harf ve rakamların yerini hatırla.','Remember which keys lit up on the keyboard.']},
  {id:'renk',ad:['Renk Hafızası','Colour Memory'],yol:'renk-hafiza/index.html',acik:['Yeşil ve kırmızı kutulardaki sayıların rengini bul.','Recall whether each number was green or red.']},
  {id:'kelime',ad:['Kelime Avı','Word Hunt'],yol:'kelime-avi/index.html',acik:['Bir kelimenin paragrafta kaç kere geçtiğini say.','Count how many times a word appears in the text.']},
  {id:'telefon',ad:['Telefon Hafızası','Phone Memory'],yol:'telefon-hafiza/index.html',acik:['Telefon numaralarını ezberle, seçileni eksiksiz yaz.','Memorise phone numbers and type the chosen one.']},
  {id:'stroop',ad:['Renk mi Kelime mi?','Colour or Word?'],yol:'renk-kelime/index.html',acik:['Kelimeyi değil, yazının rengini seç. Beynini şaşırtan klasik test.','Pick the ink colour, not the word. The classic brain teaser.']},
  {id:'refleks',ad:['Refleks Testi','Reflex Test'],yol:'refleks/index.html',acik:['Ekran yeşile dönünce dokun. Tepki süren milisaniyeyle ölçülür.','Tap the moment it turns green. Your reaction is timed in ms.']}
];
const gname=g=>L(g.ad[0],g.ad[1]);
const dailyGame=d=>GAMES[hash('gun'+(d||today()))%GAMES.length];

/* --- çevrimiçi skor (Supabase REST) --- */
const CFG=window.AKIL_AYAR||{};
const ONLINE=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const api=(path,opt)=>{
  opt=opt||{};
  const headers=Object.assign({apikey:CFG.supabaseKey,Authorization:'Bearer '+CFG.supabaseKey,'Content-Type':'application/json'},opt.headers||{});
  return fetch(String(CFG.supabaseUrl).replace(/\/$/,'')+'/rest/v1/'+path,Object.assign({},opt,{headers}));
};

const player=()=>D.player.trim()||L('Misafir','Guest');
const Skor={
  GAMES,esc,num,today,hash,dailyGame,gname,ONLINE,LANG,THEME,
  player,rawPlayer:()=>D.player,
  setPlayer(n){D.player=String(n).slice(0,16);save()},
  list:g=>arr(D.scores[g]),
  note(e){if(e.ms)return L('Ort. ','Avg. ')+e.ms+' ms';if(e.sev)return L('Seviye ','Level ')+e.sev;return e.not||''},
  add(g,puan,sev,extra){
    extra=extra||{};
    const e=Object.assign({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),ad:player(),puan:Math.max(0,Math.round(puan)),sev:sev||0,t:Date.now()},extra);
    const a=Skor.list(g).slice();a.push(e);a.sort((x,y)=>y.puan-x.puan||x.t-y.t);D.scores[g]=a.slice(0,150);
    const h=arr(D.hist[g]).slice();h.push({ad:e.ad,puan:e.puan,sev:e.sev,t:e.t,ms:e.ms||0});D.hist[g]=h.slice(-300);
    save();
    if(ONLINE)api('skorlar',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({oyun:g,ad:e.ad,puan:e.puan,seviye:e.sev||0,gun:e.gun||null,ms:e.ms||null})}).catch(()=>{});
    return e.id;
  },
  best(g,ad){ad=ad||player();const e=Skor.list(g).find(x=>x.ad===ad);return e?e.puan:0},
  history(g,ad){ad=ad||player();return arr(D.hist[g]).filter(x=>x.ad===ad)},
  /* her oyuncunun en iyi skoru, büyükten küçüğe */
  localTop(g,gun,n){
    const seen=new Set(),out=[];
    for(const e of Skor.list(g)){if(gun&&e.gun!==gun)continue;if(seen.has(e.ad))continue;seen.add(e.ad);out.push(e);if(out.length>=(n||10))break}
    return out;
  },
  async onlineTop(g,gun,n){
    if(!ONLINE)return null;
    try{
      let q=`skorlar?select=ad,puan,seviye,ms&oyun=eq.${encodeURIComponent(g)}&order=puan.desc&limit=300`;
      if(gun)q+=`&gun=eq.${gun}`;
      const r=await api(q);if(!r.ok)return null;
      const a=await r.json(),seen=new Set(),out=[];
      for(const x of a){const ad=String(x.ad);if(seen.has(ad))continue;seen.add(ad);out.push({ad,puan:+x.puan||0,sev:x.seviye,ms:x.ms});if(out.length>=(n||10))break}
      return out;
    }catch(e){return null}
  },
  table(rows,empty){
    if(!rows||!rows.length)return `<p class="empty">${empty||L('Henüz skor yok. İlk sen ol!','No scores yet. Be the first!')}</p>`;
    const me=player();
    return '<ol class="lb">'+rows.map((e,i)=>`<li class="${e.ad===me?'me':''}"><b>${i+1}</b><span>${esc(e.ad)}<small>${esc(Skor.note(e))}</small></span><b>${num(e.puan)}</b></li>`).join('')+'</ol>';
  },
  nameField:()=>`<label class="who">${L('Oyuncu adı','Player name')} <input id="playerName" maxlength="16" autocomplete="nickname" placeholder="${L('Adını yaz','Your name')}" value="${esc(D.player)}"></label>`,
  badges(ad){
    ad=ad||player();
    const all=GAMES.flatMap(g=>arr(D.hist[g.id]).filter(e=>e.ad===ad).map(e=>Object.assign({g:g.id},e)));
    const days=new Set(GAMES.flatMap(g=>Skor.list(g.id).filter(e=>e.ad===ad&&e.gun).map(e=>e.gun)));
    const maxSev=all.reduce((m,e)=>Math.max(m,e.sev||0),0);
    const played=new Set(all.map(e=>e.g));
    const total=all.reduce((s,e)=>s+e.puan,0);
    const minMs=all.filter(e=>e.ms).reduce((m,e)=>Math.min(m,e.ms),1e9);
    return [
      {k:'1',ad:L('İlk adım','First step'),acik:L('Bir oyunu bitir','Finish any game'),ok:all.length>0},
      {k:'5',ad:L('Isındım','Warmed up'),acik:L('Bir oyunda 5. seviye','Reach level 5 in a game'),ok:maxSev>=5},
      {k:'10',ad:L('Usta','Master'),acik:L('Bir oyunda 10. seviye','Reach level 10 in a game'),ok:maxSev>=10},
      {k:'15',ad:L('Efsane','Legend'),acik:L('Bir oyunda 15. seviye','Reach level 15 in a game'),ok:maxSev>=15},
      {k:'7',ad:L('Kaşif','Explorer'),acik:L('7 oyunun hepsini oyna','Play all 7 games'),ok:played.size>=GAMES.length},
      {k:'ms',ad:L('Şimşek','Lightning'),acik:L('Refleks testinde 300 ms altı','Under 300 ms in Reflex Test'),ok:minMs<300},
      {k:'G',ad:L('Günün oyuncusu','Daily player'),acik:L('Bir günlük meydan okuma bitir','Finish a daily challenge'),ok:days.size>=1},
      {k:'3G',ad:L('Kararlı','Committed'),acik:L('3 farklı gün günlük meydan okuma','Daily challenge on 3 days'),ok:days.size>=3},
      {k:'10K',ad:L('Puan avcısı','Point hunter'),acik:L('Toplam 10.000 puan','10,000 points in total'),ok:total>=10000}
    ];
  }
};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='playerName')Skor.setPlayer(e.target.value)});

/* --- ses --- */
let ac,muted=pref('akil-ses','1')==='0';
const rnd=(a,b)=>a+Math.random()*(b-a);
const Ui={
  get muted(){return muted},
  toggleMute(){muted=!muted;setPref('akil-ses',muted?'0':'1');return muted},
  setLang(l){setPref('akil-dil',l)},
  setTheme(t){setPref('akil-tema',t);document.documentElement.dataset.theme=t},
  beep(f,d,type){
    if(muted)return;d=d||.09;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}
  },
  ok(n){Ui.beep(480+(n||0)*70)},
  win(){Ui.beep(880,.2,'triangle')},
  fail(){Ui.beep(150,.35,'sawtooth')},
  start(){Ui.beep(660,.12,'triangle')},
  hearts:(n,max)=>Array.from({length:max||3},(_,i)=>`<span class="${i<n?'':'off'}">♥</span>`).join(''),
  dec:v=>LANG==='en'?String(v):String(v).replace('.',','),
  ri:(a,b)=>Math.floor(rnd(a,b+1)),
  rnd:(a,b)=>rnd(a,b),
  pick:a=>a[Math.floor(Math.random()*a.length)],
  shuffle:a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},

  /* Oyun ekranı: başlık, skor satırı, akış yardımcıları */
  game(id){
    const $=s=>document.querySelector(s);
    const meta=GAMES.find(g=>g.id===id);
    const daily=new URLSearchParams(location.search).has('gunluk')?today():null;
    if(daily){ /* günlük modda herkes aynı rastgele diziyi görür */
      let s=hash(daily+id)||1;
      Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    }
    document.title=gname(meta)+(daily?' · '+L('Günlük','Daily'):'');
    $('#hdr').innerHTML=`<div class="ttl"><a class="back" href="../">&lsaquo; ${L('Oyunlar','Games')}</a><h1>${gname(meta)}</h1>${daily?`<span class="daily">${L('Günlük','Daily')}</span>`:''}</div>
      <div class="hud"><div class="st"><small>${L('Seviye','Level')}</small><b id="lv">1</b></div><div class="st"><small>${L('Puan','Score')}</small><b id="sc">0</b></div><div class="st"><small>${L('Can','Lives')}</small><b class="hearts" id="hp"></b></div><div class="st"><small>${L('En iyin','Best')}</small><b id="bs">0</b></div><button class="ico" id="snd"></button></div>`;
    const G={id,daily,level:1,score:0,lives:3,phase:'intro',timer:0,t0:0,ms:0,$,
      hud(){
        $('#lv').textContent=G.level;$('#sc').textContent=num(G.score);$('#hp').innerHTML=Ui.hearts(G.lives);
        $('#bs').textContent=num(Math.max(Skor.best(id),G.score));
        const s=$('#snd');s.textContent=muted?L('Ses kapalı','Sound off'):L('Ses açık','Sound on');s.setAttribute('aria-pressed',String(!muted));
      },
      panel(h){const p=$('#panel');p.hidden=!h;p.innerHTML=h||''},
      foot(h){$('#foot').innerHTML=h||''},
      rule(h){$('#rt').innerHTML=h},
      countdown(sec,onEnd,onTick){
        clearInterval(G.timer);G.t0=performance.now();G.ms=sec*1000;
        const bar=$('#bar'),se=$('#sec');
        const tick=()=>{const left=G.left();bar.style.width=(left/G.ms*100)+'%';se.textContent=Ui.dec((left/1000).toFixed(1))+L(' sn',' s');if(onTick)onTick(left);if(left<=0){G.stop();onEnd()}};
        G.timer=setInterval(tick,50);tick();
      },
      left(){return Math.max(0,G.ms-(performance.now()-G.t0))},
      stop(){clearInterval(G.timer);$('#bar').style.width='0';$('#sec').textContent=''},
      toast(t,bad){const el=$('#toast');el.textContent=t;el.classList.toggle('bad',!!bad);el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1100)},
      intro(steps){
        G.phase='intro';
        const d=daily?`<p class="note">${L('Bugün herkes aynı turları oynuyor. En iyi skorun günün tablosuna yazılır.','Everyone plays the same rounds today. Your best score goes on today\'s board.')}</p>`:'';
        G.panel(`<div class="card"><h2>${L('Nasıl oynanır?','How to play')}</h2>${d}<ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>${Skor.nameField()}<button class="btn" id="start">${L('Oyuna başla','Start')}</button></div>`);
        G.foot('');G.hud();
      },
      reset(){G.level=1;G.score=0;G.lives=3},
      levelCard(rule,extra,btn){
        G.panel(`<div class="card"><h2>${L('Seviye','Level')} ${G.level}</h2>${extra||''}<p class="big">${rule}</p><button class="btn" id="go">${btn||L('Hazırım','Ready')}</button></div>`);
      },
      lostFoot(msg){
        G.foot(G.lives>0?`<p>${msg}</p><button class="btn" id="retry">${L('Tekrar dene','Try again')}</button>`:`<p>${msg} ${L('Canların bitti.','No lives left.')}</p><button class="btn" id="end">${L('Sonucu gör','See result')}</button>`);
      },
      over(extra){
        G.stop();G.phase='over';
        const before=new Set(Skor.badges().filter(b=>b.ok).map(b=>b.k));
        extra=Object.assign({},extra||{});if(daily)extra.gun=daily;
        Skor.add(id,G.score,G.level,extra);
        const fresh=Skor.badges().filter(b=>b.ok&&!before.has(b.k));
        const top=Skor.localTop(id,daily,5);
        const stat3=extra.ms?[L('Ortalama','Average'),extra.ms+' ms']:[L('En iyin','Best'),num(Skor.best(id))];
        G.panel(`<div class="card"><h2>${L('Oyun bitti','Game over')}</h2><p><b>${esc(player())}</b>, ${L('sonucun kaydedildi.','your score is saved.')}</p>
          <div class="stats"><div><small>${L('Seviye','Level')}</small><b>${G.level}</b></div><div><small>${L('Puan','Score')}</small><b>${num(G.score)}</b></div><div><small>${stat3[0]}</small><b>${stat3[1]}</b></div></div>
          ${fresh.length?`<div class="newb">${fresh.map(b=>`<span class="badge on"><i>${b.k}</i>${esc(b.ad)}</span>`).join('')}<small>${L('Yeni rozet!','New badge!')}</small></div>`:''}
          <h3 id="lbh">${daily?L('Günün tablosu','Today\'s board'):L('Skor tablosu','Leaderboard')} <small>${ONLINE?L('yükleniyor...','loading...'):L('bu cihaz','this device')}</small></h3><div id="lbBox">${Skor.table(top)}</div>
          <button class="btn" id="again">${L('Yeniden oyna','Play again')}</button><a class="link" href="../">${L('Diğer oyunlar','Other games')}</a></div>`);
        G.foot('');G.hud();
        if(ONLINE)setTimeout(()=>Skor.onlineTop(id,daily,5).then(rows=>{
          const h=document.querySelector('#lbh small'),box=document.getElementById('lbBox');if(!h||!box)return;
          if(rows){box.innerHTML=Skor.table(rows);h.textContent=L('tüm oyuncular','all players')}else h.textContent=L('bu cihaz','this device');
        }),600);
      }
    };
    document.addEventListener('click',e=>{if(e.target.id==='snd'){Ui.toggleMute();G.hud()}});
    return G;
  }
};
window.Skor=Skor;window.Ui=Ui;
})();
