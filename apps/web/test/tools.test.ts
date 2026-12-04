import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FREE_TOOLS, toolPath, toolsIndexPath } from '../lib/tools';
import { PAGES } from '../lib/seo';
import { llmsTxt } from '../lib/llms';

/** صفحة الأدوات: كلّ أداة فيها لها صفحة حقيقية بالّلغتين، وتُعلَن للمحرّكات. */

const page = (p: string) => join(__dirname, '..', 'app', p.startsWith('/en') ? '(en)' : '(ar)', p, 'page.tsx');

test('كلّ أداة في القائمة لها صفحة بالعربية والإنجليزية، ولها نصّ في اللغتين', () => {
  assert.equal(FREE_TOOLS.length, 3);
  for (const t of FREE_TOOLS) {
    for (const lang of ['ar', 'en'] as const) {
      assert.ok(existsSync(page(toolPath(t.slug, lang))), toolPath(t.slug, lang));
      assert.ok(t[lang].name && t[lang].question && t[lang].time && t[lang].cta);
    }
  }
  assert.ok(existsSync(page(toolsIndexPath('ar'))) && existsSync(page(toolsIndexPath('en'))));
});

test('صفحة الأدوات في خريطة الموقع وفي llms.txt', () => {
  assert.ok(PAGES.some((p) => p.ar === '/tools' && p.en === '/en/tools'));
  assert.match(llmsTxt(), /\/en\/tools\)/);
});
