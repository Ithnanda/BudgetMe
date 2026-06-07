export const INCOME_CATEGORIES = ['Gaji', 'Deviden', 'Bonus', 'Capital Gain']

export const EXPENSE_CATEGORIES = [
  'Makanan dan Minuman',
  'Hiburan',
  'Kesehatan',
  'Transportasi',
  'Tagihan dan Cicilan',
  'Hobi',
  'Investasi',
  'Lain-lain',
]

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]

export const CATEGORY_COLORS = {
  // Income
  'Gaji': '#2196F3',
  'Deviden': '#00BCD4',
  'Bonus': '#4CAF50',
  'Capital Gain': '#8BC34A',
  // Expense
  'Makanan dan Minuman': '#F44336',
  'Hiburan': '#E91E63',
  'Kesehatan': '#9C27B0',
  'Transportasi': '#FF9800',
  'Tagihan dan Cicilan': '#FF5722',
  'Hobi': '#795548',
  'Investasi': '#607D8B',
  'Lain-lain': '#9E9E9E',
}

export const MONTHS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
]
