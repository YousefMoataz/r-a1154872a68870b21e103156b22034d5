import { createAuditLog } from './entries.js';
import { itemLabel } from './label.js';
import { isArchiveRecord } from './archive.js';

const isArchive = vendor => Boolean(vendor.isArchive) || vendor.name.trim().toLowerCase() === 'archived items';
const findVendor = (store, id) => (store.vendors || []).find(v => v.id === id);

// Each function changes `store` in place and returns { status, body }.

export function addItem(store, vendorId, body, user) {
    const vendor = findVendor(store, vendorId);
    if (!vendor) return { status: 404, body: { error: 'Vendor not found' } };
    if (isArchive(vendor)) return { status: 400, body: { error: 'Cannot add items to the archive' } };

    vendor.items = vendor.items || [];
    const newCode = String(body.code || '').trim().toLowerCase();
    if (newCode && vendor.items.some(i => String(i.code || '').trim().toLowerCase() === newCode)) {
        return { status: 400, body: { error: `Item ${body.code} already exists for this vendor` } };
    }
    const item = {
        id: body.id || `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        code: String(body.code || '').trim(),
        title: String(body.title || '').trim(),
        unitCost: Number(body.unitCost) || 0,
        dateAdded: new Date().toISOString()
    };
    vendor.items.push(item);
    vendor.logs = vendor.logs || [];
    vendor.logs.push(createAuditLog(`Item added to list: ${itemLabel(item)}`, undefined, user));
    return { status: 201, body: vendor };
}

export function changeItem(store, vendorId, itemId, body, user) {
    const vendor = findVendor(store, vendorId);
    if (!vendor) return { status: 404, body: { error: 'Vendor not found' } };
    if (isArchiveRecord(vendor)) return { status: 400, body: { error: 'Cannot change items in the archive' } };

    vendor.items = vendor.items || [];
    const at = vendor.items.findIndex(i => i.id === itemId);
    if (at === -1) return { status: 404, body: { error: 'Item not found in the list' } };

    const current = vendor.items[at];
    if (body && body.code !== undefined) {
        const newCode = String(body.code || '').trim().toLowerCase();
        const oldCode = String(current.code || '').trim().toLowerCase();
        if (newCode && newCode !== oldCode &&
            vendor.items.some((i, index) => index !== at && String(i.code || '').trim().toLowerCase() === newCode)) {
            return { status: 400, body: { error: `Item ${body.code} already exists for this vendor` } };
        }
    }

    vendor.items[at] = { ...current, ...body, id: current.id };
    vendor.logs = vendor.logs || [];
    vendor.logs.push(createAuditLog(`Item updated in list: ${itemLabel(vendor.items[at])}`, undefined, user));
    return { status: 200, body: vendor };
}

export function removeItem(store, vendorId, itemId, user) {
    const vendor = findVendor(store, vendorId);
    if (!vendor) return { status: 404, body: { error: 'Vendor not found' } };

    vendor.items = vendor.items || [];
    const at = vendor.items.findIndex(i => i.id === itemId);
    if (at === -1) return { status: 404, body: { error: 'Item not found in the list' } };

    const [removed] = vendor.items.splice(at, 1);
    vendor.logs = vendor.logs || [];
    vendor.logs.push(createAuditLog(`Item removed from list: ${itemLabel(removed)}`, undefined, user));

    let archive = store.vendors.find(isArchive);
    if (!archive) {
        archive = { id: 'vendor_archive', name: 'Archived Items', isArchive: true, items: [], logs: [] };
        store.vendors.push(archive);
    }
    archive.items = archive.items || [];
    archive.items.push({
        ...removed,
        removedFromId: vendor.id,
        removedFromName: vendor.name,
        removedAt: new Date().toISOString()
    });
    return { status: 200, body: { message: 'Item moved to the archive', vendor } };
}
