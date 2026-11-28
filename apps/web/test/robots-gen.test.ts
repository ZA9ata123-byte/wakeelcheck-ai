import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowed, isNamed, parseRobots } from '@wakeelcheck/readiness';
import { CHECKED_CRAWLERS } from '../lib/crawler-check';
import { GEN_CRAWLERS, buildRobotsTxt } from '../lib/robots-gen';

/**
 * مولّد robots.txt: ما يكتبه يُقرأ بمحلّلنا كما قصد التاجر — زواحف البحث
 * مسموحةٌ دائماً، والتدريب بقراره، والصفحات الخاصّة محظورة على الجميع.
 */

const search = CHECKED_CRAWLERS.filter((c) => c.purpose === 'search').map((c) => c.agent);
const training = CHECKED_CRAWLERS.filter((c) => c.purpose === 'training').map((c) => c.agent);

test('المولّد يعرف زواحف الفاحص نفسها — لا قائمة ثانية تتأخّر عنها', () => {
  assert.deepEqual(
    GEN_CRAWLERS.map((c) => c.agent).sort(),
    CHECKED_CRAWLERS.map((c) => c.agent).sort()
  );
});

test('الافتراضي: كلّ زواحف البحث والتدريب مسموحة، ومذكورةٌ بالاسم', () => {
  const r = parseRobots(buildRobotsTxt({ blockTraining: [], privatePaths: [], sitemap: '' }));
  for (const a of [...search, ...training]) {
    assert.ok(isAllowed(r, a, '/products/oud'), a);
    assert.ok(isNamed(r, a), a);
  }
});

test('منع التدريب لا يمسّ البحث', () => {
  const r = parseRobots(buildRobotsTxt({ blockTraining: ['GPTBot', 'ClaudeBot', 'Google-Extended'], privatePaths: [], sitemap: '' }));
  for (const a of training) assert.equal(isAllowed(r, a, '/'), false, a);
  for (const a of search) assert.ok(isAllowed(r, a, '/'), a);
});

test('الصفحات الخاصّة محظورة على الجميع — حتى زواحف البحث المذكورة بالاسم', () => {
  const r = parseRobots(buildRobotsTxt({ blockTraining: [], privatePaths: ['/cart', 'checkout', ' /account '], sitemap: '' }));
  for (const a of [...search, 'SomeOtherBot']) {
    assert.equal(isAllowed(r, a, '/cart'), false, a);
    assert.equal(isAllowed(r, a, '/checkout/step'), false, a);
    assert.equal(isAllowed(r, a, '/account'), false, a);
    assert.ok(isAllowed(r, a, '/products/oud'), a);
  }
});

test('الخريطة تُضاف إن كانت رابطاً مطلقاً، وتُتجاهل غير ذلك', () => {
  assert.match(buildRobotsTxt({ blockTraining: [], privatePaths: [], sitemap: 'https://x.sa/sitemap.xml' }), /^Sitemap: https:\/\/x\.sa\/sitemap\.xml$/m);
  assert.doesNotMatch(buildRobotsTxt({ blockTraining: [], privatePaths: [], sitemap: 'sitemap.xml' }), /Sitemap:/);
});

test('زاحفٌ غير معروف في قائمة المنع لا يُكتب — ولا يُحظر بحثٌ بالخطأ', () => {
  const text = buildRobotsTxt({ blockTraining: ['OAI-SearchBot', 'Evil\nUser-agent: *'], privatePaths: [], sitemap: '' });
  const r = parseRobots(text);
  assert.ok(isAllowed(r, 'OAI-SearchBot', '/'));
  assert.doesNotMatch(text, /Evil/);
});
