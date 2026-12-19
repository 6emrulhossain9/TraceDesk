export function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAsJson(filename: string, payload: unknown) {
  triggerDownload(filename, JSON.stringify(payload, null, 2), 'application/json');
}

export function exportAsMarkdown(filename: string, markdown: string) {
  triggerDownload(filename, markdown, 'text/markdown;charset=utf-8');
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function exportAsCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (!rows.length) {
    triggerDownload(filename, '', 'text/csv;charset=utf-8');
    return;
  }
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(',')),
  ];
  triggerDownload(filename, lines.join('\n'), 'text/csv;charset=utf-8');
}
