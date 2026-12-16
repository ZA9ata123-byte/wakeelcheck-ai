import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import type { SqlClient } from '../src/client.ts';
import { sqlSallaStores, type SallaTokens } from '../src/salla.ts';

/** متاجر سلة: التفويض والإزالة وحجز التجديد — على Postgres حقيقيّ. */

function book() {
  const db = new PGlite();
  const client: SqlClient = {
    async query<T>(text: string, params: readonly unknown[] = []): Promise<T[]> {
      return (await db.query<T>(text, [...params])).rows;
    },
  };
  return sqlSallaStores(client);
}

const t = (iso: string): Date => new Date(iso);
const tokens = (n: number): SallaTokens => ({
  accessToken: `enc-access-${n}`,
  refreshToken: `enc-refresh-${n}`,
  expiresAt: t('2026-12-30T00:00:00Z'),
  scope: 'settings.read offline_access',
});

test('التفويض يُحفظ ثم يُقرأ كما هو', async () => {
  const b = book();
  assert.equal(await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z')), true);
  const s = await b.get('m1');
  assert.equal(s?.accessToken, 'enc-access-1');
  assert.equal(s?.refreshToken, 'enc-refresh-1');
  assert.equal(s?.scope, 'settings.read offline_access');
  assert.equal(s?.uninstalledAt, null);
  assert.equal(s?.installedAt.toISOString(), '2026-12-16T10:00:00.000Z');
});

test('تفويضٌ أقدم وصل متأخراً لا يطغى على الأحدث', async () => {
  const b = book();
  await b.authorize('m1', tokens(2), t('2026-12-16T11:00:00Z'));
  assert.equal(await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z')), false);
  assert.equal((await b.get('m1'))?.accessToken, 'enc-access-2');
});

test('معلومات المتجر تُحفظ والنطاق مطبَّع', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  await b.setStoreInfo(
    'm1',
    { storeId: '1601633483', url: 'https://WWW.Store.SA/', domain: 'WWW.Store.SA', name: 'متجر' },
    t('2026-12-16T10:00:01Z')
  );
  const s = await b.get('m1');
  assert.equal(s?.domain, 'store.sa');
  assert.equal(s?.url, 'https://WWW.Store.SA/');
  assert.equal(s?.storeId, '1601633483');
  assert.equal(s?.name, 'متجر');
});

test('الإزالة تمحو المفتاحين وتُبقي السطر', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  assert.equal(await b.uninstall('m1', t('2026-12-17T10:00:00Z')), true);
  const s = await b.get('m1');
  assert.equal(s?.accessToken, null);
  assert.equal(s?.refreshToken, null);
  assert.equal(s?.uninstalledAt?.toISOString(), '2026-12-17T10:00:00.000Z');
});

test('إزالةٌ أقدم من التفويض لا تمحوه', async () => {
  const b = book();
  await b.authorize('m1', tokens(2), t('2026-12-17T10:00:00Z'));
  assert.equal(await b.uninstall('m1', t('2026-12-16T10:00:00Z')), false);
  assert.equal((await b.get('m1'))?.accessToken, 'enc-access-2');
});

test('إعادة التثبيت بعد الإزالة تفتح المتجر من جديد', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  await b.uninstall('m1', t('2026-12-17T10:00:00Z'));
  assert.equal(await b.authorize('m1', tokens(3), t('2026-12-18T10:00:00Z')), true);
  const s = await b.get('m1');
  assert.equal(s?.uninstalledAt, null);
  assert.equal(s?.accessToken, 'enc-access-3');
  assert.equal(s?.installedAt.toISOString(), '2026-12-18T10:00:00.000Z');
});

test('تفويضٌ أقدم من الإزالة لا يعيد فتح المتجر', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  await b.uninstall('m1', t('2026-12-17T10:00:00Z'));
  assert.equal(await b.authorize('m1', tokens(2), t('2026-12-16T12:00:00Z')), false);
  assert.equal((await b.get('m1'))?.accessToken, null);
});

test('حجز التجديد لنسخةٍ واحدة حتى ينتهي أجله', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  const now = t('2026-12-20T10:00:00Z');
  const until = t('2026-12-20T10:01:00Z');
  assert.equal(await b.claimRefresh('m1', now, until), true);
  assert.equal(await b.claimRefresh('m1', now, until), false);
  // بعد الأجل يُحجز من جديد — نسخةٌ ماتت أثناء التجديد لا تحبسه إلى الأبد.
  assert.equal(await b.claimRefresh('m1', t('2026-12-20T10:02:00Z'), t('2026-12-20T10:03:00Z')), true);
});

test('الحفظ بعد التجديد يفكّ الحجز', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  const now = t('2026-12-20T10:00:00Z');
  await b.claimRefresh('m1', now, t('2026-12-20T10:01:00Z'));
  await b.saveRefreshed('m1', tokens(4), now);
  assert.equal((await b.get('m1'))?.refreshToken, 'enc-refresh-4');
  assert.equal(await b.claimRefresh('m1', now, t('2026-12-20T10:01:00Z')), true);
});

test('متجرٌ أُزيل لا يُجدَّد', async () => {
  const b = book();
  await b.authorize('m1', tokens(1), t('2026-12-16T10:00:00Z'));
  await b.uninstall('m1', t('2026-12-17T10:00:00Z'));
  assert.equal(await b.claimRefresh('m1', t('2026-12-18T00:00:00Z'), t('2026-12-18T00:01:00Z')), false);
});
