import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { OnboardingForm } from '@wakeelcheck/db';
import { memoryStore } from '@wakeelcheck/limits';
import { handleOnboarding, type OnboardingDeps } from '../lib/onboarding';
import type { Mail } from '../lib/mailer';

function setup(over: Partial<OnboardingDeps> = {}) {
  const saved: OnboardingForm[] = [];
  const mails: Mail[] = [];
  const deps: OnboardingDeps = {
    store: memoryStore(),
    save: async (f) => void saved.push(f),
    mailer: async (m) => void mails.push(m),
    alertTo: 'owner@aitchek.online',
    env: () => undefined,
    now: () => new Date('2026-12-18T10:00:00Z'),
    ...over,
  };
  return { deps, saved, mails };
}

const req = (body: unknown, ip = '203.0.113.5') =>
  new Request('https://aitchek.online/api/onboarding', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });

const GOOD = {
  plan: 'fix',
  orderId: 'ord_4ucZ7Ts3r7',
  domain: 'https://www.Shop.sa/',
  platform: 'salla',
  name: 'أبو العز',
  email: 'Owner@Shop.sa',
  phone: '+965 5000 0000',
  staffAccess: true,
  offering: 'ألعاب وقرطاسية',
  goals: 'نطلع في سؤال الأسعار',
  locale: 'ar',
};

test('الاستمارة تُحفظ مطبَّعة، والرئيس يُنبَّه بكلّ ما يلزمه', async () => {
  const h = setup();
  const res = await handleOnboarding(req(GOOD), h.deps);
  assert.equal(res.status, 201);
  assert.equal(h.saved[0]?.domain, 'shop.sa');
  assert.equal(h.saved[0]?.email, 'owner@shop.sa');
  assert.equal(h.saved[0]?.orderId, 'ord_4ucZ7Ts3r7');
  assert.equal(h.saved[0]?.staffAccess, true);
  assert.equal(h.mails[0]?.to, 'owner@aitchek.online');
  assert.match(h.mails[0]?.text ?? '', /shop\.sa \(salla\)/);
});

test('لا كلمة سرّ: مفتاحٌ زائد في الطلب لا يُحفظ ولا يُرسل', async () => {
  const h = setup();
  await handleOnboarding(req({ ...GOOD, password: 'hunter2-secret', storePassword: 'x' }), h.deps);
  assert.ok(!JSON.stringify(h.saved).includes('hunter2'));
  assert.ok(!JSON.stringify(h.mails).includes('hunter2'));
});

test('الحقول الأساسية ناقصة أو خاطئة: يُرفض بأسمائها، ولا حفظ', async () => {
  const h = setup();
  const res = await handleOnboarding(req({ ...GOOD, domain: 'not a domain', email: 'nope', plan: 'monthly' }), h.deps);
  assert.equal(res.status, 400);
  assert.deepEqual(((await res.json()) as { missing: string[] }).missing.sort(), ['domain', 'email', 'plan']);
  assert.equal(h.saved.length, 0);
});

test('السجلّ بلا بريد الزبون ولا هاتفه', async () => {
  const h = setup();
  const logged: string[] = [];
  const info = console.info;
  console.info = (m: unknown) => void logged.push(String(m));
  try {
    await handleOnboarding(req(GOOD), h.deps);
  } finally {
    console.info = info;
  }
  assert.ok(logged.some((l) => l.includes('shop.sa')));
  assert.ok(logged.every((l) => !l.includes('owner@') && !l.includes('5000')));
});

test('بلا قاعدة: 503 لا «تمّ» كاذب', async () => {
  const h = setup({ save: null });
  assert.equal((await handleOnboarding(req(GOOD), h.deps)).status, 503);
});

test('حدٌّ يومي لكلّ زائر', async () => {
  const h = setup();
  for (let i = 0; i < 5; i++) assert.equal((await handleOnboarding(req(GOOD), h.deps)).status, 201);
  assert.equal((await handleOnboarding(req(GOOD), h.deps)).status, 429);
});
