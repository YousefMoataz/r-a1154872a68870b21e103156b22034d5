# Calls for `src/itemRoutes.js` (do not change these files)

## `createAuditLog(message, status, user)` (`src/entries.js`, stub)
Returns `{ timestamp: <ISO text>, message, status, user }`. Example: `createAuditLog('x', undefined, 'ann')`.

## `itemLabel(item)` (`src/label.js`)
Returns the text that names an item in a history line; it never throws. `{ code: 'A-1', title: 'Bolt' }` gives
`'A-1'`, `{ title: 'Bolt' }` gives `'Bolt'`, `{}` gives `'(no code or title)'`.

## `isArchiveRecord(vendor)` (`src/archive.js`)
Returns `true` when a stored vendor record is the archive.

| vendor | result |
|---|---|
| `{ name: 'Any', isArchive: true }` | `true` |
| `{ name: ' Archived Items ' }`, `{ name: 'archived itmes' }` | `true` |
| `{ name: 'One' }`, `{ name: 'One', isArchive: false }`, `{}` | `false` |
