import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Database,
  KeyRound,
  LogOut,
  Mic,
  SlidersHorizontal,
  Trash2,
  Volume2,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { KeyForm } from './KeyForm';
import { RECOGNITION_LANGUAGES } from '../../lib/types';
import { firstName } from '../../lib/utils';

function recognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);
}

function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export default function SettingsPage() {
  usePageMeta('Settings — keys, voice, and data — Parley', 'Manage your free AI keys, voice options, and the learning data stored in this browser.');

  const { activeProfile, settings, updateSettings, clearLearningData, signOut } = useApp();
  const navigate = useNavigate();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsSupported, setTtsSupported] = useState<boolean>(() => speechAvailable());
  const [recognitionSupported, setRecognitionSupported] = useState<boolean>(() => recognitionAvailable());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [voiceTestMessage, setVoiceTestMessage] = useState<string | null>(null);

  useEffect(() => {
    setTtsSupported(speechAvailable());
    setRecognitionSupported(recognitionAvailable());
    if (!speechAvailable()) return;
    const synth = window.speechSynthesis;
    const updateVoices = () => setVoices(Array.from(synth.getVoices()));
    updateVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', updateVoices);
      return () => synth.removeEventListener('voiceschanged', updateVoices);
    }
    synth.onvoiceschanged = updateVoices;
    return () => {
      synth.onvoiceschanged = null;
    };
  }, []);

  async function handleClearData() {
    if (!activeProfile || clearing) return;
    setClearing(true);
    setDataError(null);
    setDataMessage(null);
    try {
      await clearLearningData(activeProfile.id);
      setDataMessage('All sessions, uploads, whiteboards, and practice results for this profile were deleted from this browser.');
      setConfirmDelete(false);
    } catch {
      setDataError(
        'Could not delete the learning data. Browser storage may be blocked. Try clearing this site’s data in your browser settings instead.',
      );
    } finally {
      setClearing(false);
    }
  }

  function handleSwitch() {
    signOut();
    navigate('/sign-in');
  }

  function testVoice() {
    if (!ttsSupported) return;
    const synth = window.speechSynthesis;
    const chosen =
      voices.find((voice) => voice.voiceURI === settings.voiceURI) ??
      voices.find((voice) => voice.lang === settings.recogLang) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith(settings.recogLang.slice(0, 2).toLowerCase())) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en')) ??
      null;
    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance('Hi, I’m Parley. Let’s take this one question at a time.');
      utterance.rate = settings.rate;
      utterance.pitch = 1;
      utterance.lang = chosen?.lang || settings.recogLang || 'en-US';
      if (chosen) utterance.voice = chosen;
      synth.speak(utterance);
      setVoiceTestMessage('Playing a sample with the selected voice.');
    } catch {
      setVoiceTestMessage('This browser could not play the sample voice. Typing still works.');
    }
  }

  if (!activeProfile) return <Navigate to="/sign-in" replace />;
  if (activeProfile.role === 'guardian') return <Navigate to="/app/progress" replace />;

  const studentName = firstName(activeProfile.name);

  return (
    <div className="app-page settings-page">
      <div className="container settings-container">
        <header className="page-head-row">
          <div>
            <span className="kicker">Settings</span>
            <h1 className="h1">Your keys, voice, and data.</h1>
            <p className="page-sub">
              Everything on this page is stored in this browser for {studentName}. No Parley account server sees it.
            </p>
          </div>
        </header>

        <section className="settings-card" aria-labelledby="settings-keys-title">
          <div className="settings-card-head">
            <span className="icon-tile accent-blue" aria-hidden="true"><KeyRound size={22} /></span>
            <div>
              <h2 id="settings-keys-title" className="h2">AI providers</h2>
              <p>Bring a free Gemini key. Add Groq as an optional backup. If one provider fails, Parley can try the other.</p>
            </div>
          </div>
          <KeyForm allowRemove />
        </section>

        <section className="settings-card" aria-labelledby="settings-voice-title">
          <div className="settings-card-head">
            <span className="icon-tile accent-yellow" aria-hidden="true"><SlidersHorizontal size={22} /></span>
            <div>
              <h2 id="settings-voice-title" className="h2">Voice &amp; input</h2>
              <p>Choose how Parley speaks and listens. You can switch between push-to-talk and hands-free inside any session.</p>
            </div>
          </div>

          {!recognitionSupported && (
            <div className="settings-note">
              <Mic size={17} aria-hidden="true" />
              <p>
                This browser does not support speech recognition. Typed input works for every feature. Chrome or Edge
                on a computer usually supports voice input.
              </p>
            </div>
          )}
          {!ttsSupported && (
            <div className="settings-note">
              <Volume2 size={17} aria-hidden="true" />
              <p>This browser does not support speech output, so replies stay on screen as text.</p>
            </div>
          )}

          <div className="settings-form">
            <div className="setting-row">
              <div className="setting-copy">
                <strong id="auto-speak-label">Read replies aloud</strong>
                <span>Parley speaks each reply with your browser&apos;s voice. Turn it off for silent, typed sessions.</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoSpeak}
                aria-labelledby="auto-speak-label"
                className={`switch ${settings.autoSpeak ? 'is-on' : ''}`.trim()}
                disabled={!ttsSupported}
                onClick={() => updateSettings({ autoSpeak: !settings.autoSpeak })}
              >
                <span className="switch-thumb" aria-hidden="true" />
              </button>
            </div>

            <div className="setting-block">
              <label htmlFor="setting-rate" className="field-label">
                Speaking speed <strong className="setting-value">{settings.rate.toFixed(2)}×</strong>
              </label>
              <input
                id="setting-rate"
                type="range"
                min={0.7}
                max={1.3}
                step={0.05}
                value={settings.rate}
                disabled={!ttsSupported}
                onChange={(event) => updateSettings({ rate: Number(event.target.value) })}
                className="range"
              />
              <div className="range-labels" aria-hidden="true"><span>Slower</span><span>Normal</span><span>Faster</span></div>
            </div>

            <div className="setting-block">
              <label htmlFor="setting-voice" className="field-label">Speaking voice</label>
              <div className="setting-inline">
                <select
                  id="setting-voice"
                  className="input select"
                  value={settings.voiceURI}
                  disabled={!ttsSupported || voices.length === 0}
                  onChange={(event) => updateSettings({ voiceURI: event.target.value })}
                >
                  <option value="">Automatic (best match for the language)</option>
                  {voices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang}){voice.default ? ' · default' : ''}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-secondary btn-sm" onClick={testVoice} disabled={!ttsSupported}>
                  <Volume2 size={15} aria-hidden="true" /> Test voice
                </button>
              </div>
              <span className="field-help">
                {voices.length === 0
                  ? 'Your browser loads voices when it is ready. Automatic uses the language below.'
                  : 'Voices come from your browser and operating system. Automatic picks the best match for the language below.'}
              </span>
              {voiceTestMessage && <p className="setting-message" role="status">{voiceTestMessage}</p>}
            </div>

            <div className="setting-block">
              <label htmlFor="setting-lang" className="field-label">Recognition language</label>
              <select
                id="setting-lang"
                className="input select"
                value={settings.recogLang}
                disabled={!recognitionSupported}
                onChange={(event) => updateSettings({ recogLang: event.target.value })}
              >
                {RECOGNITION_LANGUAGES.map((language) => (
                  <option key={language.value} value={language.value}>{language.label}</option>
                ))}
              </select>
              <span className="field-help">Used for listening and as the default language for the speaking voice.</span>
            </div>

            <div className="setting-block">
              <span className="field-label" id="input-mode-label">Default input mode</span>
              <div className="voice-modes voice-modes--settings" role="group" aria-labelledby="input-mode-label">
                <button
                  type="button"
                  className={`voice-mode ${settings.inputMode === 'push' ? 'is-active' : ''}`}
                  aria-pressed={settings.inputMode === 'push'}
                  disabled={!recognitionSupported}
                  onClick={() => updateSettings({ inputMode: 'push' })}
                >
                  Push to talk
                </button>
                <button
                  type="button"
                  className={`voice-mode ${settings.inputMode === 'hands-free' ? 'is-active' : ''}`}
                  aria-pressed={settings.inputMode === 'hands-free'}
                  disabled={!recognitionSupported}
                  onClick={() => updateSettings({ inputMode: 'hands-free' })}
                >
                  Hands-free
                </button>
              </div>
              <span className="field-help">
                Push to talk: hold the mic, then release to send. Hands-free: tap the mic once and speak naturally; start
                talking while Parley reads to interrupt it. You still tap to start each session.
              </span>
            </div>
          </div>
        </section>

        <section className="settings-card" aria-labelledby="settings-data-title">
          <div className="settings-card-head">
            <span className="icon-tile accent-green" aria-hidden="true"><Database size={22} /></span>
            <div>
              <h2 id="settings-data-title" className="h2">Privacy &amp; data</h2>
              <p>Your sessions, uploads, and practice results live in this browser only. There is no cloud backup.</p>
            </div>
          </div>

          <ul className="settings-data-list">
            <li><strong>Profiles:</strong> name, role, grade, optional PIN hash — in localStorage.</li>
            <li><strong>API keys:</strong> in localStorage for this profile. Sent only to the provider you choose.</li>
            <li><strong>Sessions:</strong> transcripts, recaps, whiteboard snapshots, practice results, and safety check-ins — in IndexedDB.</li>
            <li><strong>Uploads:</strong> extracted PDF passages and downscaled images — in IndexedDB.</li>
          </ul>

          <div className="danger-zone">
            <h3 className="h4">Delete learning data for {studentName}</h3>
            <p>
              This removes every session, upload, whiteboard, recap, practice result, and safety check-in for this
              profile. Your profile and API key stay. It cannot be undone.
            </p>
            {dataMessage && <p className="setting-message setting-message--success" role="status">{dataMessage}</p>}
            {dataError && <p className="form-error" role="alert">{dataError}</p>}
            {confirmDelete ? (
              <div className="confirm-panel" role="alertdialog" aria-label="Confirm deleting learning data">
                <span>Delete all learning data for {studentName}? This cannot be undone.</span>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={clearing}
                    onClick={() => void handleClearData()}
                  >
                    <Trash2 size={16} aria-hidden="true" /> {clearing ? 'Deleting…' : 'Delete all learning data'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={clearing}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn-danger-outline" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={16} aria-hidden="true" /> Delete learning data…
              </button>
            )}
          </div>

          <div className="settings-switch-row">
            <div>
              <strong>Using a shared device?</strong>
              <span>Sign out on this browser without deleting anything. You can switch to a guardian profile to share progress.</span>
            </div>
            <button type="button" className="btn btn-secondary" onClick={handleSwitch}>
              <LogOut size={16} aria-hidden="true" /> Switch profile or sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
