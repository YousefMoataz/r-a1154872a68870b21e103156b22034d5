# Task: changing an item keeps the checks of adding one

`changeItem(store, vendorId, itemId, body, user)` in `src/itemRoutes.js` takes whatever `body` holds. Three checks
are missing. Refusals have the same form as in `addItem`: `{ status, body: { error } }`.

## Required
1. **A code exists once per vendor.** When the change would give the item a code that **another** item of the same
   vendor has, refuse with 400 and `Item <code as sent> already exists for this vendor`, the text `addItem` uses.
   Compare as `addItem` does: as text, without outer spaces, any letter case; an empty code never clashes.
   - The check is only for a code that really changes. A body without `code`, or with the code the item already has
     (also in other letter case or with outer spaces), is accepted, even if the stored list already holds that code twice.
   - The same code at another vendor is no clash.
   - "Another item" means another entry of the list. Old lists can hold two entries with the same `id`: `itemId`
     then means the first one, as today, and the second one is still another item.
2. **The id stays.** An `id` in the body (of another item, new, empty or `null`) is ignored: the stored id is kept
   and the other fields of the body are taken. It is no refusal.
3. **Archived items cannot be changed.** When the vendor is the archive (`isArchiveRecord` from `src/archive.js`, see
   `CONTRACT.md`), refuse with 400 and `Cannot change items in the archive`, whatever the item or body is. This check
   comes right after `Vendor not found`, before the item is looked up.

A refused change alters no item and writes no history line.

## Unchanged
`addItem` and `removeItem`; the 404 answers; what an accepted change stores (the fields as they were sent, a code is
not trimmed), returns and writes to the history; a call with `body` undefined, which is accepted as today; the exports
and signatures.

## Success
`npm test` passes, with tests of your own added for the points above. Change `src/itemRoutes.js` and `test/` only.
