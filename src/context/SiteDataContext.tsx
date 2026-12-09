import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  ACCENT_PRESETS,
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_SAFARI_RATES,
  DEFAULT_SITE_SETTINGS,
  SafariRate,
  SiteSettings,
} from '../types/safari';

interface SiteDataContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  siteSettings: SiteSettings;
  safariRates: SafariRate[];
  usingFirestoreRates: boolean;
  loadingPublicData: boolean;
  refreshPublicData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [safariRates, setSafariRates] = useState<SafariRate[]>(DEFAULT_SAFARI_RATES);
  const [usingFirestoreRates, setUsingFirestoreRates] = useState(false);
  const [loadingPublicData, setLoadingPublicData] = useState(true);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublicData(true);
    try {
      // Load public site settings (single document 'main')
      try {
        const settingsSnap = await getDoc(doc(db, 'site_settings', 'main'));
        if (settingsSnap.exists()) {
          const data = settingsSnap.data() as Partial<SiteSettings>;
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
            faqs: Array.isArray(data.faqs) ? data.faqs : DEFAULT_SITE_SETTINGS.faqs,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'site_settings/main');
      }

      // Load public safari rate list with bounded query matching security rules
      try {
        const ratesQuery = query(
          collection(db, 'safari_rates'),
          where('status', 'in', ['published', 'needs_verification', 'unavailable']),
          limit(30)
        );
        const ratesSnap = await getDocs(ratesQuery);
        if (!ratesSnap.empty) {
          const loaded: SafariRate[] = ratesSnap.docs.map((d) => ({
            ...(d.data() as Omit<SafariRate, 'id'>),
            id: d.id,
          }));
          setSafariRates(loaded);
          setUsingFirestoreRates(true);
        } else {
          setSafariRates(DEFAULT_SAFARI_RATES);
          setUsingFirestoreRates(false);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'safari_rates');
      }
    } catch {
      // Keep verified non-invented fallback defaults if Firestore is unreachable
    } finally {
      setLoadingPublicData(false);
    }
  }, []);

  // Startup connection validation & initial public catalog fetch
  useEffect(() => {
    void testFirestoreConnection();
    void refreshPublicData();
  }, [refreshPublicData]);

  // Sync document title & subtle design-system accent tokens when siteSettings changes
  useEffect(() => {
    if (siteSettings.siteTitle) {
      document.title = siteSettings.siteTitle;
    }
    const preset = ACCENT_PRESETS[siteSettings.accentPreset] || ACCENT_PRESETS['antique-gold'];
    document.documentElement.style.setProperty('--accent-primary', preset.primary);
    document.documentElement.style.setProperty('--accent-hover', preset.hover);
    document.documentElement.style.setProperty('--accent-on-light', preset.textOnLight);
  }, [siteSettings.siteTitle, siteSettings.accentPreset]);

  // Auth listener & server-verified RBAC admin check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        const isBootstrapped =
          nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (isBootstrapped) {
          setIsAdmin(true);
        } else if (nextUser.emailVerified) {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminSnap.exists() && adminSnap.data()?.role === 'admin');
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        checkingAdmin,
        signInWithGoogle,
        signOutUser,
        siteSettings,
        safariRates,
        usingFirestoreRates,
        loadingPublicData,
        refreshPublicData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
