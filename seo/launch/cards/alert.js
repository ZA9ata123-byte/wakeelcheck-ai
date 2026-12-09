const { chromium } = require('playwright'); const fs=require('fs');
const L=process.argv[2]; const rtl=L==='ar'; const dir=rtl?'rtl':'ltr';
const C={
 ar:{alert:'انتبه',title:'متجرك ممكن يكون مخفي<br>عن <bdi>ChatGPT</bdi> وأنت ما تدري',head:'4 فحوص · مجانية',
  checks:[['هل <bdi>ChatGPT</bdi> يقدر يقرأ متجرك؟','OAI-SearchBot'],['هل <bdi>Google AI</bdi> محظور؟','Googlebot · Google-Extended'],['تحظر التدريب بس… ولا البحث كله؟','GPTBot ≠ OAI-SearchBot'],['و<bdi>Claude</bdi> و<bdi>Perplexity</bdi> بعد؟','Claude-SearchBot · PerplexityBot']],
  stamp:'مجاني · 10 ثواني · بدون تسجيل'},
 en:{alert:'stop',title:'your store might be<br>invisible to ChatGPT<br>and you’d never know',head:'4 checks · free',
  checks:[['can ChatGPT read your store?','OAI-SearchBot'],['is Google AI blocked?','Googlebot · Google-Extended'],['blocking just training… or search too?','GPTBot ≠ OAI-SearchBot'],['what about Claude and Perplexity?','Claude-SearchBot · PerplexityBot']],
  stamp:'free · 10 seconds · no signup'}}[L];
const fam=rtl?`A,M,'Noto Color Emoji'`:`M,A,'Noto Color Emoji'`;
const cards=C.checks.map((c,i)=>`<div class=card style="animation-delay:${4600+i*1400}ms"><div class=num>0${i+1}</div><div><div class=q>${c[0]}</div><div class=bot dir=ltr>${c[1]}</div></div></div>`).join('');
const html=`<!doctype html><html lang=${L} dir=${dir}><meta charset=utf-8><style>
@font-face{font-family:A;src:url(aitchek-ar-700.woff);font-weight:700}@font-face{font-family:A;src:url(aitchek-ar-400.woff);font-weight:400}
@font-face{font-family:M;src:url(manrope-700.woff);font-weight:700}@font-face{font-family:M;src:url(manrope-400.woff);font-weight:400}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#070b13;color:#f2f7fe;font-family:${fam}}
body:before{content:'';position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:60px 60px}
.al{position:absolute;left:0;right:0;text-align:center;font-size:150px;font-weight:700;opacity:0;animation:pop .35s cubic-bezier(.2,1.6,.4,1) both, out .4s ease 2.4s forwards}
.al span{color:#ff5a5a}
.a1{top:520px;animation-delay:.2s,2.4s}.a2{top:760px;animation-delay:.8s,2.4s}.a3{top:1000px;animation-delay:1.4s,2.4s}
.title{position:absolute;top:${rtl?250:190}px;left:80px;right:80px;text-align:center;font-size:${rtl?74:64}px;font-weight:700;line-height:1.3;opacity:0;animation:up .5s ease 2.8s both}
.title b{color:#99d7ff}
.head{position:absolute;top:560px;left:0;right:0;text-align:center;opacity:0;animation:up .4s ease 4.2s both}
.head span{display:inline-block;border:2px solid #f0c266;color:#f0c266;border-radius:40px;padding:10px 34px;font-size:40px;font-weight:700}
.cards{position:absolute;top:680px;left:70px;right:70px;display:flex;flex-direction:column;gap:30px}
.card{display:flex;align-items:center;gap:34px;background:#101c2b;border:2px solid #253b52;border-radius:30px;padding:30px 36px;opacity:0;animation:slide .45s cubic-bezier(.2,1.2,.4,1) both}
.num{font-family:M;font-size:64px;font-weight:700;color:#2465f5;min-width:96px}
.q{font-size:48px;font-weight:700;line-height:1.35}
.bot{font-family:ui-monospace,monospace;font-size:30px;color:#8ee3ca;margin-top:10px;text-align:${rtl?'right':'left'}}
.stamp{position:absolute;top:1640px;left:0;right:0;text-align:center;opacity:0;animation:pop .35s cubic-bezier(.2,1.6,.4,1) 10.6s both}
.stamp span{display:inline-block;background:#f0c266;color:#1a1204;border-radius:20px;padding:16px 40px;font-size:48px;font-weight:700}
@keyframes pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
@keyframes out{to{opacity:0;transform:translateY(-60px)}}
@keyframes up{from{opacity:0;transform:translateY(50px)}to{opacity:1;transform:none}}
@keyframes slide{from{opacity:0;transform:translateX(${rtl?'':'-'}140px)}to{opacity:1;transform:none}}
</style><body>
<div class="al a1">${C.alert} <span>🔴</span></div><div class="al a2">${C.alert} <span>🔴</span></div><div class="al a3">${C.alert} <span>🔴</span></div>
<div class=title>${C.title.replace('ChatGPT','<b>ChatGPT</b>')}</div><div class=head><span>${C.head}</span></div>
<div class=cards>${cards}</div><div class=stamp><span>${C.stamp}</span></div></body>`;
(async()=>{fs.writeFileSync(`a-${L}.html`,html);fs.mkdirSync(`fr-${L}`,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+`/a-${L}.html`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const N=Math.round(12.6*30);
for(let f=0;f<N;f++){const t=f*1000/30;await p.evaluate(t=>{for(const a of document.getAnimations()){a.pause();a.currentTime=t;}},t);
 await p.screenshot({path:`fr-${L}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
