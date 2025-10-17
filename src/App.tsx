import { Route, Routes, NavLink } from 'react-router-dom';
import DocumentsPage from '@/features/documents/DocumentsPage';
import EditDocumentPage from '@/features/documents/EditDocumentPage';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <header>
        <nav>
          <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : '')}>
            Documents
          </NavLink>
          <a href="/swagger-ui/index.html" target="_blank" rel="noreferrer">
            API Docs
          </a>
        </nav>
      </header>
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <Routes>
          <Route path="/" element={<DocumentsPage />} />
          <Route path="/documents/:id" element={<EditDocumentPage />} />
        </Routes>
      </main>
    </div>
  );
}
