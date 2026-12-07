// b333ps_locker_test.mjs — b333ps simulator: his Inventory on the account, from the game's side (b333ps/js/locker.js) and
// the parcels a save carries (day.js). Owner, 2026-12-07: "i want all of the items synced with the overall inventory of
// the game and made to be tradeable and bettable". Node only. (The account's side and a whole trade: trade_b333ps_test;
// a real browser on the real server: b333ps_watchpage_test.)
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const LK = await imp('b333ps/js/locker.js'), DY = await imp('b333ps/js/day.js'), IV = await imp('b333ps/js/inventory.js'), SV = await imp('server/b3locker.mjs');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, BAG = 'bag:ogkush:2', NONE = { id: '', hold: [] };

{
	// ids, and what is worth stars
	const ids = Array.from({ length: 200 }, () => LK.newId());
	A(new Set(ids).size === 200 && ids.every((id) => /^[A-Za-z0-9]{14}$/.test(id) && SV.B3_ID.test(id)), 'a parcel\'s id is one the account takes, and no two are alike');
	A(LK.grown(BAG) && LK.grown('jar:gg4:3') && LK.grown('bud:gdp:1') && LK.grown('bag:gdp:2:ak') && !LK.grown('soil') && !LK.grown('seed:ogkush') && !LK.grown('honey') && !LK.grown('nothing'), 'what he grew (buds, bags, jars, mixed or not) is worth stars; what a shop sells is not');
}
{
	// a day slept on: the parcel he was filling is posted, once
	const bag = { inv: [], boot: [], box: [], send: [{ id: BAG, n: 3 }], posted: NONE, took: ['takenParcel1'], postId: 'postedParcel1', spent: 0 };
	const s1 = DY.sleep(DY.freshSave(), { total: 0, xp: 0, orders: 0 }, [], {}, bag);
	A(s1.send.length === 0 && s1.posted.id === 'postedParcel1' && J(s1.posted.hold) === J([{ id: BAG, n: 3 }]) && J(s1.took) === J(['takenParcel1']), 'sleeping posts the parcel under its id, and carries which parcels he took in');
	const s2 = DY.sleep(s1, { total: 0, xp: 0, orders: 0 }, [], {}, { ...bag, send: [{ id: 'soil', n: 1 }], posted: s1.posted, postId: 'postedParcel2' });
	A(s2.posted.id === 'postedParcel1' && J(s2.send) === J([{ id: 'soil', n: 1 }]), 'with one still on its way (the account has not said it has it), the next waits its turn: nothing is sent under a new id');
	const s3 = DY.sleep(s1, { total: 0, xp: 0, orders: 0 }, [], {}, { ...bag, send: [], posted: NONE }), s4 = DY.sleep(s1, { total: 0, xp: 0, orders: 0 }, [], {}, { ...bag, postId: 'bad id!' });
	A(s3.posted.id === '' && s3.send.length === 0 && s4.posted.id === '' && J(s4.send) === J([{ id: BAG, n: 3 }]), 'an empty parcel is not posted; without an id it stays with him');
	const read = DY.readSave({ ...DY.freshSave(), send: [{ id: 'nothing', n: 1 }, { id: 'soil', n: 2 }], posted: { id: 'x', hold: [{ id: BAG, n: 1 }] }, took: ['ok123456', 'ok123456', 'no', 5] }), kit = IV.makeBag(s1);
	A(J(read.send) === J([{ id: 'soil', n: 2 }]) && read.posted.id === '' && read.posted.hold.length === 0 && J(read.took) === J(['ok123456']) && kit.posted.id === 'postedParcel1' && J(kit.out().posted) === J(s1.posted) && J(kit.out().took) === J(['takenParcel1']) && kit.out().posted.hold !== kit.posted.hold, 'the three are read back cleaned (a parcel with a bad id is no parcel), and the bag in play carries them');
}
{
	// what the account says, heard
	const st = { box: [{ id: 'soil', n: 1 }], posted: { id: 'postedParcel1', hold: [{ id: BAG, n: 3 }] }, took: [] };
	const quiet = LK.settle(st, null), early = LK.settle(st, { hold: [], out: {}, sent: [] });
	A(quiet.posted === st.posted && quiet.box === st.box && !quiet.landed && early.posted.id === 'postedParcel1' && !early.landed, 'nothing heard, or the parcel not there yet: it stays posted');
	const landed = LK.settle(st, { hold: [{ id: BAG, n: 3 }], out: {}, sent: ['postedParcel1'] });
	A(landed.landed && landed.posted.id === '' && landed.posted.hold.length === 0 && landed.arrived === 0, 'the account has it: the parcel is forgotten');
	const view = { hold: [], sent: [], out: { takeA0000001: [{ id: BAG, n: 4 }, { id: 'honey', n: 2 }], takeB0000001: [{ id: 'soil', n: 3 }] } };
	const got = LK.settle(st, view), again = LK.settle({ ...st, box: got.box, took: got.took }, view);
	A(got.arrived === 9 && IV.count(got.box, BAG) === 4 && IV.count(got.box, 'honey') === 2 && IV.count(got.box, 'soil') === 4 && J(got.took) === J(['takeA0000001', 'takeB0000001']) && st.box.length === 1 && st.took.length === 0, 'two parcels set aside for him: both are put in his box and remembered (what he had is not changed)');
	A(again.arrived === 0 && J(again.box) === J(got.box) && J(again.took) === J(got.took), 'heard again before he has slept on it: nothing is put in the box twice');
	const gone = LK.settle({ ...st, box: got.box, took: got.took }, { hold: [], sent: [], out: { takeB0000001: [{ id: 'soil', n: 3 }] } });
	A(J(gone.took) === J(['takeB0000001']) && J(gone.box) === J(got.box), 'once the account has let one go (the save that took it was kept), it is no longer remembered');
	// no room
	let full = []; for (let i = 0; i < IV.INV.BOX; i++) full = IV.add(full, IV.INV.BOX, 'can', 1).hold;
	const tight = LK.settle({ box: full, posted: NONE, took: [] }, view);
	A(LK.fitsBox(full, [{ id: 'soil', n: 1 }]) === null && LK.fitsBox([], [{ id: 'soil', n: 7 }]).length === 2 && tight.arrived === 0 && tight.waiting === 2 && tight.took.length === 0 && tight.box === full, 'a full box: the parcels wait on the account, whole, until there is room (none is split or lost)');
}
{
	// the account's side of the same (server/b3locker.mjs): a parcel in once, a request answered the same twice
	const L = SV.cleanLocker(null);
	A(SV.post(L, { id: 'postedParcel1', hold: [{ id: BAG, n: 3 }, { id: 'nothing', n: 5 }] }) === true && SV.post(L, { id: 'postedParcel1', hold: [{ id: BAG, n: 3 }] }) === false && SV.post(L, { id: '', hold: [{ id: BAG, n: 3 }] }) === false && L.hold[BAG] === 3 && Object.keys(L.hold).length === 1, 'a parcel goes into the account once, by its id; without an id, not at all');
	const t1 = SV.take(L, 'takeA0000001', [{ id: BAG, n: 2 }]), t2 = SV.take(L, 'takeA0000001', [{ id: BAG, n: 3 }]), t3 = SV.take(L, 'takeC0000001', [{ id: BAG, n: 2 }]), t4 = SV.take(L, 'bad', [{ id: BAG, n: 1 }]);
	A(t1.ok && t2.ok && J(t2.items) === J([{ id: BAG, n: 2 }]) && L.hold[BAG] === 1 && !t3.ok && !t4.ok && J(SV.lockerView(L).out) === J({ takeA0000001: [{ id: BAG, n: 2 }] }), 'asked for twice under one id: set aside once; more than is left, or a bad id: refused');
	SV.took(L, ['takeA0000001', 'never']);
	A(!Object.keys(L.out).length && L.hold[BAG] === 1 && !SV.lockerEmpty(L) && SV.lockerEmpty(SV.cleanLocker({ hold: { nothing: 4 }, esc: 5, out: [], sent: ['x'] })), 'told it was taken in, the account lets it go; a locker read back keeps only things there are');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
