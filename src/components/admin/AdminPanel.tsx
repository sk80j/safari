import { useCallback, useEffect, useState, FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  LogOut,
  Shield,
  Lock,
  Trash2,
  AlertCircle,
  Check,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminUserRecord, BOOTSTRAPPED_ADMIN_EMAIL } from '../../types/safari';
import { AdminEnquiriesTab } from './AdminEnquiriesTab';
import { AdminRatesTab } from './AdminRatesTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'enquiries' | 'rates' | 'settings' | 'access';

interface AdminPanelProps {
  onExitAdmin: () => void;
}

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const { authReady, user, isAdmin, checkingAdmin, signInWithGoogle, signOutUser } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Admin roles tab state
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [roleFeedback, setRoleFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const loadAdmins = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const snap = await getDocs(query(collection(db, 'admins'), limit(30)));
      setAdmins(snap.docs.map((d) => d.data() as AdminUserRecord));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'admins');
      } catch {
        // handled silently
      }
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && activeTab === 'access') {
      void loadAdmins();
    }
  }, [isAdmin, activeTab, loadAdmins]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow popups and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setRoleFeedback(null);
    const uid = newAdminUid.trim();
    const email = newAdminEmail.trim();
    if (!/^[a-zA-Z0-9_-]{4,128}$/.test(uid)) {
      setRoleFeedback({ type: 'error', text: 'Enter a valid Firebase Auth UID.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setRoleFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email,
        role: 'admin',
        addedByUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setRoleFeedback({ type: 'success', text: `Admin access granted for ${email}.` });
      await loadAdmins();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `admins/${uid}`);
      } catch {
        setRoleFeedback({ type: 'error', text: 'Failed to grant admin role.' });
      }
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
      setRoleFeedback({ type: 'success', text: 'Admin role revoked.' });
      await loadAdmins();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
      } catch {
        setRoleFeedback({ type: 'error', text: 'Could not revoke admin role.' });
      }
    }
  };

  // Gate 1: Auth loading
  if (!authReady || checkingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B120E] p-6 text-[#F6F2EA]">
        <p className="text-sm text-[#CFC9BD]">Verifying admin session…</p>
      </div>
    );
  }

  // Gate 2: Not signed in -> Firebase Google Login (No hardcoded passwords!)
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B120E] p-6 text-[#F6F2EA]">
        <div className="w-full max-w-md rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-8">
          <div className="flex items-center gap-2 text-[#C8A664]">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.12em] uppercase">
              Authorized Staff Only
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-normal text-[#F6F2EA]">
            Admin Panel Sign-In
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#CFC9BD]">
            Sign in with your verified Google account to manage safari rate cards, audit trails,
            booking enquiries, and website settings. Access is enforced server-side by Firebase
            Authentication and Firestore security rules.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-sm border border-[#E07A5F]/50 bg-[#2A1410] p-3 text-xs text-[#FADAD1]"
            >
              {authError}
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleGoogleLogin()}
              className="flex min-h-12 w-full items-center justify-center rounded-sm bg-[#B89452] px-5 py-3 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Opening Google Sign-In…' : 'Sign in with Google'}
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-[#F6F2EA]/20 px-5 py-2.5 text-xs font-medium text-[#CFC9BD] hover:border-[#C8A664] hover:text-[#F6F2EA] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 3: Signed in but NOT an authorized admin
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B120E] p-6 text-[#F6F2EA]">
        <div className="w-full max-w-md rounded-sm border border-[#E07A5F]/45 bg-[#111C16] p-8">
          <div className="flex items-center gap-2 text-[#F29C85]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.12em] uppercase">
              Access Denied
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-normal text-[#F6F2EA]">
            Account not authorized
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#CFC9BD]">
            Signed in as <strong className="text-[#F6F2EA]">{user.email}</strong> (UID:{' '}
            <code className="font-mono text-xs">{user.uid}</code>). This account does not have
            admin permissions in Firestore.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#B89452] px-5 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-[#F6F2EA]/20 px-5 py-2.5 text-xs font-medium text-[#CFC9BD] hover:border-[#C8A664] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 4: Verified Authorized Admin Workspace
  return (
    <div className="min-h-screen bg-[#0B120E] text-[#F6F2EA]">
      <header className="border-b border-[#F6F2EA]/12 bg-[#111C16]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#F6F2EA]/20 px-3.5 py-2 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public Site</span>
            </button>
            <span className="font-serif text-xl tracking-[0.04em] text-[#F6F2EA]">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-[#CFC9BD] hidden sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#F6F2EA]/20 px-3.5 py-2 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Tab Bar */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Admin sections" className="flex gap-6 overflow-x-auto text-sm">
            {(
              [
                { id: 'enquiries', label: 'Booking Enquiries' },
                { id: 'rates', label: 'Safari Rates & Audit' },
                { id: 'settings', label: 'Site Content & Branding' },
                { id: 'access', label: 'Admin Roles' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-3 font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-[#C8A664] text-[#F6F2EA]'
                    : 'border-transparent text-[#A8A296] hover:text-[#F6F2EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {activeTab === 'enquiries' && <AdminEnquiriesTab />}
        {activeTab === 'rates' && <AdminRatesTab />}
        {activeTab === 'settings' && <AdminSettingsTab />}
        {activeTab === 'access' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-normal text-[#F6F2EA]">
                Role-Based Admin Access
              </h2>
              <p className="mt-1 text-xs text-[#B6B0A4]">
                Owner account <span className="text-[#F6F2EA]">{BOOTSTRAPPED_ADMIN_EMAIL}</span> is
                bootstrapped with verified-email admin access in Firestore rules. Add additional
                staff below by their Firebase Auth UID.
              </p>
            </div>

            {roleFeedback && (
              <div
                className={`flex items-start gap-2 rounded-sm border p-3.5 text-xs ${
                  roleFeedback.type === 'error'
                    ? 'border-[#E07A5F]/50 bg-[#2A1410] text-[#FADAD1]'
                    : 'border-[#C8A664]/45 bg-[#15241B] text-[#E5E0D5]'
                }`}
              >
                {roleFeedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#E07A5F]" />
                ) : (
                  <Check className="h-4 w-4 shrink-0 text-[#C8A664]" />
                )}
                <span>{roleFeedback.text}</span>
              </div>
            )}

            <form
              onSubmit={handleAddAdmin}
              className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <label htmlFor="admin-uid" className="block text-xs font-medium text-[#E5E0D5]">
                  Staff Firebase UID
                </label>
                <input
                  id="admin-uid"
                  type="text"
                  required
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Firebase Auth UID"
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm font-mono text-[#F6F2EA]"
                />
              </div>
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-[#E5E0D5]">
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="staff@example.com"
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm bg-[#B89452] px-5 py-2 text-xs font-semibold text-[#0B120E] hover:bg-[#C8A664] cursor-pointer"
                >
                  Grant Admin Role
                </button>
              </div>
            </form>

            <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6">
              <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A664]">
                Registered Staff Admins ({admins.length})
              </h3>
              {admins.length === 0 ? (
                <p className="mt-3 text-xs text-[#A8A296]">
                  Only the bootstrapped owner admin ({BOOTSTRAPPED_ADMIN_EMAIL}) is currently active.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#F6F2EA]/10">
                  {admins.map((adm) => (
                    <li key={adm.uid} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-medium text-[#F6F2EA]">{adm.email}</p>
                        <p className="font-mono text-[11px] text-[#A8A296]">{adm.uid}</p>
                      </div>
                      {adm.uid !== user.uid && (
                        <button
                          type="button"
                          onClick={() => void handleRemoveAdmin(adm.uid)}
                          className="inline-flex items-center gap-1 text-[#F29C85] hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Revoke</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
