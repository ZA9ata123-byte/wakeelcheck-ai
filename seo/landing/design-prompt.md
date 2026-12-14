# Prompt for the designer: founder landing page (3D, Three.js + GSAP)

> Paste everything under the line. Base: `seo/landing/founder.html` (structure and copy are final).

---

Build a single-page personal landing page for a brand builder. Arabic, right-to-left, Gulf audience. It must feel premium and alive (a real 3D experience with Three.js and GSAP), but the text must stay real HTML (not drawn in the canvas), fast, and readable on a phone.

## Who it is for

Boussetta turns real-world projects into brands and runs them end to end: identity, online store, social media and ads (Meta, TikTok, Snap). Visitors are business owners and investors in the Gulf. The one action we want: **message him on WhatsApp**. The second action: try his tool, AITCHEK.

## The 3D idea: "from raw to brand"

One 3D object tells the whole story as the visitor scrolls (GSAP ScrollTrigger drives the Three.js scene):

1. **Hero:** a raw, matte, untextured block (like clay or plain cardboard) floating slowly, soft studio light, subtle reaction to the mouse (or device tilt on phone).
2. **Section "البراند":** the block gets its identity. Edges sharpen, a clean material and the accent color flow over it, a simple logo mark appears on its face.
3. **Section "المتجر":** the block unfolds into a premium product box / a phone showing a store screen.
4. **Section "النمو":** light particles rise from the object like an upward chart, calm, not flashy.
5. **Section "AITCHEK":** the object turns and a soft scanning light passes over it (the tool scans stores).
6. **Final CTA:** the finished branded object rests in the center, the WhatsApp button below it.

Feel: Apple product page meets a luxury Gulf brand. Calm, confident, generous space. No neon, no cyberpunk, no stock 3D robots.

## Copy (use exactly, Arabic)

- Header: name `Boussetta` · link `@boussetta15a` → https://x.com/boussetta15a (force LTR on the handle)
- H1: `أحوّل مشروعك إلى براند يبيع`
- Sub: `من الهوية، إلى المتجر، إلى السوشيال والإعلانات. المشروع كامل في يد وحدة، وتعرف مين تكلّم.`
- Primary button: `كلّمني على الواتساب` → `https://wa.me/WHATSAPP_NUMBER` (keep this placeholder; the owner fills it)
- Proof line: `بنيت متجراً وصل 400 ألف دولار مبيعات، وأشتغل اليوم مع براندات في الخليج.`
- Section title: `براندات أشتغل معها الآن`, three cards, each opens in a new tab, badge `عميل حالي`:
  - `فكرة` · fekra-kw.com → https://www.fekra-kw.com/
  - `أبو العز` · aboalizz.com → https://aboalizz.com/
  - `بيلا` · bellaq8.com → https://bellaq8.com/
- Section title: `كيف أشتغل`, three steps:
  - `01 البراند`: `الاسم، والهوية، والكلام اللي يقوله البراند عن نفسه.`
  - `02 المتجر`: `متجر يبيع: صفحات منتج واضحة، وطريق شراء بلا عوائق.`
  - `03 النمو`: `سوشيال، وإعلانات Meta وTikTok وSnap، وقياس كل ريال.`
- Section title: `آخر شي بنيته`
  - `AITCHEK`: `أداة تفحص هل متجرك يطلع لما العميل يسأل ChatGPT وقوقل، ومين يطلع بدالك.`
  - Button: `افحص متجرك مجاناً` → https://aitchek.online/?utm_source=founder&utm_medium=landing&utm_campaign=bio
- Final: `عندك مشروع؟ خلّنا نحوّله لبراند.` + WhatsApp button again
- Footer: `Boussetta` · `X · @boussetta15a`

## Do not

- Don't invent anything: no extra clients, logos, testimonials, numbers, awards or years of experience. Only the copy above.
- Don't use the clients' real logos (we don't have them as files). Brand names as text only.
- Don't put any text inside the 3D canvas.

## Visual system

- Font: IBM Plex Sans Arabic (Google Fonts), weights 400/500/700.
- Colors as CSS variables, with light and dark mode (`prefers-color-scheme`):
  - Light: background `#fbfaf7`, surface `#ffffff`, text `#15140f`, muted `#5f5b52`, line `#e7e3da`, accent `#0f7a55`
  - Dark: background `#0f0f0d`, surface `#181815`, text `#f3f1ea`, muted `#a6a196`, line `#2a2925`, accent `#2bbf86`
- The 3D object uses the same accent; lighting adapts to light/dark mode.

## Technical requirements

- One self-contained `index.html` (inline CSS/JS) that can be deployed as a static page.
- Pinned CDN versions: Three.js `0.160.0` and GSAP `3.12.5` + ScrollTrigger, from cdnjs or jsDelivr.
- Text is HTML and is visible before the 3D loads. The canvas sits behind the content and never blocks clicks.
- Phone first (390px wide): lighter geometry, lower pixel ratio (max 1.5), fewer particles. Must run smoothly on a mid-range Android.
- `prefers-reduced-motion`: no scroll animation, show the final object still.
- If WebGL is not available, show a static image or gradient. The page still works fully.
- Page weight: under 1.5 MB total. First text visible in under 2 seconds on 4G.
- RTL everywhere; LTR only for domains and the X handle.
- Meta title: `Boussetta · أحوّل مشروعك إلى براند يبيع`. Add Open Graph tags and a description.
