import { useId, useRef } from 'react';
import Icon from '../../../../components/ui/Icon.jsx';
import {
  ALLOWED_EXTENSIONS,
  MAX_DOCUMENT_SIZE_MB,
  formatFileSize,
  validateDocumentFile,
} from '../services/documentUploadService.js';

export default function DocumentUpload({
  label,
  description,
  required = false,
  file,
  error,
  uploadProgress = null,
  onSelectFile,
  onRemoveFile,
}) {
  const inputId = useId();
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const picked = e.target.files?.[0] || null;
    if (!picked) return;

    const result = validateDocumentFile(picked);
    if (!result.valid) {
      onSelectFile(null, result.error);
    } else {
      onSelectFile(picked, null);
    }

    // Reset native input so selecting the same file again triggers onChange
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className={`hauth-doc ${error ? 'hauth-doc--error' : ''}`}>
      <div className="hauth-doc__header">
        <div>
          <label htmlFor={inputId} className="hauth-doc__title">
            {label}
            {required ? (
              <span className="hauth-req" aria-label="required">
                {' '}
                *
              </span>
            ) : (
              <span className="hauth-opt"> (Optional)</span>
            )}
          </label>
          {description && <p className="hauth-doc__desc">{description}</p>}
        </div>
        <span className="hauth-doc__spec">
          PDF, JPG, PNG · Max {MAX_DOCUMENT_SIZE_MB} MB
        </span>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ALLOWED_EXTENSIONS.join(',')}
        onChange={handleChange}
        className="hauth-sr-only"
      />

      {!file ? (
        <div className="hauth-doc__empty">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => inputRef.current?.click()}
          >
            <Icon name="download" size={15} />
            <span>Select document</span>
          </button>
          <span className="hauth-doc__hint">Validated locally · Not stored in browser storage</span>
        </div>
      ) : (
        <div className="hauth-doc__selected">
          <div className="hauth-doc__file-info">
            <span className="hauth-doc__file-badge" aria-hidden="true">
              <Icon name="check" size={14} />
            </span>
            <div className="hauth-doc__file-text">
              <div className="hauth-doc__filename" title={file.name}>
                {file.name}
              </div>
              <div className="hauth-doc__filesize">
                {formatFileSize(file.size)} · Selected (awaiting backend upload service)
              </div>
            </div>
          </div>

          <div className="hauth-doc__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onRemoveFile}
              aria-label={`Remove ${label}`}
            >
              <Icon name="close" size={14} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      {uploadProgress !== null && (
        <div className="hauth-doc__progress" aria-label="Upload progress">
          <div className="hauth-doc__progress-fill" style={{ width: `${uploadProgress}%` }} />
        </div>
      )}

      {error && (
        <div className="hauth-field-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
