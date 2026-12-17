import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { GradeLevel } from '../data/subjects';
import { DEFAULT_VOICE_SETTINGS } from '../lib/types';
import type { Profile, ProfileRole, ProviderKeys, VoiceSettings } from '../lib/types';
import { sha256Hex, uid } from '../lib/utils';
import {
  deleteProfileData,
  loadActiveProfileId,
  loadKeysForProfile,
  loadProfiles,
  loadSettingsForProfile,
  saveActiveProfileId,
  saveKeysForProfile,
  saveProfiles,
  saveSettingsForProfile,
} from '../lib/storage';

interface CreateProfileInput {
  name: string;
  role: ProfileRole;
  grade: GradeLevel | '';
  pin?: string;
}

interface SignInResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  profiles: Profile[];
  activeProfile: Profile | null;
  keys: ProviderKeys | null;
  settings: VoiceSettings;
  createProfile: (input: CreateProfileInput) => Promise<Profile>;
  signIn: (profileId: string, pin?: string) => Promise<SignInResult>;
  signOut: () => void;
  saveKeys: (keys: ProviderKeys | null) => boolean;
  updateSettings: (patch: Partial<VoiceSettings>) => void;
  clearLearningData: (profileId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function pinDigest(profileId: string, pin: string): Promise<string> {
  return sha256Hex(`parley-local:${profileId}:${pin.trim()}`);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveProfileId());
  const [keys, setKeys] = useState<ProviderKeys | null>(() => {
    const id = loadActiveProfileId();
    return id ? loadKeysForProfile(id) : null;
  });
  const [settings, setSettings] = useState<VoiceSettings>(() => {
    const id = loadActiveProfileId();
    return id ? loadSettingsForProfile(id) : { ...DEFAULT_VOICE_SETTINGS };
  });

  const activeProfile = useMemo(
    () => profiles.find((profile) => profile.id === activeId) ?? null,
    [profiles, activeId],
  );

  const createProfile = useCallback(async (input: CreateProfileInput): Promise<Profile> => {
    const id = uid('profile');
    const pin = input.pin?.trim();
    const profile: Profile = {
      id,
      name: input.name.trim().slice(0, 60),
      role: input.role,
      grade: input.role === 'student' ? input.grade : '',
      ...(pin ? { pinHash: await pinDigest(id, pin) } : {}),
      createdAt: Date.now(),
    };
    setProfiles((current) => {
      const next = [...current, profile];
      saveProfiles(next);
      return next;
    });
    saveActiveProfileId(id);
    setActiveId(id);
    setKeys(null);
    setSettings({ ...DEFAULT_VOICE_SETTINGS });
    return profile;
  }, []);

  const signIn = useCallback(
    async (profileId: string, pin?: string): Promise<SignInResult> => {
      const profile = profiles.find((item) => item.id === profileId);
      if (!profile) return { ok: false, error: 'That profile is not on this device anymore. Create a new one.' };
      if (profile.pinHash) {
        const entered = pin?.trim() ?? '';
        if (!entered) return { ok: false, error: 'Enter your PIN to open this profile.' };
        try {
          const digest = await pinDigest(profile.id, entered);
          if (digest !== profile.pinHash) return { ok: false, error: 'That PIN is not right. Try again.' };
        } catch {
          return { ok: false, error: 'This browser could not check the PIN. Try a browser with Web Crypto support.' };
        }
      }
      saveActiveProfileId(profile.id);
      setActiveId(profile.id);
      setKeys(loadKeysForProfile(profile.id));
      setSettings(loadSettingsForProfile(profile.id));
      return { ok: true };
    },
    [profiles],
  );

  const signOut = useCallback(() => {
    saveActiveProfileId(null);
    setActiveId(null);
    setKeys(null);
    setSettings({ ...DEFAULT_VOICE_SETTINGS });
  }, []);

  const saveKeys = useCallback(
    (nextKeys: ProviderKeys | null): boolean => {
      if (!activeProfile) return false;
      const ok = saveKeysForProfile(activeProfile.id, nextKeys);
      if (ok) setKeys(nextKeys);
      return ok;
    },
    [activeProfile],
  );

  const updateSettings = useCallback(
    (patch: Partial<VoiceSettings>) => {
      if (!activeProfile) return;
      setSettings((current) => {
        const next = { ...current, ...patch };
        saveSettingsForProfile(activeProfile.id, next);
        return next;
      });
    },
    [activeProfile],
  );

  const clearLearningData = useCallback(async (profileId: string): Promise<void> => {
    await deleteProfileData(profileId);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      profiles,
      activeProfile,
      keys,
      settings,
      createProfile,
      signIn,
      signOut,
      saveKeys,
      updateSettings,
      clearLearningData,
    }),
    [profiles, activeProfile, keys, settings, createProfile, signIn, signOut, saveKeys, updateSettings, clearLearningData],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
