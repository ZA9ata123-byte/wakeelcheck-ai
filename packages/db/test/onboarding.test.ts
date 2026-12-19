import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import type { SqlClient } from '../src/client.ts';
import { sqlOnboarding } from '../src/onboarding.ts';

function book() {
  const db = new PGlite();
  const client: SqlClient = {
    async query<T>(text: string, params: readonly unknown[] = []): Promise<T[]> {
      return (await db.query<T>(text, [...params])).rows;
    },
  };
  return { book: sqlOnboarding(client), db };
}

test('استمارة البدء تُحفظ مطبَّعة، وبلا عمود لكلمة سرّ', async () => {
  const { book: b, db } = book();
  await b.add({
    plan: 'fix',
    orderId: 'ord_1',
    domain: 'WWW.Shop.SA',
    platform: 'salla',
    name: 'أبو العز',
    email: ' Owner@Shop.SA ',
    phone: '+96550000000',
    staffAccess: true,
    offering: 'ألعاب وقرطاسية',
    competitors: 'سوق سارة',
    goals: 'نطلع في سؤال الأسعار',
    notes: null,
    locale: 'ar',
    createdAt: new Date('2026-12-18T10:00:00Z'),
  });
  const [row] = await b.recent(5);
  assert.equal(row?.domain, 'shop.sa');
  assert.equal(row?.email, 'owner@shop.sa');
  assert.equal(row?.staffAccess, true);

  const cols = (await db.query<{ column_name: string }>(`SELECT column_name FROM information_schema.columns WHERE table_name = 'onboarding'`)).rows.map((r) => r.column_name);
  assert.ok(!cols.some((c) => /pass|secret|token|login/i.test(c)), `القاعدة 01: ${cols.join(',')}`);
});
