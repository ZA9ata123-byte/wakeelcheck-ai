const { chromium } = require('playwright'); const fs=require('fs');
const T={
 ar:{s:[['جوجل أضاف نقرات الذكاء الاصطناعي<br>في <bdi>Search Console</bdi>…','أنت: أخيراً 🎉'],
        ['أنت: أي سؤال أظهر متجري؟','جوجل: نعطيك مواضيع بس 🤐'],
        ['أنت: ومين انذكر بدالي؟','جوجل: 🤷'],
        ['فتسأل الذكاء الاصطناعي بنفسك…','منافسك. مرة ثانية 💀']],
     hook:'جوجل أخيراً يعطيك<br>أرقام الذكاء الاصطناعي…<br>بس فيه شي ناقص 👀', end:'شوف مين انذكر بدالك 👇'},
 en:{s:[['Google added AI clicks<br>to Search Console…','you: FINALLY 🎉'],
        ['you: which question<br>showed my store?','Google: we only show themes 🤐'],
        ['you: who got recommended<br>instead of me?','Google: 🤷'],
        ['so you ask the AI yourself…','your competitor. again. 💀']],
     hook:'Google finally shows<br>your AI numbers…<br>but something’s missing 👀', end:'see who got named instead 👇'}};
const font=(rtl)=>`@font-face{font-family:A;src:url(aitchek-ar-700.woff);font-weight:700}
@font-face{font-family:A;src:url(aitchek-ar-400.woff);font-weight:400}
@font-face{font-family:M;src:url(manrope-700.woff);font-weight:700}
@font-face{font-family:M;src:url(manrope-400.woff);font-weight:400}`;
const fam=(rtl)=>`${rtl?'A,M':'M,A'},'Noto Color Emoji',sans-serif`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1254,height:1254}});
const go=async(h)=>{fs.writeFileSync('t.html',h);await p.goto('file://'+process.cwd()+'/t.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);};
for(let i=1;i<=4;i++){await go(`<body style="margin:0"><img src="s${i}.webp" width=1254 height=1254>`);await p.screenshot({path:`d${i}.png`,clip:{x:60,y:330,width:1134,height:600}});}
for(const L of ['ar','en']){const rtl=L==='ar',dir=rtl?'rtl':'ltr';fs.mkdirSync('cards-'+L,{recursive:true});
 // static cards 1254
 await p.setViewportSize({width:1254,height:1254});
 for(let i=0;i<4;i++){const [t,u]=T[L].s[i];
  await go(`<!doctype html><meta charset=utf-8><style>${font()}html,body{margin:0}
  .c{position:relative;width:1254px;height:1254px;background:url(s${i+1}.webp) 0 0/1254px 1254px}
  .x{position:absolute;left:60px;right:60px;text-align:center;color:#111;font-family:${fam(rtl)};display:flex;align-items:center;justify-content:center}
  .a{top:60px;height:260px;font-size:70px;font-weight:700;line-height:1.3}.b{top:930px;height:240px;font-size:64px;font-weight:700;line-height:1.3}
  .b span{background:#ffe066;border-radius:16px;padding:2px 16px}
  .n{position:absolute;top:34px;${rtl?'right':'left'}:44px;font-family:M;font-size:34px;font-weight:700;color:#9aa}
  .w{position:absolute;bottom:26px;${rtl?'left':'right'}:44px;font-family:M;font-size:28px;color:#aab}</style>
  <div class=c><div class=n>${i+1}/4</div><div class="x a" dir=${dir}><span>${t}</span></div><div class="x b" dir=${dir}><span>${u}</span></div><div class=w>aitchek.online</div></div>`);
  await p.screenshot({path:`cards-${L}/${i+1}.png`});}
 // reel text pngs
 await p.setViewportSize({width:1000,height:700});
 for(let i=0;i<4;i++){for(const [k,txt] of [['top',T[L].s[i][0]],['bot',T[L].s[i][1]]]){
  await go(`<!doctype html><meta charset=utf-8><style>${font()}html,body{margin:0;background:transparent}
  .t{width:1000px;text-align:center;color:#111;font-family:${fam(rtl)};padding:10px 0;font-weight:700}
  .top{font-size:78px;line-height:1.3}.bot{font-size:72px;line-height:1.35}
  .bot span{background:#ffe066;border-radius:18px;padding:4px 18px;box-decoration-break:clone;-webkit-box-decoration-break:clone}</style>
  <div class="t ${k}" dir=${dir} id=x>${k==='bot'?'<span>'+txt+'</span>':txt}</div>`);
  await (await p.$('#x')).screenshot({path:`${L}-${k}${i+1}.png`,omitBackground:true});}}
 await p.setViewportSize({width:1080,height:1920});
 await go(`<!doctype html><meta charset=utf-8><style>${font()}body{margin:0;background:#070b13;width:1080px;height:1920px;display:flex;align-items:center;justify-content:center}
 .h{color:#fff;font-size:100px;font-weight:700;width:960px;text-align:center;font-family:${fam(rtl)};line-height:1.3}</style><div class=h dir=${dir}>${T[L].hook}</div>`);
 await p.screenshot({path:`${L}-hook.png`});
 await go(`<!doctype html><meta charset=utf-8><style>${font()}body{margin:0;background:#fff;width:1080px;height:1920px;display:flex;flex-direction:column;align-items:center;justify-content:center}
 .h{font-size:80px;font-weight:700;font-family:${fam(rtl)}}img{width:220px;margin:80px 0 30px}.n{font-family:M;font-weight:700;font-size:96px;letter-spacing:10px;color:#070b13}.u{font-family:M;font-size:64px;color:#2465f5;margin-top:16px}</style>
 <div class=h dir=${dir}>${T[L].end}</div><img src=logo-512.png><div class=n>AITCHEK</div><div class=u>aitchek.online</div>`);
 await p.screenshot({path:`${L}-end.png`});
}
await b.close();})();
