// The text that names an item in a history line. Do not change.
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const textOf = value => {
    const text = typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
    return text.trim() === '' ? '' : text;
};
export const itemLabel = item => {
    if (!isObject(item)) return '(no code or title)';
    return textOf(item.code) || textOf(item.title) || '(no code or title)';
};
