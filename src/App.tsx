import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './lib/auth';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import PhotoSolver from './pages/PhotoSolver';
import NotesGenerator from './pages/NotesGenerator';
import Profile from './pages/Profile';
import OwnerLogin from './pages/OwnerLogin';
import AdminDashboard from './pages/AdminDashboard';
import ImageGenerator from './pages/ImageGenerator';
import ApiKeyGuard from './components/ApiKeyGuard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ApiKeyGuard>
          <Routes>
            <Route path="/owner-login" element={<OwnerLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="chat" element={<Chatbot />} />
              <Route path="scan" element={<PhotoSolver />} />
              <Route path="notes" element={<NotesGenerator />} />
              <Route path="visualize" element={<ImageGenerator />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </ApiKeyGuard>
      </BrowserRouter>
    </AuthProvider>
  );
}
