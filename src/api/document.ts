import { http } from './http';
import { z } from 'zod';

export const DocumentSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, 'Title is required'),
  content: z.string().default(''),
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
