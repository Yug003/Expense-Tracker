function escapeCsvField(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCSV(transactions, filename = 'transactions-report.csv') {
  const headers = [
    'Title',
    'Amount',
    'Type',
    'Category',
    'Date',
    'Payment Method',
    'Description',
  ];

  const rows = transactions.map((tx) => [
    escapeCsvField(tx.title),
    escapeCsvField(tx.amount),
    escapeCsvField(tx.type),
    escapeCsvField(tx.category),
    escapeCsvField(tx.date),
    escapeCsvField(tx.paymentMethod),
    escapeCsvField(tx.description || ''),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

export function exportJSONData(payload, filename = 'expense-tracker-backup.json') {
  const jsonContent = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  downloadBlob(blob, filename);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
