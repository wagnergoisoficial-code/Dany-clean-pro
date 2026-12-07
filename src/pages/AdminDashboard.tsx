import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import { AuthState } from '../types';
import AdminShell from '../components/admin/panel/AdminShell';
import HelpDialog from '../components/admin/panel/HelpDialog';
import { ToastProvider } from '../components/admin/panel/Toasts';
import '../styles/admin-panel.css';
import GalleryManager from './admin/GalleryManager';
import ReviewManager from './admin/ReviewManager';
import SettingsManager from './admin/SettingsManager';
import TeamManager from './admin/TeamManager';

/**
 * The panel only edits the public site: logo and photos, the gallery, the
 * reviews shown on the page, and who may sign in.
 *
 * Leads, customers, jobs and outreach used to live here too. They moved to the
 * quote calculator, which is now the one place leads are worked. The data and
 * every route that receives a lead (form, chat, call, SMS, Thumbtack, the
 * leads feed and the e-mail alerts) are untouched; only the screens are gone.
 */
export default function AdminDashboard({ auth, fbUser, onLogout }: { auth: AuthState, fbUser?: FirebaseUser | null, onLogout: () => void }) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <ToastProvider>
      <AdminShell
        email={fbUser?.email || auth.user?.username || ''}
        displayName={fbUser?.displayName?.split(' ')[0] || 'Dany'}
        businessName="Dany Clean Pro"
        photo={fbUser?.photoURL}
        onLogout={onLogout}
        onHelp={() => setHelpOpen(true)}
      >
        <Routes>
          <Route index element={<Navigate to="settings" replace />} />
          <Route path="settings" element={<SettingsManager />} />
          <Route path="gallery" element={<GalleryManager auth={auth} />} />
          <Route path="reviews" element={<ReviewManager auth={auth} />} />
          <Route path="team" element={<TeamManager />} />
          {/* Old bookmarks to leads, schedule, customers or outreach. */}
          <Route path="*" element={<Navigate to="settings" replace />} />
        </Routes>
      </AdminShell>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </ToastProvider>
  );
}
