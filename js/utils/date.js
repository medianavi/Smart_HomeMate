// Date Utilities - Smart Homemate

/**
 * Calculate days until expiry
 * @param {Date} expiryDate
 * @returns {number} Days remaining (negative if expired)
 */
export function getDaysUntilExpiry(expiryDate) {
  if (!expiryDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Get expiry status based on days remaining
 * @param {Date} expiryDate
 * @returns {'fresh' | 'expiring' | 'expired'}
 */
export function getExpiryStatus(expiryDate) {
  const days = getDaysUntilExpiry(expiryDate);

  if (days === null) return 'fresh';
  if (days < 0) return 'expired';
  if (days <= 3) return 'expiring';
  return 'fresh';
}

/**
 * Format expiry display text
 * @param {Date} expiryDate
 * @returns {string}
 */
export function formatExpiryText(expiryDate) {
  const days = getDaysUntilExpiry(expiryDate);

  if (days === null) return '유통기한 없음';
  if (days < 0) return `D+${Math.abs(days)} (지남)`;
  if (days === 0) return 'D-Day';
  return `D-${days}`;
}

/**
 * Format date as Korean string
 * @param {Date} date
 * @returns {string}
 */
export function formatDateKorean(date) {
  if (!date) return '';

  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  return `${year}년 ${month}월 ${day}일`;
}

/**
 * Format date as YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
export function formatDateISO(date) {
  if (!date) return '';

  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Get date with days added
 * @param {number} days - Days to add
 * @param {Date} fromDate - Starting date (default: today)
 * @returns {Date}
 */
export function addDays(days, fromDate = new Date()) {
  const result = new Date(fromDate);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Get default expiry date based on ingredient type
 * @param {number} defaultDays - Default days until expiry
 * @returns {string} - ISO date string
 */
export function getDefaultExpiryDate(defaultDays = 7) {
  return formatDateISO(addDays(defaultDays));
}

/**
 * Check if date is today
 * @param {Date} date
 * @returns {boolean}
 */
export function isToday(date) {
  const today = new Date();
  const d = new Date(date);

  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

/**
 * Get relative time string
 * @param {Date} date
 * @returns {string}
 */
export function getRelativeTime(date) {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;

  return formatDateKorean(date);
}

/**
 * Sort ingredients by expiry urgency
 * @param {Array} ingredients
 * @returns {Array}
 */
export function sortByExpiryUrgency(ingredients) {
  return [...ingredients].sort((a, b) => {
    const daysA = getDaysUntilExpiry(a.expiryDate);
    const daysB = getDaysUntilExpiry(b.expiryDate);

    // Items without expiry go to the end
    if (daysA === null && daysB === null) return 0;
    if (daysA === null) return 1;
    if (daysB === null) return -1;

    return daysA - daysB;
  });
}

/**
 * Group ingredients by expiry status
 * @param {Array} ingredients
 * @returns {Object} { expired: [], expiring: [], fresh: [] }
 */
export function groupByExpiryStatus(ingredients) {
  return ingredients.reduce(
    (groups, item) => {
      const status = getExpiryStatus(item.expiryDate);
      groups[status].push(item);
      return groups;
    },
    { expired: [], expiring: [], fresh: [] }
  );
}

/**
 * Format entry date with duration
 * @param {Date} entryDate
 * @returns {string} e.g. "2024.11.24 (D+5)"
 */
export function formatEntryDate(entryDate) {
  if (!entryDate) return '';

  const d = new Date(entryDate);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);

  const diffTime = today - d;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  return `${year}.${month}.${day} (D+${diffDays})`;
}
