import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changeItem } from '../src/itemRoutes.js';

const makeStore = (items, extra = {}) => ({
    vendors: [{ id: 'v1', name: 'One', items, logs: [], ...extra }]
});

test('changeItem refuses a code another item of the same vendor has', () => {
    const store = makeStore([
        { id: 'i1', code: 'A-1', title: 'one' },
        { id: 'i2', code: 'B-2', title: 'two' }
    ]);
    const before = structuredClone(store);
    const res = changeItem(store, 'v1', 'i1', { code: '  b-2  ', title: 'changed' }, 'ann');
    assert.deepEqual(res, { status: 400, body: { error: 'Item   b-2   already exists for this vendor' } });
    assert.deepEqual(store, before);
});

test('changeItem allows the same code at another vendor', () => {
    const store = {
        vendors: [
            { id: 'v1', name: 'One', items: [{ id: 'i1', code: 'A-1' }], logs: [] },
            { id: 'v2', name: 'Two', items: [{ id: 'i2', code: 'B-2' }], logs: [] }
        ]
    };
    const res = changeItem(store, 'v1', 'i1', { code: 'B-2' }, 'ann');
    assert.equal(res.status, 200);
    assert.equal(store.vendors[0].items[0].code, 'B-2');
});

test('changeItem accepts unchanged code despite case, spaces and stored duplicates', () => {
    const store = makeStore([
        { id: 'i1', code: 'A-1', title: 'one' },
        { id: 'i2', code: 'a-1', title: 'two' }
    ]);
    const res = changeItem(store, 'v1', 'i1', { code: '  a-1 ' }, 'ann');
    assert.equal(res.status, 200);
    assert.equal(store.vendors[0].items[0].code, '  a-1 ');
    assert.equal(store.vendors[0].logs.length, 1);
});

test('changeItem accepts a body without code despite stored duplicates', () => {
    const store = makeStore([
        { id: 'i1', code: 'A-1', title: 'one' },
        { id: 'i2', code: 'A-1', title: 'two' }
    ]);
    const res = changeItem(store, 'v1', 'i1', { title: 'changed' }, 'ann');
    assert.equal(res.status, 200);
    assert.equal(store.vendors[0].items[0].title, 'changed');
    assert.equal(store.vendors[0].items[0].code, 'A-1');
});

test('changeItem never clashes on an empty code', () => {
    const store = makeStore([
        { id: 'i1', code: 'A-1' },
        { id: 'i2', code: '' }
    ]);
    const res = changeItem(store, 'v1', 'i1', { code: '   ' }, 'ann');
    assert.equal(res.status, 200);
    assert.equal(store.vendors[0].items[0].code, '   ');
    assert.equal(store.vendors[0].logs.length, 1);
});

test('changeItem treats a duplicate id entry as another item', () => {
    const store = makeStore([
        { id: 'i1', code: 'A-1', title: 'first' },
        { id: 'i1', code: 'B-2', title: 'second' }
    ]);
    const res = changeItem(store, 'v1', 'i1', { code: 'B-2' }, 'ann');
    assert.deepEqual(res, { status: 400, body: { error: 'Item B-2 already exists for this vendor' } });
    assert.equal(store.vendors[0].items[0].code, 'A-1');
    assert.equal(store.vendors[0].logs.length, 0);
});

test('changeItem ignores an id in the body and keeps the stored id', () => {
    for (const id of ['i2', 'new-id', '', null]) {
        const store = makeStore([
            { id: 'i1', code: 'A-1', title: 'one' },
            { id: 'i2', code: 'B-2', title: 'two' }
        ]);
        const res = changeItem(store, 'v1', 'i1', { id, title: 'changed', unitCost: 3 }, 'ann');
        assert.equal(res.status, 200);
        assert.equal(store.vendors[0].items[0].id, 'i1');
        assert.equal(store.vendors[0].items[0].title, 'changed');
        assert.equal(store.vendors[0].items[0].unitCost, 3);
        assert.equal(store.vendors[0].items[1].id, 'i2');
        assert.equal(store.vendors[0].logs.length, 1);
    }
});

test('changeItem refuses the archive before looking up the item', () => {
    for (const vendor of [
        { id: 'v1', name: 'Any', isArchive: true, items: [{ id: 'i1', code: 'A-1' }], logs: [] },
        { id: 'v1', name: ' Archived Items ', items: [{ id: 'i1', code: 'A-1' }], logs: [] },
        { id: 'v1', name: 'archived itmes', items: [], logs: [] }
    ]) {
        const store = { vendors: [vendor] };
        const before = structuredClone(store);
        for (const itemId of ['i1', 'missing']) {
            const res = changeItem(store, 'v1', itemId, { title: 'x' }, 'ann');
            assert.deepEqual(res, { status: 400, body: { error: 'Cannot change items in the archive' } });
        }
        assert.deepEqual(store, before);
    }
});

test('changeItem still reports a missing vendor before the archive check', () => {
    const store = { vendors: [] };
    const res = changeItem(store, 'v1', 'i1', { title: 'x' }, 'ann');
    assert.deepEqual(res, { status: 404, body: { error: 'Vendor not found' } });
});

test('changeItem accepts an undefined body as before', () => {
    const store = makeStore([{ id: 'i1', code: 'A-1', title: 'one' }]);
    const res = changeItem(store, 'v1', 'i1', undefined, 'ann');
    assert.equal(res.status, 200);
    assert.equal(store.vendors[0].items[0].title, 'one');
    assert.equal(store.vendors[0].logs.length, 1);
});
