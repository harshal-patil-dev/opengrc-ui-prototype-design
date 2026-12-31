export const MAX_DEMO_CSV_BYTES = 5 * 1024 * 1024; // 5 MB client-side prototype cap

export type DataCheckId =
  | 'missing_values'
  | 'duplicate_ids'
  | 'invalid_amounts'
  | 'invalid_dates'
  | 'high_value_items'
  | 'blank_owner';

export type DataCheckStatus = 'pass' | 'warning' | 'error' | 'skipped';

export type FlaggedSeverity = 'error' | 'warning';

export interface ParsedCsvData {
  headers: string[];
  rows: string[][];
  error?: string;
}

export interface DataCheckColumnMapping {
  recordId: string;
  description: string;
  amount: string;
  date: string;
  owner: string;
  category: string;
}

export interface DataCheckFlaggedRow {
  flagKey: string;
  checkId: DataCheckId;
  checkLabel: string;
  rowNumber: number; // 1-based data row index (matches CSV row offset + 1 header)
  recordId: string;
  column: string;
  value: string;
  severity: FlaggedSeverity;
  reason: string;
  rawRow: Record<string, string>;
}

export interface DataCheckRuleSummary {
  id: DataCheckId;
  label: string;
  description: string;
  status: DataCheckStatus;
  checkedCount: number;
  flaggedCount: number;
  columnNote: string;
  isPlaceholderSpec: true;
}

export interface DataCheckRunResult {
  totalRows: number;
  rules: DataCheckRuleSummary[];
  flaggedRows: DataCheckFlaggedRow[];
  passedRulesCount: number;
  warningRulesCount: number;
  errorRulesCount: number;
  skippedRulesCount: number;
  ranAtIso: string;
}

export const SAMPLE_DEMO_CSV_FILENAME = 'demo-q4-journal-extract.csv';

/**
 * Clearly synthetic sample dataset for one-click prototype preview.
 * Intentionally contains blank values, a duplicate ID, an invalid amount,
 * a malformed date, a high-value entry, and an unassigned owner so all
 * 6 placeholder prototype checks can be exercised immediately.
 */
export const SAMPLE_DEMO_CSV_TEXT = [
  'record_id,description,amount,entry_date,owner,category',
  'JRN-1001,Q4 cloud hosting accrual,4250.00,2026-12-01,Nadia Okafor,Infrastructure',
  'JRN-1002,Annual SOC 2 audit retainer,18500.00,2026-12-03,Elena Vance,Compliance',
  'JRN-1003,Emergency firewall license true-up,2150.50,2026-12-05,Thomas Alvarez,Security',
  'JRN-1002,Duplicate retainer accrual entry,18500.00,2026-12-03,Elena Vance,Compliance',
  'JRN-1004,Vendor penetration test milestone,,2026-12-08,David Park,Security',
  'JRN-1005,Legacy contractor reversal,-420.00,2026-12-10,Marcus Chen,Operations',
  'JRN-1006,Endpoint agent renewal,6800.00,12/32/2026,Sofia Morales,IT Assets',
  'JRN-1007,Unassigned privacy counsel review,3900.00,2026-12-14,,Legal',
  'JRN-1008,Production DR failover test support,12400.00,2026-12-18,Marcus Chen,Resilience',
  'JRN-1009,Monthly SIEM ingestion fee,2790.00,2026-12-20,Nadia Okafor,Security',
  'JRN-1010,Year-end hardware lease adjustment,950.00,2026-12-22,Priya Nair,IT Assets',
  'JRN-1011,Identity governance connector renewal,7300.00,2026-12-23,Nadia Okafor,Identity',
].join('\n');

export const TEMPLATE_DEMO_CSV_TEXT = [
  'record_id,description,amount,entry_date,owner,category',
  'REC-001,Example transaction line,1500.00,2026-12-15,Elena Vance,Compliance',
].join('\n');

/**
 * RFC-4180-compatible client-side CSV parser supporting quoted fields,
 * escaped double quotes (`""`), commas inside quotes, and CRLF/LF newlines.
 */
export function parseCsvText(rawText: string): ParsedCsvData {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  if (!cleaned.trim()) {
    return {
      headers: [],
      rows: [],
      error: 'The selected CSV file is empty.',
    };
  }

  const parsedRows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      parsedRows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      parsedRows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (inQuotes) {
    return {
      headers: [],
      rows: [],
      error: 'Malformed CSV: unclosed double quote detected.',
    };
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    parsedRows.push(row);
  }

  const nonEmptyRows = parsedRows.filter((r) => r.some((v) => v.length > 0));
  if (nonEmptyRows.length === 0) {
    return {
      headers: [],
      rows: [],
      error: 'The selected CSV file contains no readable rows.',
    };
  }

  const headers = nonEmptyRows[0].map((h, idx) => h || `column_${idx + 1}`);
  if (headers.length < 2) {
    return {
      headers,
      rows: [],
      error:
        'Expected at least 2 comma-separated columns. Confirm the file uses comma delimiters.',
    };
  }

  const dataRows = nonEmptyRows.slice(1).map((r) => {
    const normalized = new Array<string>(headers.length);
    for (let i = 0; i < headers.length; i++) {
      normalized[i] = r[i] ?? '';
    }
    return normalized;
  });

  if (dataRows.length === 0) {
    return {
      headers,
      rows: [],
      error: 'The CSV file has column headers but no data rows to check.',
    };
  }

  return { headers, rows: dataRows };
}

export function inferColumnMapping(headers: string[]): DataCheckColumnMapping {
  const find = (patterns: RegExp[]): string => {
    for (const pat of patterns) {
      const match = headers.find((h) => pat.test(h.toLowerCase()));
      if (match) return match;
    }
    return '';
  };

  return {
    recordId: find([/record.?id/, /^id$/, /entry.?id/, /ref/, /code/]),
    description: find([/desc/, /title/, /memo/, /narrative/, /name/]),
    amount: find([/amount/, /total/, /value/, /price/, /cost/, /debit/, /credit/]),
    date: find([/date/, /timestamp/, /posted/, /created/]),
    owner: find([/owner/, /user/, /preparer/, /author/, /assignee/, /by$/]),
    category: find([/cat/, /type/, /dept/, /group/, /domain/]),
  };
}

function isValidIsoOrStandardDate(value: string): boolean {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const m = Number(slashMatch[1]);
    const d = Number(slashMatch[2]);
    const y = Number(slashMatch[3]);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }
  return false;
}

function parseAmountValue(raw: string): number | null {
  const cleaned = raw.replace(/[$,\s]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Executes 6 illustrative client-side prototype CSV checks.
 * NOTE: The approved review document specifies "6 automated CSV Data Checks"
 * executed server-side in Django without enumerating their exact production
 * rules or thresholds. These checks exist strictly to demonstrate the G-02 UI
 * workflow and do not represent finalized production audit assurance logic.
 */
export function runPrototypeDataChecks(
  data: ParsedCsvData,
  mapping: DataCheckColumnMapping,
  highValueThreshold: number,
): DataCheckRunResult {
  const headerIdx = new Map<string, number>();
  data.headers.forEach((h, i) => headerIdx.set(h, i));

  const getCell = (row: string[], header: string): string => {
    const idx = headerIdx.get(header);
    return idx === undefined ? '' : (row[idx] ?? '').trim();
  };

  const toRowObject = (row: string[]): Record<string, string> => {
    const obj: Record<string, string> = {};
    data.headers.forEach((h, i) => {
      obj[h] = row[i] ?? '';
    });
    return obj;
  };

  const flaggedRows: DataCheckFlaggedRow[] = [];
  const rules: DataCheckRuleSummary[] = [];

  const getRecordId = (row: string[], rowNum: number) =>
    (mapping.recordId ? getCell(row, mapping.recordId) : '') || `ROW-${rowNum}`;

  // 1. Missing / blank required values (mapped Record ID, Description, Amount, Date)
  const requiredFields = [
    { key: 'recordId', header: mapping.recordId, label: 'Record ID' },
    { key: 'description', header: mapping.description, label: 'Description' },
    { key: 'amount', header: mapping.amount, label: 'Amount' },
    { key: 'date', header: mapping.date, label: 'Date' },
  ].filter((f) => Boolean(f.header));

  let missingCount = 0;
  data.rows.forEach((row, i) => {
    const rowNum = i + 2;
    const rawRow = toRowObject(row);
    const recId = getRecordId(row, rowNum);
    requiredFields.forEach((field) => {
      const val = getCell(row, field.header);
      if (!val) {
        missingCount++;
        flaggedRows.push({
          flagKey: `missing_values-${rowNum}-${field.header}`,
          checkId: 'missing_values',
          checkLabel: 'Missing Required Fields',
          rowNumber: rowNum,
          recordId: recId,
          column: field.header,
          value: '(blank)',
          severity: 'error',
          reason: `Mapped ${field.label} column "${field.header}" is empty.`,
          rawRow,
        });
      }
    });
  });
  rules.push({
    id: 'missing_values',
    label: 'Missing Required Fields',
    description:
      'Flags blank cells across mapped core fields (Record ID, Description, Amount, Date).',
    status:
      requiredFields.length === 0
        ? 'skipped'
        : missingCount > 0
          ? 'error'
          : 'pass',
    checkedCount: data.rows.length * requiredFields.length,
    flaggedCount: missingCount,
    columnNote:
      requiredFields.length > 0
        ? `Checking: ${requiredFields.map((f) => f.header).join(', ')}`
        : 'Map at least one core column to run.',
    isPlaceholderSpec: true,
  });

  // 2. Duplicate Record IDs
  let dupCount = 0;
  if (mapping.recordId) {
    const seen = new Map<string, number>();
    data.rows.forEach((row, i) => {
      const rowNum = i + 2;
      const val = getCell(row, mapping.recordId);
      if (!val) return;
      const norm = val.toLowerCase();
      if (seen.has(norm)) {
        dupCount++;
        flaggedRows.push({
          flagKey: `duplicate_ids-${rowNum}-${mapping.recordId}`,
          checkId: 'duplicate_ids',
          checkLabel: 'Duplicate Record IDs',
          rowNumber: rowNum,
          recordId: val,
          column: mapping.recordId,
          value: val,
          severity: 'error',
          reason: `Value "${val}" duplicates row ${seen.get(norm)}.`,
          rawRow: toRowObject(row),
        });
      } else {
        seen.set(norm, rowNum);
      }
    });
  }
  rules.push({
    id: 'duplicate_ids',
    label: 'Duplicate Record IDs',
    description: 'Flags repeated identifier values in the mapped Record ID column.',
    status: !mapping.recordId ? 'skipped' : dupCount > 0 ? 'error' : 'pass',
    checkedCount: mapping.recordId ? data.rows.length : 0,
    flaggedCount: dupCount,
    columnNote: mapping.recordId
      ? `Column: ${mapping.recordId}`
      : 'Map a Record ID column to run.',
    isPlaceholderSpec: true,
  });

  // 3. Invalid or non-positive amounts
  let badAmtCount = 0;
  if (mapping.amount) {
    data.rows.forEach((row, i) => {
      const rowNum = i + 2;
      const rawVal = getCell(row, mapping.amount);
      if (!rawVal) return; // Blank already covered by missing_values
      const parsed = parseAmountValue(rawVal);
      if (parsed === null || parsed <= 0) {
        badAmtCount++;
        flaggedRows.push({
          flagKey: `invalid_amounts-${rowNum}-${mapping.amount}`,
          checkId: 'invalid_amounts',
          checkLabel: 'Invalid / Non-Positive Amounts',
          rowNumber: rowNum,
          recordId: getRecordId(row, rowNum),
          column: mapping.amount,
          value: rawVal,
          severity: 'error',
          reason:
            parsed === null
              ? `"${rawVal}" could not be parsed as a numeric value.`
              : `Amount ${parsed} is zero or negative.`,
          rawRow: toRowObject(row),
        });
      }
    });
  }
  rules.push({
    id: 'invalid_amounts',
    label: 'Invalid / Non-Positive Amounts',
    description: 'Flags non-numeric, zero, or negative entries in the mapped Amount column.',
    status: !mapping.amount ? 'skipped' : badAmtCount > 0 ? 'error' : 'pass',
    checkedCount: mapping.amount ? data.rows.length : 0,
    flaggedCount: badAmtCount,
    columnNote: mapping.amount
      ? `Column: ${mapping.amount}`
      : 'Optional: map an Amount column to run.',
    isPlaceholderSpec: true,
  });

  // 4. Malformed dates
  let badDateCount = 0;
  if (mapping.date) {
    data.rows.forEach((row, i) => {
      const rowNum = i + 2;
      const rawVal = getCell(row, mapping.date);
      if (!rawVal) return;
      if (!isValidIsoOrStandardDate(rawVal)) {
        badDateCount++;
        flaggedRows.push({
          flagKey: `invalid_dates-${rowNum}-${mapping.date}`,
          checkId: 'invalid_dates',
          checkLabel: 'Malformed Dates',
          rowNumber: rowNum,
          recordId: getRecordId(row, rowNum),
          column: mapping.date,
          value: rawVal,
          severity: 'error',
          reason: `"${rawVal}" is not a valid YYYY-MM-DD or MM/DD/YYYY date.`,
          rawRow: toRowObject(row),
        });
      }
    });
  }
  rules.push({
    id: 'invalid_dates',
    label: 'Malformed Dates',
    description: 'Flags dates that fail YYYY-MM-DD or MM/DD/YYYY calendar validation.',
    status: !mapping.date ? 'skipped' : badDateCount > 0 ? 'error' : 'pass',
    checkedCount: mapping.date ? data.rows.length : 0,
    flaggedCount: badDateCount,
    columnNote: mapping.date
      ? `Column: ${mapping.date}`
      : 'Optional: map a Date column to run.',
    isPlaceholderSpec: true,
  });

  // 5. High-value threshold preview (warning)
  const threshold = Number.isFinite(highValueThreshold) && highValueThreshold > 0
    ? highValueThreshold
    : 10000;
  let highValCount = 0;
  if (mapping.amount) {
    data.rows.forEach((row, i) => {
      const rowNum = i + 2;
      const rawVal = getCell(row, mapping.amount);
      const parsed = parseAmountValue(rawVal);
      if (parsed !== null && parsed >= threshold) {
        highValCount++;
        flaggedRows.push({
          flagKey: `high_value_items-${rowNum}-${mapping.amount}`,
          checkId: 'high_value_items',
          checkLabel: 'High-Value Threshold Preview',
          rowNumber: rowNum,
          recordId: getRecordId(row, rowNum),
          column: mapping.amount,
          value: rawVal,
          severity: 'warning',
          reason: `Amount ${parsed.toLocaleString('en-US')} meets or exceeds demo threshold ${threshold.toLocaleString('en-US')}.`,
          rawRow: toRowObject(row),
        });
      }
    });
  }
  rules.push({
    id: 'high_value_items',
    label: 'High-Value Threshold Preview',
    description: `Flags rows at or above the illustrative preview threshold (${threshold.toLocaleString('en-US')}).`,
    status: !mapping.amount ? 'skipped' : highValCount > 0 ? 'warning' : 'pass',
    checkedCount: mapping.amount ? data.rows.length : 0,
    flaggedCount: highValCount,
    columnNote: mapping.amount
      ? `Column: ${mapping.amount} (demo threshold: ${threshold.toLocaleString('en-US')})`
      : 'Optional: map an Amount column to run.',
    isPlaceholderSpec: true,
  });

  // 6. Unassigned owner / preparer
  let blankOwnerCount = 0;
  if (mapping.owner) {
    data.rows.forEach((row, i) => {
      const rowNum = i + 2;
      const val = getCell(row, mapping.owner);
      if (!val) {
        blankOwnerCount++;
        flaggedRows.push({
          flagKey: `blank_owner-${rowNum}-${mapping.owner}`,
          checkId: 'blank_owner',
          checkLabel: 'Unassigned Owner / User',
          rowNumber: rowNum,
          recordId: getRecordId(row, rowNum),
          column: mapping.owner,
          value: '(blank)',
          severity: 'warning',
          reason: `Mapped Owner column "${mapping.owner}" has no assigned user.`,
          rawRow: toRowObject(row),
        });
      }
    });
  }
  rules.push({
    id: 'blank_owner',
    label: 'Unassigned Owner / User',
    description: 'Flags rows where the mapped Owner / User column is blank.',
    status: !mapping.owner ? 'skipped' : blankOwnerCount > 0 ? 'warning' : 'pass',
    checkedCount: mapping.owner ? data.rows.length : 0,
    flaggedCount: blankOwnerCount,
    columnNote: mapping.owner
      ? `Column: ${mapping.owner}`
      : 'Optional: map an Owner column to run.',
    isPlaceholderSpec: true,
  });

  return {
    totalRows: data.rows.length,
    rules,
    flaggedRows,
    passedRulesCount: rules.filter((r) => r.status === 'pass').length,
    warningRulesCount: rules.filter((r) => r.status === 'warning').length,
    errorRulesCount: rules.filter((r) => r.status === 'error').length,
    skippedRulesCount: rules.filter((r) => r.status === 'skipped').length,
    ranAtIso: new Date().toISOString(),
  };
}

function escapeCsvCell(value: string | number | undefined): string {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula prefixes
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadTextFile(
  content: string,
  fileName: string,
  mimeType = 'text/csv;charset=utf-8;',
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

export function downloadFlaggedRowsCsv(
  rows: DataCheckFlaggedRow[],
  fileName = 'opengrc-data-check-findings.csv',
): void {
  const headers = [
    'Row #',
    'Record ID',
    'Check',
    'Severity',
    'Column',
    'Value',
    'Finding Explanation',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  rows.forEach((r) => {
    lines.push(
      [
        r.rowNumber,
        r.recordId,
        r.checkLabel,
        r.severity,
        r.column,
        r.value,
        r.reason,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  });
  downloadTextFile(lines.join('\n'), fileName);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
