import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadAttachment } from '@/api/document';

interface FileUploadProps {
  documentId: number;
  onUploadSuccess?: () => void;
}

export function FileUpload({ documentId, onUploadSuccess }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const uploadMut = useMutation({
    mutationFn: (file: File) => uploadAttachment(documentId, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['document', documentId] });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onUploadSuccess?.();
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMut.mutate(selectedFile);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="file-upload">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        id={`file-input-${documentId}`}
      />

      <div
        className={`file-upload-dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        {!selectedFile ? (
          <>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="file-upload-text">
              <strong>Click to browse</strong> or drag and drop
            </p>
            <p className="file-upload-hint">PDF, DOCX, TXT, and other document formats</p>
          </>
        ) : (
          <div className="file-upload-selected">
            <svg
              width="32"
              height="32"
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
            <div className="file-upload-info">
              <p className="file-upload-filename">{selectedFile.name}</p>
              <p className="file-upload-size">{formatFileSize(selectedFile.size)}</p>
            </div>
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="file-upload-actions">
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploadMut.isPending}
            className="primary"
          >
            {uploadMut.isPending ? 'Uploading...' : 'Upload File'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            disabled={uploadMut.isPending}
            className="secondary"
          >
            Cancel
          </button>
        </div>
      )}

      {uploadMut.error && (
        <div className="message error" style={{ marginTop: '1rem' }}>
          Upload failed: {String(uploadMut.error.message)}
        </div>
      )}
    </div>
  );
}
