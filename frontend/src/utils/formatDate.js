/**
 * Format a date string to Indonesian locale.
 * @param {string} dateString - ISO date string
 * @returns {string} e.g. "25 Okt 2024"
 */
export function formatDate(dateString) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Format a date string to full format.
 * @param {string} dateString
 * @returns {string} e.g. "25 Oktober 2024"
 */
export function formatDateFull(dateString) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Format a date to YYYY-MM-DD for API/input fields.
 * @param {Date} date
 * @returns {string}
 */
export function toISODateString(date) {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
