// Checks firestore.rules against the Firestore emulator. Run with `npm test`.
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-civicpulse',
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8') },
  });
});
after(() => env?.cleanup());

const DISPATCH = { wardId: 'w1', volunteerId: 'vol_000', status: 'pending', createdBy: 'coord', auditLog: [] };

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/coord'), { email: 'coord@test.dev', role: 'coordinator' });
    await setDoc(doc(db, 'users/viewer'), { email: 'viewer@test.dev', role: 'readonly', displayName: 'V' });
    await setDoc(doc(db, 'volunteers/vol_000'), { displayHandle: 'A', authUid: 'phone' });
    await setDoc(doc(db, 'volunteers/vol_001'), { displayHandle: 'B' });
    await setDoc(doc(db, 'dispatches/d1'), DISPATCH);
    await setDoc(doc(db, 'dispatches/unlinked'), { ...DISPATCH, volunteerId: 'vol_001' });
  });
});

const guest = () => env.unauthenticatedContext().firestore();
const user = (uid) => env.authenticatedContext(uid, { email: `${uid}@test.dev` }).firestore();
const phone = (uid = 'phone') =>
  env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();

const profile = (role, uid = 'new') =>
  ({ email: `${uid}@test.dev`, role, displayName: uid, createdAt: serverTimestamp() });
const newDispatch = (createdBy) =>
  ({ ...DISPATCH, createdBy, dispatchedAt: serverTimestamp() });
const setStatus = (db, status, extra = {}, id = 'd1') =>
  updateDoc(doc(db, `dispatches/${id}`), { status, updatedAt: serverTimestamp(), ...extra });

test('people can only sign up as viewers', async () => {
  await assertFails(setDoc(doc(user('new'), 'users/new'), profile('coordinator')));
  await assertSucceeds(setDoc(doc(user('new'), 'users/new'), profile('readonly')));
  await assertFails(setDoc(doc(user('new'), 'users/other'), profile('readonly')));
  await assertFails(setDoc(doc(phone(), 'users/phone'), profile('readonly', 'phone')));
});

test('nobody can change their own role', async () => {
  const mine = doc(user('viewer'), 'users/viewer');
  await assertFails(updateDoc(mine, { role: 'coordinator' }));
  await assertFails(setDoc(mine, profile('coordinator', 'viewer')));
  await assertFails(deleteDoc(mine));
  await assertSucceeds(updateDoc(mine, { displayName: 'New name' }));
});

test('user profiles are private', async () => {
  await assertSucceeds(getDoc(doc(user('viewer'), 'users/viewer')));
  await assertFails(getDoc(doc(user('viewer'), 'users/coord')));
  await assertFails(getDoc(doc(guest(), 'users/coord')));
});

test('only coordinators create dispatches, under their own name', async () => {
  await assertFails(addDoc(collection(guest(), 'dispatches'), newDispatch('coord')));
  await assertFails(addDoc(collection(user('viewer'), 'dispatches'), newDispatch('viewer')));
  await assertFails(addDoc(collection(user('coord'), 'dispatches'), newDispatch('someone-else')));
  await assertSucceeds(addDoc(collection(user('coord'), 'dispatches'), newDispatch('coord')));
});

test('guests, viewers and other phones cannot update a dispatch', async () => {
  for (const db of [guest(), user('viewer'), phone('other-phone')]) {
    await assertFails(setStatus(db, 'confirmed'));
  }
  await assertFails(setStatus(phone(), 'confirmed', {}, 'unlinked'));
  await assertFails(deleteDoc(doc(user('coord'), 'dispatches/d1')));
});

test('a linked phone can answer its own dispatch, in order', async () => {
  await assertFails(setStatus(phone(), 'completed'));
  await assertFails(setStatus(phone(), 'confirmed', { volunteerId: 'vol_001' }));
  await assertSucceeds(setStatus(phone(), 'confirmed'));
  await assertSucceeds(setStatus(phone(), 'completed'));
  await assertFails(setStatus(phone(), 'pending'));
});

test('coordinators can change the status but not who was sent', async () => {
  await assertSucceeds(setStatus(user('coord'), 'cancelled', { auditLog: [{ action: 'cancelled' }] }));
  await assertFails(setStatus(user('coord'), 'confirmed', { volunteerId: 'vol_001' }));
  await assertFails(setStatus(user('coord'), 'nonsense'));
});

test('only coordinators manage volunteers', async () => {
  await assertFails(setDoc(doc(phone(), 'volunteers/phone'), { displayHandle: 'X' }));
  await assertFails(updateDoc(doc(phone(), 'volunteers/vol_001'), { authUid: 'phone' }));
  await assertSucceeds(updateDoc(doc(user('coord'), 'volunteers/vol_001'), { authUid: 'other-phone' }));
});

test('the public demo can still read wards, volunteers and dispatches', async () => {
  for (const path of ['cities/delhi/wards/w1', 'volunteers/vol_000', 'dispatches/d1', 'config/thresholds']) {
    await assertSucceeds(getDoc(doc(guest(), path)));
  }
  await assertFails(setDoc(doc(guest(), 'cities/delhi/wards/w1'), { currentCSS: 99 }));
});
