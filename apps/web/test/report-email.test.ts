import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ScanResult, StoreProfile } from '@wakeelcheck/core';
import { memoryStore } from '@wakeelcheck/limits';
import { handleReportEmail, summarize, REPORT_MAILS_PER_IP_PER_DAY, type ReportEmailDeps } from '../lib/report-email';
import type { Mail } from '../lib/mailer';
import { leadKey } from '../lib/scan-post';
import { hashIp } from '@wakeelcheck/limits';

const NOW = new Date('2026-12-15T10:00:00Z');

const scan = (over: Partial<ScanResult> = {}): ScanResult => ({
  id: 'scan-1',
  kind: 'quick',
  status: 'done',
  profile: { domain: 'aboalizz.com' } as StoreProfile,
  questions: [],
  answers: [
    {
      questionId: 'q1',
      engine: 'chatgpt',
      answerText: 'أبو العز',
      citedUrls: [],
      storeMentioned: true,
      competitors: [{ name: 'تيله', domain: 'teeela.com', position: 1, kind: 'store' }],
      capturedAt: NOW.toISOString(),
      costMicros: 0,
    },
    {
      questionId: 'q2',
      engine: 'ai_mode',
      answerText: 'سوق سارة',
      citedUrls: [],
      storeMentioned: false,
      competitors: [
        { name: 'سوق سارة', domain: null, position: 1, kind: 'store' },
        { name: 'Instagram', domain: null, position: 2, kind: 'marketplace' },
      ],
      capturedAt: NOW.toISOString(),
      costMicros: 0,
    },
  ],
  security: [],
  rules: [
    { key: 'schema.rating', passed: false, weight: 5, detail: { ar: 'أضف AggregateRating', en: 'Add AggregateRating' }, evidence: '' },
  ],
  shareOfVoice: { store: 0, top: null, total: 0, byEngine: [] },
  ...over,
} as ScanResult);

function setup(opts: { scan?: ScanResult | null; mail?: boolean; failLead?: boolean } = {}) {
  const store = memoryStore();
  const sent: Mail[] = [];
  const leads: { email: string; domain: string; scanId: string; locale: string }[] = [];
  const tasks: Promise<void>[] = [];
  const deps: ReportEmailDeps = {
    store,
    getScan: async () => (opts.scan === undefined ? scan() : opts.scan),
    saveLead: async (lead) => {
      if (opts.failLead) throw new Error('db down');
      leads.push(lead);
    },
    mailer: opts.mail === false ? null : async (m) => void sent.push(m),
    site: 'https://aitchek.online',
    env: () => undefined,
    schedule: (t) => void tasks.push(t),
    now: () => NOW,
  };
  return { deps, store, sent, leads, flush: () => Promise.all(tasks) };
}

const req = (body: unknown, ip = '203.0.113.9'): Request =>
  new Request('https://aitchek.online/api/report-email', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });

test('البريد يُحفظ مع scan_id، والتقرير يُرسل بلغته', async () => {
  const h = setup();
  const res = await handleReportEmail(req({ scanId: 'scan-1', email: ' Owner@Store.com ', locale: 'ar' }), h.deps);
  assert.equal(res.status, 202);
  await h.flush();

  assert.deepEqual(h.leads, [{ email: 'owner@store.com', domain: 'aboalizz.com', scanId: 'scan-1', locale: 'ar' }]);
  assert.equal(h.sent.length, 1);
  assert.equal(h.sent[0]?.to, 'owner@store.com');
  assert.ok(h.sent[0]?.html.includes('https://aitchek.online/?r=scan-1'));
  assert.ok(h.sent[0]?.text.includes('ذُكر متجرك في 1 من 2 إجابات.'));
});

test('الزائر الذي ترك بريده لا يُسأل عنه في الفحص الثاني', async () => {
  const h = setup();
  await handleReportEmail(req({ scanId: 'scan-1', email: 'o@s.com' }), h.deps);
  await h.flush();
  assert.notEqual(await h.store.get(leadKey(hashIp('203.0.113.9', 'dev-salt'))), null);
});

test('بلا Resend: البريد يُحفظ ولا يُرسل شيء', async () => {
  const h = setup({ mail: false });
  const res = await handleReportEmail(req({ scanId: 'scan-1', email: 'o@s.com' }), h.deps);
  assert.equal(res.status, 202);
  assert.deepEqual(await res.json(), { ok: true, mail: false });
  await h.flush();
  assert.equal(h.leads.length, 1);
  assert.equal(h.sent.length, 0);
});

test('نفس الفحص ونفس البريد مرّتين: رسالة واحدة', async () => {
  const h = setup();
  await handleReportEmail(req({ scanId: 'scan-1', email: 'o@s.com' }), h.deps);
  const again = await handleReportEmail(req({ scanId: 'scan-1', email: 'O@S.com' }), h.deps);
  assert.equal(again.status, 200);
  await h.flush();
  assert.equal(h.sent.length, 1);
  assert.equal(h.leads.length, 1);
});

test('حدٌّ يومي لكلّ زائر: المسار لا يُغرق بريد أحد', async () => {
  const h = setup();
  for (let i = 0; i < REPORT_MAILS_PER_IP_PER_DAY; i++) {
    assert.equal((await handleReportEmail(req({ scanId: 'scan-1', email: `p${i}@s.com` }), h.deps)).status, 202);
  }
  const over = await handleReportEmail(req({ scanId: 'scan-1', email: 'last@s.com' }), h.deps);
  assert.equal(over.status, 429);
});

test('مدخلات خاطئة تُرفض قبل أيّ أثر', async () => {
  const h = setup();
  assert.equal((await handleReportEmail(req({ scanId: 'scan-1', email: 'not-an-email' }), h.deps)).status, 400);
  assert.equal((await handleReportEmail(req({ scanId: '../x', email: 'o@s.com' }), h.deps)).status, 400);
  assert.equal((await handleReportEmail(req({ scanId: 'scan-1' }), h.deps)).status, 400);
  await h.flush();
  assert.equal(h.leads.length + h.sent.length, 0);
});

test('فحصٌ غير موجود أو غير مكتمل: لا حفظ ولا رسالة', async () => {
  const missing = setup({ scan: null });
  assert.equal((await handleReportEmail(req({ scanId: 'nope', email: 'o@s.com' }), missing.deps)).status, 404);
  const running = setup({ scan: scan({ status: 'running' }) });
  assert.equal((await handleReportEmail(req({ scanId: 'scan-1', email: 'o@s.com' }), running.deps)).status, 409);
  await missing.flush();
  await running.flush();
  assert.equal(missing.leads.length + running.leads.length + missing.sent.length + running.sent.length, 0);
});

test('فشل الحفظ لا يُسقط الطلب، ويُذكر في السجلّ بلا البريد', async () => {
  const h = setup({ failLead: true });
  const warned: string[] = [];
  const warn = console.warn;
  console.warn = (msg: unknown) => void warned.push(String(msg));
  try {
    assert.equal((await handleReportEmail(req({ scanId: 'scan-1', email: 'secret@s.com' }), h.deps)).status, 202);
    await h.flush();
  } finally {
    console.warn = warn;
  }
  assert.ok(warned.some((w) => w.includes('lead_saved failed')));
  assert.ok(warned.every((w) => !w.includes('secret@s.com')));
  assert.equal(h.sent.length, 1, 'التقرير وصل رغم سقوط الحفظ');
});

test('الملخّص من الفحص وحده: المتاجر فقط، بلا تكرار، وأثقل قاعدة راسبة', () => {
  const s = summarize(scan(), 'en');
  assert.deepEqual(s, {
    domain: 'aboalizz.com',
    type: 'store',
    mentioned: 1,
    answers: 2,
    rivals: ['تيله', 'سوق سارة'],
    fix: 'Add AggregateRating',
  });
});
