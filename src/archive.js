// Tells whether a stored vendor record is the archive (both spellings of its name count). Do not change.
export const isArchiveRecord = stored => stored.isArchive === true ||
    (typeof stored.name === 'string' && ['archived items', 'archived itmes'].includes(stored.name.trim().toLowerCase()));
