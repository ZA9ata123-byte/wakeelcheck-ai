import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forBusiness, studioCopy } from '../lib/studio-copy';
import { reportEmail } from '../lib/mailer';

const REPORT_KEYS = ['reportTitle', 'notMentioned', 'mentioned', 'noCompetitors', 'store', 'you', 'fixDesc', 'codeTitle', 'technicalNote', 'missingDesc'] as const;

test('تقرير شركة أو تطبيق: لا «متجر» ولا «store» في كلام التقرير (17 ديسمبر 2026)', () => {
  for (const type of ['service', 'app'] as const) {
    for (const locale of ['ar', 'en'] as const) {
      const t = forBusiness(studioCopy[locale], type, locale);
      for (const k of REPORT_KEYS) {
        assert.ok(!/متجر|store/i.test(String(t[k])), `${type}/${locale}/${k}: ${String(t[k])}`);
      }
      assert.ok(!/متجر|store/i.test(t.mentionKinds.store), `${type}/${locale}/mentionKinds`);
    }
  }
});

test('المتجر وتقرير قديم بلا نوع: الكلام كما كان حرفاً بحرف', () => {
  assert.equal(forBusiness(studioCopy.ar, 'store', 'ar'), studioCopy.ar);
  assert.equal(forBusiness(studioCopy.ar, undefined, 'ar'), studioCopy.ar);
});

test('بريد التقرير لشركة: «تقريرك» و«ذُكر نشاطك»', () => {
  const mail = reportEmail(
    { domain: 'najd-valley.com', mentioned: 0, answers: 2, rivals: [], fix: null, type: 'service' },
    { to: 'o@x.com', url: 'https://aitchek.online/?r=1', locale: 'ar' }
  );
  assert.ok(!mail.text.includes('متجر'), mail.text);
  assert.ok(mail.text.includes('ذُكر نشاطك في 0 من 2 إجابات.'));
});
