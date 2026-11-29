/**
 * Verification Document Validation & Upload Service Interface.
 *
 * Handles client-side file type/size validation and provides a clean
 * backend upload interface for future secure cloud storage integration.
 *
 * Security rule: Never store sensitive document files in browser localStorage.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const MAX_DOCUMENT_SIZE_MB = 10;
export const MAX_DOCUMENT_SIZE_BYTES = MAX_DOCUMENT_SIZE_MB * 1024 * 1024;

export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

/**
 * Format file size in human-readable units.
 * @param {number} bytes
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validate a selected verification document before upload.
 * @param {File} file
 * @returns {{ valid: boolean, error: string | null }}
 */
export function validateDocumentFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      error: 'Unsupported file format. Please select a PDF, JPG, or PNG file.',
    };
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the ${MAX_DOCUMENT_SIZE_MB} MB limit (${formatFileSize(file.size)} selected).`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Upload a verification document to secure backend storage.
 * @param {File} file
 * @param {{ documentType: string, hospitalEmail?: string }} metadata
 * @param {(pct: number) => void} [onProgress]
 */
export async function uploadVerificationDocument(file, metadata, onProgress) {
  const validation = validateDocumentFile(file);
  if (!validation.valid) {
    return { ok: false, code: 'INVALID_FILE', message: validation.error };
  }

  if (!API_BASE) {
    return {
      ok: false,
      code: 'STORAGE_NOT_CONNECTED',
      message:
        'Secure document storage service is not connected yet. File is validated locally in memory only and has not been uploaded to a server.',
    };
  }

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', metadata?.documentType || 'supporting');

    if (onProgress) onProgress(15);

    const response = await fetch(`${API_BASE}/api/hospital/documents/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (onProgress) onProgress(100);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'UPLOAD_FAILED',
        message: data.message || 'Document upload failed. Please try again.',
      };
    }

    return {
      ok: true,
      code: 'UPLOADED',
      documentId: data.documentId,
      message: 'Document uploaded securely.',
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach document upload service.',
    };
  }
}
