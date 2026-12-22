/**
 * هل هذان الاسمان علامةٌ واحدة؟ — للمقارنة في الزمن.
 *
 * المحرّك يكتب «زوهو بوكس» اليوم و«Zoho Books» بعد ثلاثة أيام، فتقول النشرة
 * «ظهر» و«غاب» عن الشركة نفسها: خبران كاذبان عن لا شيء. فنجمع الأسماء:
 *
 * - ما في القوسين اسمٌ ثانٍ: «أُناس (Ounass)».
 * - والبلد والوصف العامّ يسقطان: «نمشي الكويت»، «موقع أُناس».
 * - والعربيّ واللاتينيّ يُقابَلان بهيكل الحروف الساكنة: فرات ≈ Furat.
 *
 * الهيكل يُقابل **بين الخطّين وحدهما**: «دفترة» و«دفاتر» هيكلٌ واحد وشركتان.
 * وإن احتمل الهيكل اسمين في الخطّ نفسه لم يُجمع شيء — لا نخمّن.
 */

import { normalizeArabic } from './mentions.ts';

/** بلدانٌ وأوصافٌ تحيط بالاسم ولا تميّزه. مطبَّعة كما يُخرجها `normalizeArabic`. */
const AROUND = new Set(
  ('الكويت كويت كويتي كويتيه السعوديه سعودي سعوديه الامارات اماراتي قطر البحرين عمان خليجي محلي محليه فرع موقع متجر برنامج منصه ' +
    'اونلاين ستور للملابس للازياء kuwait kw ksa saudi uae qatar bahrain oman me online site official store stores fashion').split(' ')
);

/** ما بقي وحده من هذه لا يكفي اسماً: «سوق الكويت» ليس «سوق». */
const TOO_GENERIC = new Set('سوق مجمع بوتيك متجر محل دار بيت شركه عبايه عبايات shop market boutique mall abaya'.split(' '));

/** وصفٌ لا اسم، ولو جاء بين قوسين: «Styli (قسم العبايات)». */
const DESCRIBES = /^(قسم|فرع|المعروف|سابقا|خليجي|محلي|by|formerly)( |$)/;

const ARABIC = /[\u0600-\u06ff]/;

function trimAround(part: string): string {
  const words = part.split(' ').filter((w) => w !== '');
  const kept = words.filter((w) => !AROUND.has(w));
  if (kept.length === 0 || (kept.length === 1 && TOO_GENERIC.has(kept[0] as string))) return words.join(' ');
  return kept.join(' ');
}

/** أسماء العلامة في نصٍّ واحد: كلّ خطٍّ وحده، وما في القوسين وحده. */
function aliases(name: string): string[] {
  const clean = normalizeArabic(name)
    .replace(/['’`]/g, '')
    .replace(/\.(com|net|co|sa|shop|store|me)\b/g, ' ')
    .replace(/[*"«»•]/g, ' ');

  const out = new Set<string>();
  for (const segment of clean.split(/[()]|\s[-–—]\s/)) {
    // «سنتربوينت / ماكس» شركتان في سطر: الأولى وحدها تمثّل السطر.
    const part = segment.split(/[/|،,]/)[0] ?? '';
    if (out.size > 0 && DESCRIBES.test(part.trim())) continue;
    const words = part.replace(/[^\p{L}\p{N}&+ ]/gu, ' ').split(/\s+/).filter((w) => w !== '');
    for (const script of [true, false]) {
      const mine = trimAround(words.filter((w) => ARABIC.test(w) === script).join(' '));
      // وصفٌ بلا اسم («محلي»، «Kuwait site») ليس اسماً ثانياً.
      if (mine !== '' && !mine.split(' ').every((w) => AROUND.has(w) || TOO_GENERIC.has(w))) out.add(mine);
    }
  }
  return out.size > 0 ? [...out] : [clean.replace(/\s+/g, ' ').trim()];
}

const AR: Record<string, string> = {
  ب: 'b', پ: 'b', ت: 't', ط: 't', ث: 't', ذ: 't', د: 'd', ض: 'd', ج: 'g', غ: 'g', گ: 'g', ح: 'h', ه: 'h', خ: 'k', ق: 'k', ك: 'k',
  ر: 'r', ز: 's', س: 's', ص: 's', ظ: 's', ش: 'S', چ: 'S', ف: 'f', ڤ: 'f', ڨ: 'f', ل: 'l', م: 'm', ن: 'n',
};
const LATIN: Record<string, string> = {
  b: 'b', p: 'b', t: 't', d: 'd', j: 'g', g: 'g', h: 'h', k: 'k', q: 'k', c: 'k', r: 'r', z: 's', s: 's', f: 'f', v: 'f', l: 'l', m: 'm', n: 'n',
};

/** الحروف الساكنة بأبجديةٍ واحدة. `null` حين لا يبقى ما يكفي للمقابلة. */
function skeleton(alias: string): string | null {
  const arabic = ARABIC.test(alias);
  const words = alias.split(' ').map((w) => {
    if (arabic) {
      return [...w.replace(/ه$/, '').replace(/(.)\1/g, '$1')].map((c) => AR[c] ?? '').join('');
    }
    const s = w
      .replace(/(?<=[a-z])9(?=[a-z])/g, 's')
      .replace(/(.)\1/g, '$1')
      .replace(/sh|ch/g, 'S')
      .replace(/th/g, 't')
      .replace(/kh/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/ph/g, 'f')
      .replace(/c(?=[eiy])/g, 's')
      .replace(/x/g, 'ks')
      .replace(/h$/, '');
    return [...s].map((c) => (c === 'S' ? 'S' : (LATIN[c] ?? ''))).join('');
  });
  const key = words.join('');
  if (key.length >= 2) return key;
  // «أودو» و«Odoo»: ساكنٌ واحد لا يكفي، فتدخل الواو والياء معه.
  const vowels = arabic
    ? alias.replace(/^ا(?=[وي])/, '').replace(/و/g, 'o').replace(/ي/g, 'i').replace(/ا/g, 'a').replace(/د/g, 'd')
    : alias.replace(/[uw]/g, 'o').replace(/[ey]/g, 'i').replace(/(.)\1/g, '$1');
  return /^[a-z]{3,}$/.test(vowels) ? `~${vowels}` : null;
}

/**
 * يجمع قائمة أسماءٍ علاماتٍ، ويُرجع معرّف علامة كلّ اسم. القائمة كلّها تُعطى
 * معاً: «أُناس (Ounass)» في قياسٍ يعلّمنا أن «أُناس» و«Ounass» في الآخر واحد.
 */
export function brandGroups(names: readonly string[]): (name: string) => string {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    const p = parent.get(x);
    if (p === undefined || p === x) return x;
    const root = find(p);
    parent.set(x, root);
    return root;
  };
  const join = (a: string, b: string): void => {
    parent.set(find(a), find(b));
  };

  const bySkeleton = new Map<string, { arabic: Set<string>; latin: Set<string> }>();
  for (const name of names) {
    const all = aliases(name);
    for (const alias of all) {
      if (!parent.has(alias)) parent.set(alias, alias);
      join(alias, all[0] as string);
      // «سنتر بوينت» و«سنتربوينت».
      const compact = `=${alias.replace(/ /g, '')}`;
      if (!parent.has(compact)) parent.set(compact, compact);
      join(alias, compact);
      const key = skeleton(alias);
      if (key === null) continue;
      const slot = bySkeleton.get(key) ?? { arabic: new Set(), latin: new Set() };
      (ARABIC.test(alias) ? slot.arabic : slot.latin).add(alias);
      bySkeleton.set(key, slot);
    }
  }

  for (const { arabic, latin } of bySkeleton.values()) {
    const [a] = arabic;
    const [l] = latin;
    if (a === undefined || l === undefined) continue;
    // أكثر من علامةٍ في خطٍّ واحد: لا نعرف أيّها المقصود.
    if (new Set([...arabic].map(find)).size > 1 || new Set([...latin].map(find)).size > 1) continue;
    join(a, l);
  }

  return (name) => find(aliases(name)[0] as string);
}
