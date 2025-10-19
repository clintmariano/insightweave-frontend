import { http } from './http';
import { z } from 'zod';

export const SummarySchema = z.object({
  id: z.number(),
  summaryText: z.string(),
  modelName: z.string(),
  style: z.string(),
  latencyMs: z.number().nullable(),
  createdAt: z.string(),
});
export type SummaryDto = z.infer<typeof SummarySchema>;

export const FileAssetSchema = z.object({
  id: z.number(),
  originalFilename: z.string(),
  contentType: z.string(),
  sizeBytes: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  extractedText: z.string().nullable().optional(),
  summaries: z.array(SummarySchema).optional().default([]),
});
export type FileAssetDto = z.infer<typeof FileAssetSchema>;

export const DocumentSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, 'Title is required'),
  content: z.string().default(''),
  attachments: z.array(FileAssetSchema).nullable().default([]),
});
export type DocumentDto = z.infer<typeof DocumentSchema>;

export async function listDocuments(): Promise<DocumentDto[]> {
  const { data } = await http.get('/documents');
  // Spring Data returns a Page object with 'content' array
  const content = data.content || data;
  return z.array(DocumentSchema.extend({ id: z.number() })).parse(content);
}

export async function getDocument(id: number): Promise<DocumentDto> {
  const { data } = await http.get(`/documents/${id}`);
  return DocumentSchema.extend({ id: z.number() }).parse(data);
}

export async function createDocument(dto: DocumentDto): Promise<DocumentDto> {
  const { data } = await http.post('/documents', dto);
  return DocumentSchema.extend({ id: z.number() }).parse(data);
}

export async function updateDocument(id: number, dto: DocumentDto): Promise<DocumentDto> {
  const { data } = await http.put(`/documents/${id}`, dto);
  return DocumentSchema.extend({ id: z.number() }).parse(data);
}

export async function deleteDocument(id: number): Promise<void> {
  await http.delete(`/documents/${id}`);
}

// File attachment operations
export async function uploadAttachment(
  documentId: number,
  file: File
): Promise<FileAssetDto> {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await http.post(`/documents/${documentId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return FileAssetSchema.parse(data);
}

export async function deleteAttachment(documentId: number, fileId: number): Promise<void> {
  await http.delete(`/documents/${documentId}/attachments/${fileId}`);
}

export async function downloadAttachment(documentId: number, fileId: number): Promise<Blob> {
  const { data } = await http.get(`/documents/${documentId}/attachments/${fileId}`, {
    responseType: 'blob',
  });
  return data;
}
