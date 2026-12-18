const { chromium } = require('playwright');
const path=require('path');const F=process.argv[2];const OUT=process.argv[3];
const ff=w=>`@font-face{font-family:Z;font-weight:${w};src:url(file://${F}/zen-maru-gothic-japanese-${w}-normal.woff2)}`;
const person=f=>`<svg viewBox="0 0 24 30"><circle cx="12" cy="7.5" r="6" fill="${f}"/><path d="M3 29v-6a9 9 0 0 1 18 0v6z" fill="${f}"/><circle cx="9.8" cy="7.2" r=".9" fill="#ffffffcc"/><circle cx="14.2" cy="7.2" r=".9" fill="#ffffffcc"/></svg>`;
const grid=fills=>`<div class="grid">${Array.from({length:100},(_,i)=>person(fills[i]||'#dfe6ee')).join('')}</div>`;
const fillsOf=t=>{const a=[];if(t.parts)t.parts.forEach(([,n,c])=>{for(let i=0;i<n;i++)a.push(c)});else for(let i=0;i<t.n;i++)a.push(t.c);return a};
const T=[
 {f:'01_どこにすんでる',c:'#ff6f91',title:'どこに すんでる？',parts:[['アジア',59,'#ff6f91'],['アフリカ',19,'#ffb020'],['ヨーロッパ',9,'#4a8fe7'],['中南米',8,'#2bb673'],['北米',5,'#9b6bdf']],extra:'オセアニア 1人未満（約0.6人）',text:'半分より多い 59人が アジアに すんでいるよ。アフリカの人は これから もっと ふえていくよ。',src:'UN 世界人口推計2024'},
 {f:'02_インターネット',c:'#2f80ed',title:'インターネットを つかう人',n:76,text:'4人に3人が つかっているよ。24人は まだ つかえない。とどいていない まちや、お金が かかりすぎる ばしょに すんでいるんだ。',src:'ITU Facts and Figures 2026（63億人・76%）'},
 {f:'03_けいたい電話',c:'#00a7b5',title:'けいたい電話を もっている人',sub:'10さい以上の 100人で',n:84,text:'10さい以上の 100人のうち 84人が けいたい電話を もっているよ。',src:'ITU Facts and Figures 2026（10歳以上の84%）'},
 {f:'04_AI',c:'#9b6bdf',title:'AIを つかう人',sub:'はたらく年代の おとな100人で（2026年なかごろ）',n:19,text:'おとなの 5人に1人くらいが AIを つかいはじめているよ。1年前より ふえていて、国によって 大きく ちがうんだ。',src:'Microsoft AI Diffusion 2026（はたらく年代の18.8%・推計）'},
 {f:'05_まちといなか',c:'#ff8a3d',title:'どんな ところに すんでる？',parts:[['大きな都市',45,'#ff8a3d'],['町',36,'#ffc93c'],['農村',19,'#2bb673']],text:'45人が 大きな都市、36人が 町、19人が 農村に すんでいるよ。（国ごとの数え方だと「都市」は 約58人）',src:'UN 世界都市化予測2025'},
 {f:'06_きれいな水',c:'#1aa0e6',title:'あんしんして のめる水が ない人',n:26,text:'4人に1人が、あんしんして のめる きれいな水を つかえないよ。',src:'WHO/UNICEF JMP 2025（約21億人）'},
 {f:'07_ごはん',c:'#e6533c',title:'じゅうぶんに 食べられない人',n:8,text:'8人が、おなかいっぱい 食べられない日が つづいているよ。',src:'SOFI（2024年8.2%・2025年7.8%）'},
 {f:'08_でんき',c:'#f2b705',title:'でんきが つかえない人',n:8,text:'8人の家には でんきが ないよ。その多くは アフリカに すんでいるよ。',src:'Tracking SDG7（約6.6億人）'},
 {f:'09_くらし',c:'#d4517a',title:'1日 約450円より 少ないお金で くらす人',n:10,text:'10人が、1日 約450円（3ドル）より 少ないお金で くらしているよ。',src:'世界銀行（2025年・1日3ドルの貧困ライン）'},
 {f:'10_子どもとお年より',c:'#37b37e',title:'子どもと お年より',parts:[['子ども（15さい未満）',24,'#37b37e'],['お年より（65さい以上）',10,'#7f8cff']],text:'子どもは 約24人、65さい以上の お年よりは 約10人。お年よりは これから ふえていくよ。',src:'UN 世界人口推計2024'},
];
const base=`*{box-sizing:border-box}body{margin:0;width:1080px;height:1350px;font-family:Z,sans-serif;color:#23324a;background:#cfeeff;overflow:hidden}
.pg{position:relative;width:1080px;height:1350px;padding:70px 72px;display:flex;flex-direction:column}
.tag{font-size:28px;font-weight:700;color:#5b6b83}.no{position:absolute;top:66px;right:72px;font-size:26px;font-weight:700;color:#5b6b83}
h1{font-size:64px;line-height:1.2;margin:14px 0 4px;font-weight:900}.sub{font-size:30px;font-weight:700;color:#5b6b83;margin:0}
.card{background:#fff;border-radius:44px;padding:34px;margin-top:26px;box-shadow:0 12px 0 #a9dcff}
.grid{display:grid;grid-template-columns:repeat(20,1fr);gap:12px 8px}.grid svg{width:100%;height:auto;display:block}
.row{display:flex;align-items:flex-end;gap:24px;margin-top:26px}
.big{font-size:200px;line-height:.9;font-weight:900}.big small{font-size:70px;margin-left:6px;color:#23324a}
.txt{font-size:40px;line-height:1.6;font-weight:700;margin:30px 0 0}
.key{display:flex;flex-wrap:wrap;gap:14px 30px;margin-top:30px;font-size:38px;font-weight:700}.key span{display:inline-flex;align-items:center;gap:10px}.key i{width:26px;height:26px;border-radius:50%;display:inline-block}
.src{position:absolute;left:72px;right:72px;bottom:46px;font-size:22px;color:#5b6b83}
.cloud{position:absolute;background:#fff;border-radius:999px;opacity:.9}`;
const page=(inner)=>`<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>${ff(500)}${ff(700)}${ff(900)}${base}</style></head><body>${inner}</body></html>`;
const total=T.length+2;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
 const shot=async(name,html)=>{await p.setContent(html,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(OUT,name+'.png')});};
 // cover
 await shot('00_表紙',page(`<div class="pg" style="background:linear-gradient(#bfe7ff,#cfeeff)"><div class="cloud" style="width:240px;height:70px;top:40px;right:300px"></div><div class="cloud" style="width:150px;height:50px;top:110px;right:110px;opacity:.7"></div>
 <div class="tag" style="margin-top:120px">2026年版</div><h1 style="font-size:96px;line-height:1.15">せかいが もし<br>100人の村<br>だったら</h1>
 <p class="txt" style="font-size:40px">せかいの人は 約83億人。<br>100人に ちぢめると、<br><b>1人は 約8,300万人</b>。</p>
 <div class="card" style="margin-top:auto">${grid(Array(100).fill('#ff9bb3'))}</div><div class="no">1/${total}</div></div>`));
 for(const [i,t] of T.entries()){
  const fills=fillsOf(t);
  const info=t.parts?`<div class="key">${t.parts.map(([l,n,c])=>`<span><i style="background:${c}"></i>${l} <b>${n}人</b></span>`).join('')}${t.extra?`<span><i style="background:#dfe6ee"></i>${t.extra}</span>`:''}</div>`:`<div class="row"><div class="big" style="color:${t.c}">${t.n}<small>人</small></div></div>`;
  await shot(t.f,page(`<div class="pg"><div class="tag">せかいが もし100人の村だったら｜2026</div><div class="no">${i+2}/${total}</div><h1>${t.title}</h1>${t.sub?`<p class="sub">${t.sub}</p>`:''}<div class="card">${grid(fills)}</div>${info}<p class="txt">${t.text}</p><div class="src">出典：${t.src}</div></div>`));
 }
 // closing
 await shot('11_みんななかま',page(`<div class="pg" style="background:#fff1c9"><div class="tag">せかいが もし100人の村だったら｜2026</div><div class="no">${total}/${total}</div>
 <h1 style="font-size:66px">この村の 100人は、<br>みんな なかま</h1>
 <p class="txt">この数字は、だれかと くらべるためじゃない。<br>しって、じぶんのこととして かんがえて、<br>みんなのために うごく ための いりぐち。</p>
 ${['じぶんと ちがう くらしの人のことで、もっと しりたいことは なに？','もし きみが ほかの1人だったら、どんな きもちかな？','この村の なかまのために、きょう できることは なに？'].map((q,i)=>`<div style="display:flex;gap:22px;align-items:flex-start;background:#fff;border-radius:36px;padding:28px 32px;margin-top:24px;box-shadow:0 10px 0 #ffe08a"><b style="flex:none;width:64px;height:64px;border-radius:50%;background:#ffb020;color:#fff;display:grid;place-items:center;font-size:34px">${i+1}</b><p style="margin:0;font-size:36px;font-weight:700;line-height:1.5">${q}</p></div>`).join('')}
 <div class="src">数字は四捨五入した約の数。データの年は2024〜2026年。すべて出典で確認ずみ（2026年12月）</div></div>`));
 await b.close();console.log('ok');})();
