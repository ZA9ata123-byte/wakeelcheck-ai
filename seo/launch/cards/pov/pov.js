const { chromium } = require('playwright'); const fs=require('fs');
const T={
 ar:[['صرفت 3 آلاف على الإعلانات…','جاك طلبين. واحد منهم عمّك 🙂'],
     ['دفعت لمؤثرة…','وتحت الستوري كود خصم منافسك 💀'],
     ['أمك سألت <bdi>ChatGPT</bdi> عن أفضل متجر…','ورشّح لها منافسك 😭'],
     ['متجرك حاظر <bdi>ChatGPT</bdi> من سنتين…','المبرمج: «هذا للأمان يا غالي» 👍']],
 en:[['spent $800 on ads…','2 orders. one was your uncle 🙂'],
     ['paid an influencer…','your competitor’s discount code under her story 💀'],
     ['your mom asked ChatGPT for the best store…','it recommended your competitor 😭'],
     ['your store has blocked ChatGPT for 2 years…','your dev: “it’s for security bro” 👍']]};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1254,height:1254}});
for(const L of ['ar','en']){fs.mkdirSync(L,{recursive:true});
 for(let i=0;i<4;i++){const [top,bot]=T[L][i];const rtl=L==='ar';
 const html=`<!doctype html><html lang=${L}><meta charset=utf-8><style>
 @font-face{font-family:A;src:url(aitchek-ar-700.woff);font-weight:700}
 @font-face{font-family:A;src:url(aitchek-ar-400.woff);font-weight:400}
 @font-face{font-family:M;src:url(manrope-700.woff);font-weight:700}
 @font-face{font-family:M;src:url(manrope-400.woff);font-weight:400}
 html,body{margin:0;width:1254px;height:1254px;overflow:hidden;background:#fff}
 .c{position:relative;width:1254px;height:1254px;background:url(s${i+1}.webp) 0 0/1254px 1254px}
 .t{position:absolute;left:60px;right:60px;text-align:center;color:#111;font-family:${rtl?'A,M':'M,A'},'Noto Color Emoji',sans-serif}
 .top{top:70px;height:190px;display:flex;align-items:center;justify-content:center;font-size:66px;font-weight:700;line-height:1.3}
 .bot{top:1010px;height:180px;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:400;line-height:1.35}
 .n{position:absolute;top:34px;${rtl?'right':'left'}:44px;font-family:M;font-size:34px;font-weight:700;color:#9aa}
 .w{position:absolute;bottom:26px;${rtl?'left':'right'}:44px;font-family:M;font-size:28px;color:#aab}
 </style><div class=c><div class=n>${i+1}/4</div><div class="t top" dir=${rtl?'rtl':'ltr'}><span>${top}</span></div><div class="t bot" dir=${rtl?'rtl':'ltr'}><span>${bot}</span></div><div class=w>aitchek.online</div></div>`;
 fs.writeFileSync('t.html',html);await p.goto('file://'+process.cwd()+'/t.html');await p.waitForTimeout(350);await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:`${L}/${i+1}.png`});}}
await b.close();})();
