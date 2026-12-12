import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import type { SqlClient } from '../src/client.ts';
import { sqlLeads } from '../src/leads.ts';

/** من ترك بريده ليكمل الفحص — على Postgres حقيقيّ. */

function leads() {
  const db = new PGlite();
  const client: SqlClient = {
    async query<T>(text: string, params: readonly unknown[] = []): Promise<T[]> {
      return (await db.query<T>(text, [...params])).rows;
    },
  };
  return sqlLeads(client);
}

const at = new Date('2026-12-12T10:00:00Z');

test('البريد يُحفظ مطبَّعاً مع النطاق والفحص', async () => {
  const l = leads();
  await l.add({ email: '  Owner@Store.SA ', domain: 'WWW.Store.SA', scanId: 'scan-1', locale: 'ar', createdAt: at });
  const rows = await l.recent(10);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.email, 'owner@store.sa');
  assert.equal(rows[0]?.domain, 'store.sa');
  assert.equal(rows[0]?.scanId, 'scan-1');
});

test('نفس البريد لنطاقين: صفّان — كلّ متجرٍ اهتمام', async () => {
  const l = leads();
  await l.add({ email: 'a@b.sa', domain: 'one.sa', scanId: 's1', locale: 'ar', createdAt: at });
  await l.add({ email: 'a@b.sa', domain: 'two.sa', scanId: 's2', locale: 'en', createdAt: at });
  assert.equal((await l.recent(10)).length, 2);
});
