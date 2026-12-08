const { chromium } = require('playwright'); const fs=require('fs');
const cards=[
 ['seo','قديم السيو','الصفحة الأولى في جوجل 5 سنين…<br>ومختفي في <bdi>ChatGPT</bdi>.'],
 ['bot','حاظر البوتات','حظرت كل بوتات الذكاء الاصطناعي عشان أحمي محتواي…<br>والحين <bdi>ChatGPT</bdi> ما يقدر يرشّحني.'],
 ['js','متجر الجافاسكربت','صفحة منتجي تجنن…<br>و<bdi>ChatGPT</bdi> يشوفها فاضية.'],
 ['insta','متجر الإنستقرام بس','عندي 50 ألف متابع…<br>و<bdi>ChatGPT</bdi> عمره ما سمع فيني.'],
];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1254,height:1254}});
for(const [f,t,r] of cards){
 const html=`<!doctype html><html lang=ar><meta charset=utf-8><style>
 @font-face{font-family:A;src:url(aitchek-ar-700.woff);font-weight:700}
 @font-face{font-family:A;src:url(aitchek-ar-400.woff);font-weight:400}
 html,body{margin:0;width:1254px;height:1254px;overflow:hidden;background:#fff}
 .c{position:relative;width:1254px;height:1254px;background:#fefefe;border-radius:40px;overflow:hidden}
 .art{position:absolute;left:0;right:0;top:215px;height:795px;background:url(${f}.webp) 0 -215px/1254px 1254px}
 .band{position:absolute;left:40px;right:40px;text-align:center;direction:rtl;font-family:A,sans-serif;color:#111}
 .top{top:60px;font-size:92px;font-weight:700;line-height:1.2}
 .bot{top:1030px;font-size:54px;line-height:1.5;font-weight:400}
 </style><div class=c><div class=art></div><div dir=rtl class="band top">${t}</div><div dir=rtl class="band bot">${r}</div></div>`;
 fs.writeFileSync(f+'-ar.html',html);
 await p.goto('file://'+process.cwd()+'/'+f+'-ar.html');await p.waitForTimeout(300);await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:`card-ar-${f}.png`});
 console.log(f);
}
await b.close();})();
