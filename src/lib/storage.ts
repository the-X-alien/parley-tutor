import type {
  Profile,
  ProviderKeys,
  StudyDoc,
  TutorSession,
  VoiceSettings,
} from './types';
import { DEFAULT_VOICE_SETTINGS } from './types';

const PROFILES_KEY = 'parley.profiles.v1';
const ACTIVE_PROFILE_KEY = 'parley.activeProfile.v1';
const KEYS_KEY = 'parley.keys.v1';
const SETTINGS_KEY = 'parley.settings.v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ---------- Profiles ----------

export function loadProfiles(): Profile[] {
  const profiles = readJson<Profile[]>(PROFILES_KEY, []);
  return Array.isArray(profiles) ? profiles : [];
}

export function saveProfiles(profiles: Profile[]): boolean {
  return writeJson(PROFILES_KEY, profiles);
}

export function loadActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    else localStorage.removeItem(ACTIVE_PROFILE_KEY);
  } catch {
    // localStorage can be unavailable in private modes; the app still works for this tab.
  }
}

// ---------- Provider keys (browser localStorage only) ----------

export function loadAllKeys(): Record<string, ProviderKeys> {
  const data = readJson<Record<string, ProviderKeys>>(KEYS_KEY, {});
  return data && typeof data === 'object' ? data : {};
}

export function loadKeysForProfile(profileId: string): ProviderKeys | null {
  return loadAllKeys()[profileId] ?? null;
}

export function saveKeysForProfile(profileId: string, keys: ProviderKeys | null): boolean {
  const all = loadAllKeys();
  if (keys) all[profileId] = keys;
  else delete all[profileId];
  return writeJson(KEYS_KEY, all);
}

export function hasAnyUsableKey(keys: ProviderKeys | null | undefined): boolean {
  if (!keys) return false;
  return Boolean(
    (keys.gemini && keys.geminiModel) || (keys.groq && keys.groqModel),
  );
}

export function activeProviderFor(keys: ProviderKeys): 'gemini' | 'groq' | null {
  if (keys.preferred === 'groq' && keys.groq && keys.groqModel) return 'groq';
  if (keys.gemini && keys.geminiModel) return 'gemini';
  if (keys.groq && keys.groqModel) return 'groq';
  return null;
}

// ---------- Voice + app settings ----------

export function loadAllSettings(): Record<string, VoiceSettings> {
  const data = readJson<Record<string, VoiceSettings>>(SETTINGS_KEY, {});
  return data && typeof data === 'object' ? data : {};
}

export function loadSettingsForProfile(profileId: string): VoiceSettings {
  const stored = loadAllSettings()[profileId];
  return { ...DEFAULT_VOICE_SETTINGS, ...(stored ?? {}) };
}

export function saveSettingsForProfile(profileId: string, settings: VoiceSettings): boolean {
  const all = loadAllSettings();
  all[profileId] = settings;
  return writeJson(SETTINGS_KEY, all);
}

// ---------- IndexedDB ----------

const DB_NAME = 'parley-db';
const DB_VERSION = 1;
const SESSION_STORE = 'sessions';
const DOC_STORE = 'documents';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('This browser does not provide local storage for sessions.'));
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SESSION_STORE)) {
        const store = db.createObjectStore(SESSION_STORE, { keyPath: 'id' });
        store.createIndex('profileId', 'profileId', { unique: false });
      }
      if (!db.objectStoreNames.contains(DOC_STORE)) {
        const store = db.createObjectStore(DOC_STORE, { keyPath: 'id' });
        store.createIndex('profileId', 'profileId', { unique: false });
        store.createIndex('sessionId', 'sessionId', { unique: false });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Could not open local session storage.'));
    };
    request.onblocked = () => {
      dbPromise = null;
      reject(new Error('Local storage is busy in another tab. Close the other tab and try again.'));
    };
  });
  return dbPromise;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Local storage request failed.'));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Local storage transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('Local storage transaction was aborted.'));
  });
}

export async function putSession(session: TutorSession): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(SESSION_STORE, 'readwrite');
  tx.objectStore(SESSION_STORE).put(session);
  await transactionDone(tx);
}

export async function getSession(id: string): Promise<TutorSession | null> {
  const db = await openDb();
  const tx = db.transaction(SESSION_STORE, 'readonly');
  const result = await requestToPromise<TutorSession | undefined>(
    tx.objectStore(SESSION_STORE).get(id),
  );
  return result ?? null;
}

export async function listSessions(profileId?: string): Promise<TutorSession[]> {
  const db = await openDb();
  const tx = db.transaction(SESSION_STORE, 'readonly');
  const all = await requestToPromise<TutorSession[]>(tx.objectStore(SESSION_STORE).getAll());
  const filtered = profileId ? all.filter((s) => s.profileId === profileId) : all;
  return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await openDb();
  const docs = await listDocsForSession(id);
  const tx = db.transaction([SESSION_STORE, DOC_STORE], 'readwrite');
  tx.objectStore(SESSION_STORE).delete(id);
  const docStore = tx.objectStore(DOC_STORE);
  for (const doc of docs) docStore.delete(doc.id);
  await transactionDone(tx);
}

export async function putDoc(doc: StudyDoc): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(DOC_STORE, 'readwrite');
  tx.objectStore(DOC_STORE).put(doc);
  await transactionDone(tx);
}

export async function getDoc(id: string): Promise<StudyDoc | null> {
  const db = await openDb();
  const tx = db.transaction(DOC_STORE, 'readonly');
  const result = await requestToPromise<StudyDoc | undefined>(tx.objectStore(DOC_STORE).get(id));
  return result ?? null;
}

export async function getDocs(ids: string[]): Promise<StudyDoc[]> {
  if (ids.length === 0) return [];
  const docs = await Promise.all(ids.map((id) => getDoc(id)));
  return docs.filter((doc): doc is StudyDoc => Boolean(doc));
}

export async function listDocsForSession(sessionId: string): Promise<StudyDoc[]> {
  const db = await openDb();
  const tx = db.transaction(DOC_STORE, 'readonly');
  const index = tx.objectStore(DOC_STORE).index('sessionId');
  return requestToPromise<StudyDoc[]>(index.getAll(sessionId));
}

export async function deleteDoc(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(DOC_STORE, 'readwrite');
  tx.objectStore(DOC_STORE).delete(id);
  await transactionDone(tx);
}

export async function listDocs(profileId?: string): Promise<StudyDoc[]> {
  const db = await openDb();
  const tx = db.transaction(DOC_STORE, 'readonly');
  const all = await requestToPromise<StudyDoc[]>(tx.objectStore(DOC_STORE).getAll());
  return profileId ? all.filter((d) => d.profileId === profileId) : all;
}

export async function deleteProfileData(profileId: string): Promise<void> {
  const db = await openDb();
  const [sessions, docs] = await Promise.all([listSessions(profileId), listDocs(profileId)]);
  const tx = db.transaction([SESSION_STORE, DOC_STORE], 'readwrite');
  const sessionStore = tx.objectStore(SESSION_STORE);
  const docStore = tx.objectStore(DOC_STORE);
  for (const session of sessions) sessionStore.delete(session.id);
  for (const doc of docs) docStore.delete(doc.id);
  await transactionDone(tx);
}
