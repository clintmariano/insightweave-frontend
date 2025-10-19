import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteAttachment, downloadAttachment, type FileAssetDto } from '@/api/document';

interface FileListProps {
  documentId: number;
  attachments: FileAssetDto[];
}

export function FileList({ documentId, attachments }: FileListProps) {
  const qc = useQueryClient();

  const deleteMut = useMutation({
    mutationFn: (fileId: number) => deleteAttachment(documentId, fileId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['document', documentId] });
    },
  });

  const handleDownload = async (file: FileAssetDto) => {
    try {
      const blob = await downloadAttachment(documentId, file.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.originalFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (attachments.length === 0) {
    return (
      <div className="file-list-empty">
        <p>No files attached yet.</p>
      </div>
    );
  }

  return (
    <div className="file-list">
      {attachments.map((file) => (
        <div key={file.id}>
          <div className="file-list-item">
            <div className="file-list-icon">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
            </div>

            <div className="file-list-info">
              <p className="file-list-name">{file.originalFilename}</p>
              <p className="file-list-meta">
                {formatFileSize(file.sizeBytes)} • {formatDate(file.createdAt)}
              </p>
            </div>

            <div className="file-list-actions">
              <button
                type="button"
                onClick={() => handleDownload(file)}
                className="secondary small"
                title="Download file"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => deleteMut.mutate(file.id)}
                disabled={deleteMut.isPending}
                className="danger small"
                title="Delete file"
              >
                {deleteMut.isPending ? (
                  '...'
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Display summaries if available */}
          {file.summaries && file.summaries.length > 0 && (
            <div className="summary-container">
              {file.summaries.map((summary) => (
                <div key={summary.id} className="summary-card">
                  <div className="summary-header">
                    <span className="summary-badge">{summary.modelName}</span>
                    <span className="summary-meta">
                      {summary.latencyMs && `${summary.latencyMs}ms`} • {formatDate(summary.createdAt)}
                    </span>
                  </div>
                  <p className="summary-text">{summary.summaryText}</p>
                </div>
              ))}
            </div>
          )}

          {/* Show loading state for text extraction */}
          {file.extractedText && (!file.summaries || file.summaries.length === 0) && (
            <div className="summary-container">
              <div className="summary-loading">
                <span className="summary-spinner">⏳</span>
                <span>Generating AI summary...</span>
              </div>
            </div>
          )}
        </div>
      ))}

      {deleteMut.error && (
        <div className="message error" style={{ marginTop: '1rem' }}>
          Delete failed: {String(deleteMut.error.message)}
        </div>
      )}
    </div>
  );
}
