import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brandGroups } from '../src/index.ts';

/** هل يعدّ `brandGroups` الاسمين علامةً واحدة، ومعهما بقيّة الأسماء؟ */
const same = (a: string, b: string, ...others: string[]): boolean => {
  const id = brandGroups([a, b, ...others]);
  return id(a) === id(b);
};

// 22 ديسمبر 2026: نشرةٌ قالت «ظهر Zoho Books» و«غاب زوهو بوكس» في الرسالة نفسها.
test('الاسم بالعربية وبالإنجليزية علامةٌ واحدة', () => {
  for (const [a, b] of [
    ['زوهو بوكس', 'Zoho Books'],
    ['أُناس', 'Ounass'],
    ['نمشي', 'Namshi'],
    ['نامشي', 'Namshi'],
    ['بلومينغديلز', "Bloomingdale's"],
    ['بلومينغديلز', 'Bloomingdale’s'],
    ['زارا', 'ZARA'],
    ['سنتربوينت', 'Centrepoint'],
    ['جرير', 'Jarir'],
    ['نون', 'Noon'],
    ['شي إن', 'SHEIN'],
    ['أودو', 'Odoo'],
    ['الوريف', 'Alwareef'],
  ] as const) assert.ok(same(a, b), `${a} ≠ ${b}`);
});

test('البلد والوصف والزينة حول الاسم لا تجعله اسماً آخر', () => {
  for (const [a, b] of [
    ['Ounass الكويت', 'Ounass'],
    ['نمشي الكويت', 'Namshi نمشي'],
    ['أُناس (Ounass - فرع الكويت)', 'موقع أُناس (Ounass Kuwait)'],
    ['ZARA الكويت', 'زارا الكويت (Zara)'],
    ['Nayra (محلي كويتي)', 'Nayra'],
    ['Azadea.com الكويت', 'Azadea'],
    ['وافِق', 'وافق'],
    ['سنتر بوينت', 'سنتربوينت'],
    ['برنامج حسابيات', 'حسابيات'],
    ['نمشي ** (Namshi)', 'Namshi'],
    ['Riva Fashion', 'Riva'],
  ] as const) assert.ok(same(a, b), `${a} ≠ ${b}`);
});

test('القوسان يعلّمان الاسمين ولو اختلف نطقهما', () => {
  assert.ok(same('إكسترا', 'eXtra Stores', 'إكسترا (eXtra Stores)'));
});

test('علاماتٌ مختلفة تبقى مختلفة — ولو تشابهت حروفها', () => {
  for (const [a, b] of [
    ['دفترة', 'دفاتر'],
    ['قيود', 'وافق'],
    ['نون', 'نمشي'],
    ['سوق الكويت', 'سوق السالمية'],
    ['سوق الكويت', 'بوتيك الكويت'],
    ['Abaya Lab', 'Abaya Tooq'],
    ['Riva', 'رواء'],
    ['Zara', 'H&M'],
    ['بيت الأناقة', 'بيت العباية'],
    // جُمعت خطأً حين جُرّب على إجاباتٍ حقيقية:
    ['Ounass (قسم العبايات)', 'Styli (قسم العبايات)'],
    ['Tamanna', 'العثمان'],
  ] as const) assert.ok(!same(a, b), `${a} = ${b}`);
  assert.ok(!same('دفترة', 'دفاتر', 'Daftra'), 'اسمٌ لاتينيّ يحتمل اثنين لا يجمعهما');
});

test('اسمان بينهما «/» شركتان، لا شركةٌ واحدة', () => {
  const id = brandGroups(['سنتربوينت / ماكس (Centrepoint / Max)', 'ماكس', 'سنتربوينت', 'Max', 'Centrepoint']);
  assert.notEqual(id('ماكس'), id('سنتربوينت'));
  assert.equal(id('ماكس'), id('Max'));
  assert.equal(id('سنتربوينت'), id('Centrepoint'));
});
