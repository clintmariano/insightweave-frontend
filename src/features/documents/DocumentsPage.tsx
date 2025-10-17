import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDocument, deleteDocument, listDocuments, type DocumentDto } from '@/api/document';
import { Link } from 'react-router-dom';
import { Field, Input, TextArea, Toolbar } from '@/components/Form';
import { useState } from 'react';

export default function DocumentsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
  });

  const [form, setForm] = useState<DocumentDto>({ title: '', content: '' });

  const createMut = useMutation({
    mutationFn: createDocument,
    onSuccess: () => {
      setForm({ title: '', content: '' });
      qc.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const delMut = useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  });

  return (
    <div className="grid">
      <section className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Create New Document</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate(form);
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
            />
          </Field>
          <Toolbar>
            <button type="submit" className="primary" disabled={createMut.isPending}>
              {createMut.isPending ? 'Creating...' : 'Create Document'}
            </button>
            {createMut.error && (
              <span className="message error" style={{ padding: '0.5rem 1rem', flex: 1 }}>
                {String(createMut.error.message)}
              </span>
            )}
          </Toolbar>
        </form>
      </section>

      <section>
        <h2 style={{ marginBottom: '1rem' }}>Your Documents</h2>
        {isLoading && (
          <div className="card message loading">
            <div className="flex-center">Loading documents...</div>
          </div>
        )}
        {error && (
          <div className="card message error">
            Error loading documents: {String((error as Error).message)}
          </div>
        )}
        {data && data.length === 0 && (
          <div className="card empty-state">
            <h3>No documents yet</h3>
            <p>Create your first document using the form above.</p>
          </div>
        )}
        {data && data.length > 0 && (
          <div className="document-list">
            {data.map((doc) => (
              <article key={doc.id} className="card document-item">
                <div className="document-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <h3 className="document-title">{doc.title}</h3>
                    {doc.attachments && doc.attachments.length > 0 && (
                      <span
                        className="file-count-badge"
                        title={`${doc.attachments.length} file${doc.attachments.length > 1 ? 's' : ''} attached`}
                      >
                        {doc.attachments.length}
                      </span>
                    )}
                  </div>
                  <div className="document-actions">
                    <Link to={`/documents/${doc.id}`}>
                      <button className="secondary">Edit</button>
                    </Link>
                    <button
                      onClick={() => doc.id && delMut.mutate(doc.id)}
                      disabled={delMut.isPending}
                      className="danger"
                    >
                      {delMut.isPending ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
                {doc.content && (
                  <p className="document-content" style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {doc.content}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
