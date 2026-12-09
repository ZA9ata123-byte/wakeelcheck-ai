const { chromium } = require('playwright'); const fs=require('fs');
const T={
 ar:[['صرفت 3 آلاف على الإعلانات…','جاك طلبين.<br>واحد منهم عمّك 🙂'],
     ['دفعت لمؤثرة…','وتحت الستوري<br>كود خصم منافسك 💀'],
     ['أمك سألت <bdi>ChatGPT</bdi><br>عن أفضل متجر…','ورشّح لها منافسك 😭'],
     ['متجرك حاظر <bdi>ChatGPT</bdi><br>من سنتين…','المبرمج:<br>«هذا للأمان يا غالي» 👍']],
 en:[['spent $800 on ads…','2 orders.<br>one was your uncle 🙂'],
     ['paid an influencer…','your competitor’s code<br>under her story 💀'],
     ['your mom asked ChatGPT<br>for the best store…','it recommended<br>your competitor 😭'],
     ['your store has blocked<br>ChatGPT for 2 years…','your dev:<br>“it’s for security bro” 👍']]};
const END={ar:['POV: عندك متجر أونلاين 😭','افحص متجرك قبل لا تسأل أمك <bdi>ChatGPT</bdi> 😂'],en:['POV: you run an online store 😭','check your store before your mom does 😂']};
const css=(rtl)=>`@font-face{font-family:A;src:url(aitchek-ar-700.woff);font-weight:700}
@font-face{font-family:A;src:url(aitchek-ar-400.woff);font-weight:400}
@font-face{font-family:M;src:url(manrope-700.woff);font-weight:700}
@font-face{font-family:M;src:url(manrope-400.woff);font-weight:400}
html,body{margin:0;background:transparent}
.t{width:1000px;text-align:center;color:#111;font-family:${rtl?'A,M':'M,A'},'Noto Color Emoji',sans-serif;padding:10px 0}
.top{font-size:76px;font-weight:700;line-height:1.3}
.bot{font-size:70px;font-weight:700;line-height:1.35}
.bot span{background:#ffe066;border-radius:18px;padding:4px 18px;box-decoration-break:clone;-webkit-box-decoration-break:clone}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1254,height:1254}});
// drawings
for(let i=1;i<=4;i++){fs.writeFileSync('o.html',`<body style="margin:0"><img src="s${i}.webp" width=1254 height=1254>`);await p.goto('file://'+process.cwd()+'/o.html');await p.waitForTimeout(300);await p.screenshot({path:`d${i}.png`,clip:{x:0,y:250,width:1254,height:760}});}
await p.setViewportSize({width:1000,height:600});
for(const L of ['ar','en']){const rtl=L==='ar';
 for(let i=0;i<4;i++){for(const [k,txt] of [['top',T[L][i][0]],['bot',T[L][i][1]]]){
  fs.writeFileSync('t.html',`<!doctype html><meta charset=utf-8><style>${css(rtl)}</style><div class="t ${k}" dir=${rtl?'rtl':'ltr'} id=x>${k==='bot'?'<span>'+txt+'</span>':txt}</div>`);
  await p.goto('file://'+process.cwd()+'/t.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
  await (await p.$('#x')).screenshot({path:`${L}-${k}${i+1}.png`,omitBackground:true});}}
 // end card 1080x1920
 await p.setViewportSize({width:1080,height:1920});
 fs.writeFileSync('e.html',`<!doctype html><meta charset=utf-8><style>${css(rtl)} body{background:#fff;width:1080px;height:1920px;display:flex;flex-direction:column;align-items:center;justify-content:center}
 .h{font-size:72px;font-weight:700;width:960px;text-align:center;font-family:${rtl?'A,M':'M,A'},'Noto Color Emoji';line-height:1.35}
 img{width:220px;margin:90px 0 30px}.n{font-family:M;font-weight:700;font-size:96px;letter-spacing:10px;color:#070b13}.u{font-family:M;font-size:64px;color:#2465f5;margin-top:16px}</style>
 <div class=h dir=${rtl?'rtl':'ltr'}>${END[L][1]}</div><img src=logo-512.png><div class=n>AITCHEK</div><div class=u>aitchek.online</div>`);
 await p.goto('file://'+process.cwd()+'/e.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${L}-end.png`});
 // hook card
 fs.writeFileSync('h.html',`<!doctype html><meta charset=utf-8><style>${css(rtl)} body{background:#070b13;width:1080px;height:1920px;display:flex;align-items:center;justify-content:center}
 .h{color:#fff;font-size:104px;font-weight:700;width:940px;text-align:center;font-family:${rtl?'A,M':'M,A'},'Noto Color Emoji';line-height:1.3}</style><div class=h dir=${rtl?'rtl':'ltr'}>${END[L][0]}</div>`);
 await p.goto('file://'+process.cwd()+'/h.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${L}-hook.png`});
 await p.setViewportSize({width:1000,height:600});
}
await b.close();})();
