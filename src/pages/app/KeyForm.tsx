import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { friendlyAiError, listProviderModels } from '../../lib/ai';
import { hasAnyUsableKey } from '../../lib/storage';
import type { ProviderId, ProviderKeys } from '../../lib/types';
import { maskKey } from '../../lib/utils';

interface KeyFormProps {
  allowRemove?: boolean;
}

const SETUP_URL: Record<ProviderId, string> = {
  gemini: 'https://aistudio.google.com/apikey',
  groq: 'https://console.groq.com/keys',
};

const PROVIDER_NAME: Record<ProviderId, string> = {
  gemini: 'Google Gemini',
  groq: 'Groq',
};

const STEPS: Record<ProviderId, { title: string; body: string }[]> = {
  gemini: [
    {
      title: 'Open Google AI Studio API Keys.',
      body: 'Go to aistudio.google.com/apikey and sign in with a Google account.',
    },
    {
      title: 'Click “Create API key”.',
      body: 'Accept the terms if asked. The default project is fine. You do not need to enable billing — use the free tier.',
    },
    {
      title: 'Copy the whole key.',
      body: 'It usually starts with “AIza” or “AQ.”. If you just made it, wait up to a minute before testing it.',
    },
    {
      title: 'Paste it here and choose “Test & save key”.',
      body: 'Parley checks the key, lists the free models it can use, and picks a current Flash model automatically.',
    },
  ],
  groq: [
    {
      title: 'Open Groq Console API Keys.',
      body: 'Go to console.groq.com/keys and sign in or create a free account.',
    },
    {
      title: 'Click “Create API Key”.',
      body: 'Give it any name, like “Parley”, and copy the key. It starts with “gsk_”.',
    },
    {
      title: 'Paste it here and choose “Test & save key”.',
      body: 'Parley checks the key and picks a current free chat model. If Groq offers a vision model on your key, Parley uses it for images.',
    },
  ],
};

export function KeyForm({ allowRemove = false }: KeyFormProps) {
  const { keys, saveKeys } = useApp();
  const initialProvider: ProviderId =
    keys?.preferred === 'groq' && keys.groq && keys.groqModel
      ? 'groq'
      : keys?.gemini && keys.geminiModel
        ? 'gemini'
        : keys?.groq && keys.groqModel
          ? 'groq'
          : 'gemini';

  const [provider, setProvider] = useState<ProviderId>(initialProvider);
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  const connectedKey = provider === 'gemini' ? keys?.gemini : keys?.groq;
  const connectedModel = provider === 'gemini' ? keys?.geminiModel : keys?.groqModel;
  const connectedVision = provider === 'groq' ? keys?.groqVisionModel : undefined;

  const switchProvider = (next: ProviderId) => {
    if (next === provider) return;
    setProvider(next);
    setKeyInput('');
    setShowKey(false);
    setStatus('idle');
    setMessage('');
    setConfirmRemove(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'loading') return;
    const raw = keyInput.trim();
    if (!raw) {
      setStatus('error');
      setMessage(`Paste your ${PROVIDER_NAME[provider]} API key first.`);
      return;
    }
    setStatus('loading');
    setMessage('');
    try {
      const info = await listProviderModels(provider, raw);
      const base: ProviderKeys = keys ? { ...keys } : { preferred: provider };
      let next: ProviderKeys;
      if (provider === 'gemini') {
        next = {
          ...base,
          gemini: raw,
          geminiModel: info.model,
          preferred: 'gemini',
        };
      } else {
        next = {
          ...base,
          groq: raw,
          groqModel: info.model,
          groqVisionModel: info.visionModel,
          groqModels: info.availableModels,
          preferred: 'groq',
        };
      }
      if (!saveKeys(next)) {
        setStatus('error');
        setMessage(
          'This browser blocked local storage, so the key could not be saved. Leave private mode or allow site data, then try again.',
        );
        return;
      }
      setKeyInput('');
      setShowKey(false);
      setStatus('success');
      setMessage(
        provider === 'gemini'
          ? `Connected to Google Gemini. Selected free model: ${info.model}.`
          : `Connected to Groq. Selected free model: ${info.model}${info.visionModel ? ` · vision: ${info.visionModel}` : ''}.`,
      );
    } catch (error) {
      setStatus('error');
      setMessage(friendlyAiError(error));
    }
  };

  const handleRemove = () => {
    if (!keys) return;
    const next: ProviderKeys = { ...keys };
    if (provider === 'gemini') {
      delete next.gemini;
      delete next.geminiModel;
    } else {
      delete next.groq;
      delete next.groqModel;
      delete next.groqVisionModel;
      delete next.groqModels;
    }
    let toSave: ProviderKeys | null = next;
    if (!hasAnyUsableKey(next)) {
      toSave = null;
    } else if (next.preferred === provider) {
      next.preferred = provider === 'gemini' ? 'groq' : 'gemini';
    }
    const ok = saveKeys(toSave);
    setConfirmRemove(false);
    setKeyInput('');
    if (ok) {
      setStatus('success');
      setMessage(`Removed the ${PROVIDER_NAME[provider]} key from this browser.`);
    } else {
      setStatus('error');
      setMessage('The key could not be removed because this browser blocked local storage.');
    }
  };

  return (
    <div className="key-form">
      <div className="key-tabs" role="tablist" aria-label="Choose an AI provider">
        {(['gemini', 'groq'] as ProviderId[]).map((item) => {
          const hasKey = Boolean(item === 'gemini' ? keys?.gemini && keys?.geminiModel : keys?.groq && keys?.groqModel);
          return (
            <button
              key={item}
              type="button"
              role="tab"
              id={`key-tab-${item}`}
              aria-selected={provider === item}
              aria-controls={`key-panel-${item}`}
              className={`key-tab ${provider === item ? 'is-active' : ''}`}
              onClick={() => switchProvider(item)}
            >
              <strong>{PROVIDER_NAME[item]}</strong>
              <span>
                {item === 'gemini' ? 'Recommended · primary' : 'Optional · backup'}
                {hasKey && <> · <CheckCircle2 size={12} aria-hidden="true" /> connected</>}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="key-panel"
        role="tabpanel"
        id={`key-panel-${provider}`}
        aria-labelledby={`key-tab-${provider}`}
      >
        {connectedKey && connectedModel && (
          <div className="key-connected">
            <CheckCircle2 size={20} aria-hidden="true" />
            <div>
              <strong>{PROVIDER_NAME[provider]} is connected</strong>
              <span>Key {maskKey(connectedKey)} · model {connectedModel}{connectedVision ? ` · vision ${connectedVision}` : ''}</span>
            </div>
          </div>
        )}

        <div className="key-steps-head">
          <span className="kicker">Get a free key</span>
          <a
            className="btn btn-secondary btn-sm"
            href={SETUP_URL[provider]}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open {provider === 'gemini' ? 'Google AI Studio' : 'Groq Console'} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <ol className="key-steps">
          {STEPS[provider].map((step, index) => (
            <li key={step.title}>
              <span className="key-step-num" aria-hidden="true">{index + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <form className="key-form-fields" onSubmit={(event) => void handleSubmit(event)}>
          <label htmlFor={`key-input-${provider}`} className="field-label">
            {PROVIDER_NAME[provider]} API key
          </label>
          <div className="key-input-row">
            <div className="key-input-wrap">
              <KeyRound size={17} aria-hidden="true" />
              <input
                id={`key-input-${provider}`}
                data-testid="api-key-input"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(event) => {
                  setKeyInput(event.target.value);
                  if (status === 'error') {
                    setStatus('idle');
                    setMessage('');
                  }
                }}
                placeholder={connectedKey ? 'Paste a new key to replace it' : 'Paste your API key'}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                disabled={status === 'loading'}
              />
              <button
                type="button"
                className="key-eye"
                onClick={() => setShowKey((current) => !current)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
            <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? (
                <><span className="spinner spinner--sm" aria-hidden="true" /> Checking key…</>
              ) : (
                <><LockKeyhole size={16} aria-hidden="true" /> {connectedKey ? 'Test & replace key' : 'Test & save key'}</>
              )}
            </button>
          </div>
          {status === 'error' && message && (
            <p className="key-message key-message--error" role="alert">{message}</p>
          )}
          {status === 'success' && message && (
            <p className="key-message key-message--success" role="status">{message}</p>
          )}
        </form>

        <p className="key-privacy">
          <LockKeyhole size={14} aria-hidden="true" /> Your key is stored only in this browser&apos;s local storage. It
          is sent only to {provider === 'gemini' ? 'Google' : 'Groq'} when Parley asks for a reply. Never paste a paid
          or shared key — use a free-tier key without billing enabled.
        </p>

        {allowRemove && connectedKey && (
          <div className="key-remove">
            {confirmRemove ? (
              <div className="key-remove-confirm" role="alertdialog" aria-label="Confirm key removal">
                <span>Remove your {PROVIDER_NAME[provider]} key from this browser?</span>
                <div className="inline-actions">
                  <button type="button" className="btn btn-danger btn-sm" onClick={handleRemove}>
                    <Trash2 size={15} aria-hidden="true" /> Remove key
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmRemove(false)}>
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="text-btn text-btn--danger" onClick={() => setConfirmRemove(true)}>
                <Trash2 size={15} aria-hidden="true" /> Remove {PROVIDER_NAME[provider]} key
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
