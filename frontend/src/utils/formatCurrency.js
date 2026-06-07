/**
 * Format a number to Indonesian Rupiah.
 * @param {number} amount
 * @returns {string} e.g. "Rp 12.000.000"
 */
export function formatCurrency(amount) {
  if (amount == null || isNaN(amount)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format a compact version for large amounts.
 * @param {number} amount
 * @returns {string} e.g. "Rp 8.2M"
 */
export function formatCurrencyCompact(amount) {
  if (amount == null || isNaN(amount)) return 'Rp 0'
  if (Math.abs(amount) >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1)}B`
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1)}M`
  }
  if (Math.abs(amount) >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(1)}K`
  }
  return formatCurrency(amount)
}
