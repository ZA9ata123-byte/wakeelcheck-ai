/**
 * عرض الإجابة — بنيتها لا كلماتها.
 *
 * المحرّك يجيب بـMarkdown: قوائم بشرطات، وروابط «([موقع](رابط))»، وعريض.
 * عرضُه نصّاً خاماً أظهر الرموز وقلب السطور المختلطة عربياً وإنجليزياً.
 * هنا يُقرأ الشكل فقط: كلّ كلمةٍ من الإجابة تبقى كما هي (القاعدة 05) —
 * والرابط يُعرض بموقعه، وهو نصّه الظاهر أصلاً.
 */

export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'cite'; label: string; href: string };

export type Block =
  | { kind: 'p'; inline: Inline[] }
  | { kind: 'heading'; inline: Inline[] }
  | { kind: 'list'; ordered: boolean; items: Inline[][] };

const LINK = /\(?\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)\)?|\*\*([^*]+)\*\*/g;

export function parseInline(line: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of line.matchAll(LINK)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'text', text: line.slice(last, at) });
    if (m[3] !== undefined) out.push({ kind: 'strong', text: m[3] });
    else out.push({ kind: 'cite', label: m[1] ?? '', href: m[2] ?? '' });
    last = at + m[0].length;
  }
  if (last < line.length) out.push({ kind: 'text', text: line.slice(last) });
  return out.filter((p) => p.kind !== 'text' || p.text.trim() !== '');
}

const HEADING = /^#{1,6}\s+/;
/** صورة Markdown: لا كلمات فيها، ورابطها خامٌ عند المزوّد — لا تُعرض نصّاً. */
const IMAGE = /!\[[^\]]*\]\([^)\s]*\)/g;
/** «--» و«---» وحدها في سطر: فاصل، لا كلام. */
const RULE = /^[-–—_*\s]{2,}$/;
/**
 * علامتا التمييز في جواب Google العربي: تحيطان بالجزء المُبرز. تُقرآن شكلاً
 * (عريضاً) كما يُقرأ «**»، والكلام بينهما يبقى كما هو.
 */
// بالتشكيل وبدونه («المميّز»، «المميَّز»)، وبالإنجليزية («[Highlight start]»)
// — كما ظهرت في وادي نجد وفت أبطال وrinato، 17 ديسمبر 2026.
const MARK =
  /\[\s*(?:بداية النص الم[\u064B-\u0652يم]+ز|highlight(?:ed text)? start)\s*\]\s*([\s\S]*?)\s*\[\s*(?:نهاية النص الم[\u064B-\u0652يم]+ز|highlight(?:ed text)? end)\s*\]/gi;
/** علامةٌ يتيمة بلا أختها: تُحذف وحدها، والكلام حولها باقٍ. */
const LONE_MARK =
  /\[\s*(?:(?:بداية|نهاية) النص الم[\u064B-\u0652يم]+ز|highlight(?:ed text)? (?:start|end))\s*\]/gi;
const BULLET = /^\s*[-•*]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;

export function parseAnswer(text: string): Block[] {
  const blocks: Block[] = [];
  const shaped = text
    .replace(IMAGE, '')
    .replace(MARK, (_m, inner: string) => (inner.trim() === '' ? '' : `**${inner.trim()}**`))
    .replace(LONE_MARK, '');
  for (const raw of shaped.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === '' || RULE.test(line)) continue;

    // «#### **1. متاجر العطور**» — عنوانٌ في جواب Google، يُعرض عنواناً لا رموزاً.
    if (HEADING.test(line)) {
      blocks.push({ kind: 'heading', inline: parseInline(line.replace(HEADING, '')) });
      continue;
    }

    const bullet = BULLET.test(line);
    const numbered = !bullet && NUMBERED.test(line);
    if (bullet || numbered) {
      const item = parseInline(line.replace(bullet ? BULLET : NUMBERED, ''));
      const prev = blocks[blocks.length - 1];
      if (prev?.kind === 'list' && prev.ordered === numbered) prev.items.push(item);
      else blocks.push({ kind: 'list', ordered: numbered, items: [item] });
      continue;
    }
    // سطرٌ يبدأ «- » داخل فقرة ملتصقة: ChatGPT يجمع القائمة أحياناً في سطرٍ واحد.
    const inlineItems = line.split(/\s+-\s+(?=\S)/);
    if (inlineItems.length > 2) {
      const [lead, ...items] = inlineItems;
      if (lead !== undefined && lead.trim() !== '') blocks.push({ kind: 'p', inline: parseInline(lead) });
      blocks.push({ kind: 'list', ordered: false, items: items.map(parseInline) });
      continue;
    }
    blocks.push({ kind: 'p', inline: parseInline(line) });
  }
  return blocks;
}

/** موقع الرابط بلا www — ما يُعرض على الزرّ. */
export function citeHost(href: string, label: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return label;
  }
}
