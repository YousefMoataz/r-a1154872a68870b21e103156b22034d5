import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addItem, changeItem, removeItem } from '../src/itemRoutes.js';

test('add, change and remove an item', () => {
    const store = { vendors: [{ id: 'v1', name: 'One' }] };
    assert.equal(addItem(store, 'v1', { id: 'i1', code: 'A-1', title: 'x' }, 'ann').status, 201);
    assert.equal(changeItem(store, 'v1', 'i1', { unitCost: 5 }, 'ann').status, 200);
    assert.equal(store.vendors[0].items[0].unitCost, 5);
    assert.equal(removeItem(store, 'v1', 'i1', 'ann').status, 200);
    assert.deepEqual(store.vendors[0].logs.map(e => e.message),
        ['Item added to list: A-1', 'Item updated in list: A-1', 'Item removed from list: A-1']);
});
