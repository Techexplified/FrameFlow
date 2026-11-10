import { HistoryChange, HistoryOperation } from '../../../src/shared/types';

export type ExportFormat = 'csv' | 'md' | 'json';

function getSourceLabel(change: HistoryChange): string {
  if (change.isEdited || change.source === 'manual') return 'Manual';
  if (change.source === 'ai') return 'AI';
  if (change.source === 'dictionary' || change.source === 'token') return 'Dictionary';
  return 'Renamed';
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeMdCell(value: unknown): string {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/`/g, "'")
    .replace(/[\r\n]+/g, ' ');
}

function buildCsv(operations: HistoryOperation[], isGlobal: boolean): string {
  if (!isGlobal && operations.length === 1) {
    const op = operations[0];
    const header = ['Node ID', 'Old Name', 'New Name', 'Source', 'Scope', 'Timestamp', 'Status'];
    const status = op.isUndone ? 'Undone' : 'Active';
    const rows = op.changes.map((c) => [
      escapeCsvCell(c.nodeId),
      escapeCsvCell(c.oldName),
      escapeCsvCell(c.newName),
      escapeCsvCell(getSourceLabel(c)),
      escapeCsvCell(op.scopeLabel),
      escapeCsvCell(op.timestamp),
      escapeCsvCell(status),
    ]);
    return '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  }

  const header = [
    'Operation ID',
    'Timestamp',
    'Scope',
    'Status',
    'Node ID',
    'Old Name',
    'New Name',
    'Source',
  ];
  const rows: string[] = [];

  for (const op of operations) {
    const status = op.isUndone ? 'Undone' : 'Active';
    if (op.changes.length === 0) {
      rows.push(
        [
          escapeCsvCell(op.id),
          escapeCsvCell(op.timestamp),
          escapeCsvCell(op.scopeLabel),
          escapeCsvCell(status),
          '',
          '',
          '',
          '',
        ].join(',')
      );
      continue;
    }

    for (const c of op.changes) {
      rows.push(
        [
          escapeCsvCell(op.id),
          escapeCsvCell(op.timestamp),
          escapeCsvCell(op.scopeLabel),
          escapeCsvCell(status),
          escapeCsvCell(c.nodeId),
          escapeCsvCell(c.oldName),
          escapeCsvCell(c.newName),
          escapeCsvCell(getSourceLabel(c)),
        ].join(',')
      );
    }
  }

  return '\uFEFF' + [header.join(','), ...rows].join('\r\n');
}

function buildMarkdown(operations: HistoryOperation[], isGlobal: boolean): string {
  const lines: string[] = [];
  lines.push(isGlobal ? '# FrameFlow History Report' : '# FrameFlow Timeline Report');
  lines.push('');

  for (let i = 0; i < operations.length; i++) {
    const op = operations[i];
    const status = op.isUndone ? 'Undone' : 'Active';

    if (isGlobal) {
      lines.push(`## ${i + 1}. ${op.scopeLabel} (${op.timestamp})`);
    } else {
      lines.push(`**Scope:** ${op.scopeLabel} · **Timestamp:** ${op.timestamp} · **Status:** ${status}`);
    }

    if (isGlobal) {
      lines.push(
        `- **Status:** ${status} | **Renamed:** ${op.renamedCount} | **Scanned:** ${op.totalScanned} | **Manual:** ${op.reviewedCount} | **AI:** ${op.aiCount}`
      );
    } else {
      lines.push(
        `- **Scanned:** ${op.totalScanned} | **Renamed:** ${op.renamedCount} | **Manual:** ${op.reviewedCount} | **AI:** ${op.aiCount}`
      );
    }
    lines.push('');

    if (op.changes.length > 0) {
      lines.push('| Old Name | New Name | Source | Node ID |');
      lines.push('| :--- | :--- | :--- | :--- |');
      for (const c of op.changes) {
        lines.push(
          `| \`${escapeMdCell(c.oldName)}\` | \`${escapeMdCell(c.newName)}\` | ${getSourceLabel(c)} | \`${escapeMdCell(c.nodeId)}\` |`
        );
      }
    } else {
      lines.push('_No layer changes recorded in this operation._');
    }

    lines.push('');
  }

  return lines.join('\n');
}

function buildJson(operations: HistoryOperation[], isGlobal: boolean): string {
  const mapOp = (op: HistoryOperation) => ({
    id: op.id,
    timestamp: op.timestamp,
    scope: op.scopeLabel,
    totalScanned: op.totalScanned,
    renamedCount: op.renamedCount,
    reviewedCount: op.reviewedCount,
    aiCount: op.aiCount,
    isUndone: Boolean(op.isUndone),
    changes: op.changes.map((c) => ({
      nodeId: c.nodeId,
      oldName: c.oldName,
      newName: c.newName,
      source: getSourceLabel(c),
    })),
  });

  if (!isGlobal && operations.length === 1) {
    return JSON.stringify(mapOp(operations[0]), null, 2);
  }
  return JSON.stringify(operations.map(mapOp), null, 2);
}

function copyTextFallback(text: string): boolean {
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function exportHistoryReport(
  operations: HistoryOperation[],
  format: ExportFormat,
  isGlobal: boolean
): { filename: string } {
  const baseName = isGlobal
    ? 'frameflow-history-all'
    : `frameflow-${operations[0]?.id || 'timeline'}`;
  const filename = `${baseName}.${format}`;

  let content = '';
  let mimeType = 'text/plain;charset=utf-8;';

  if (format === 'csv') {
    content = buildCsv(operations, isGlobal);
    mimeType = 'text/csv;charset=utf-8;';
  } else if (format === 'md') {
    content = buildMarkdown(operations, isGlobal);
    mimeType = 'text/markdown;charset=utf-8;';
  } else {
    content = buildJson(operations, isGlobal);
    mimeType = 'application/json;charset=utf-8;';
  }

  // 1. Trigger file download
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Ignore if download API restricted
  }

  // 2. Always copy to clipboard (without UTF-8 BOM) for convenient pasting
  const clipboardText = format === 'csv' ? content.replace(/^\uFEFF/, '') : content;
  copyTextFallback(clipboardText);

  return { filename };
}
