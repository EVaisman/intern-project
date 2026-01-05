import Papa from 'papaparse';

export interface ParseProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface ParseResult {
  data: any[];
  meta: {
    fields: string[];
    rowCount: number;
  };
}

export async function parseCSV(
  file: File,
  onProgress?: (progress: ParseProgress) => void
): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const results: any[] = [];
    let fields: string[] = [];
    let rowCount = 0;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      worker: true,

      step: (row: any) => {
        if (row.data) {
          results.push(row.data);
          rowCount++;

          if (fields.length === 0 && row.meta?.fields) {
            fields = row.meta.fields;
          }
        }
      },

      complete: () => {
        if (onProgress) {
          onProgress({ loaded: file.size, total: file.size, percentage: 100 });
        }

        resolve({
          data: results,
          meta: {
            fields,
            rowCount
          }
        });
      },

      error: (error: any) => {
        reject(new Error(`CSV Parse Error: ${error.message}`));
      },

      chunk: (results: any, parser: any) => {
        if (onProgress && file.size > 0) {
          const loaded = Math.min(
            (rowCount / 1000) * 1024,
            file.size
          );
          onProgress({
            loaded,
            total: file.size,
            percentage: Math.min((loaded / file.size) * 100, 99)
          });
        }
      }
    });
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function validateCSV(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  if (!file.name.endsWith('.csv')) {
    return { valid: false, error: 'File must be a CSV' };
  }

  const maxSize = 1024 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 1GB' };
  }

  return { valid: true };
}
