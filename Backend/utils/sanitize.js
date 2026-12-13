const sanitizeString = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim();
};

const sanitizeArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => sanitizeString(String(item)))
    .filter(Boolean);
};

const getPagination = (query, defaultLimit = 12, maxLimit = 50) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  sanitizeString,
  sanitizeArray,
  getPagination,
  escapeRegex,
};
