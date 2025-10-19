import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDocument, updateDocument, type DocumentDto } from '@/api/document';
import { Field, Input, TextArea, Toolbar } from '@/components/Form';
import { FileUpload } from '@/components/FileUpload';
import { FileList } from '@/components/FileList';
import { useEffect, useState } from 'react';

export default function EditDocumentPage() {
  const { id } = useParams();
  const docId = Number(id);
  const nav = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['document', docId],
    queryFn: () => getDocument(docId),
    // Auto-refresh every 3 seconds if there are files with pending summaries
    refetchInterval: (query) => {
      const document = query.state.data;
      if (!document?.attachments) return false;

      // Check if any file has extracted text but no summary yet
      const hasPendingSummaries = document.attachments.some(
        (file) => file.extractedText && (!file.summaries || file.summaries.length === 0)
      );

      // Poll every 3 seconds if summaries are being generated, otherwise don't poll
      return hasPendingSummaries ? 3000 : false;
    },
  });
  const [form, setForm] = useState<DocumentDto>({ title: '', content: '' });

  useEffect(() => {
    if (data) setForm({ title: data.title, content: data.content });
  }, [data]);

  const saveMut = useMutation({
    mutationFn: (dto: DocumentDto) => updateDocument(docId, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      nav('/');
    },
  });

  if (isLoading) {
    return (
      <div className="card message loading">
        <div className="flex-center">Loading document...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card message error">
        Error loading document: {String((error as Error).message)}
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Edit Document</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMut.mutate(form);
        }}
        className="grid"
      >
        <Field label="Title">
          <Input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Enter document title..."
            required
          />
        </Field>
        <Field label="Content">
          <TextArea
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            placeholder="Write your document content here..."
            rows={12}
          />
        </Field>
        <Toolbar>
          <button type="submit" className="primary" disabled={saveMut.isPending}>
            {saveMut.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => nav(-1)} className="secondary">
            Cancel
          </button>
          {saveMut.error && (
            <span className="message error" style={{ padding: '0.5rem 1rem', flex: 1 }}>
              {String(saveMut.error.message)}
            </span>
          )}
        </Toolbar>
      </form>

      <section style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Attachments</h3>
        <FileList documentId={docId} attachments={data?.attachments || []} />
        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem' }}>Upload New File</h4>
          <FileUpload documentId={docId} />
        </div>
      </section>
    </div>
  );
}
