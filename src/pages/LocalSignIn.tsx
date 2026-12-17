import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useApp } from '../context/AppContext';
import { GRADE_LEVELS, type GradeLevel } from '../data/subjects';
import type { Profile, ProfileRole } from '../lib/types';
import { firstName, initials } from '../lib/utils';

interface LocationState {
  from?: string;
}

function destinationFor(profile: Profile, from?: string): string {
  if (profile.role === 'guardian') {
    if (from && (from.startsWith('/app/session/') || from.startsWith('/app/progress'))) return from;
    return '/app/progress';
  }
  if (from && from.startsWith('/app')) return from;
  return '/app';
}

function roleLabel(profile: Profile): string {
  if (profile.role === 'guardian') return 'Guardian';
  return profile.grade ? `${profile.grade} student` : 'Student';
}

export default function LocalSignIn() {
  usePageMeta(
    'Sign in — local profiles, no email needed — Parley',
    'Open Parley with a local profile stored only in this browser. No email, no password, no Parley account server.',
  );

  const { profiles, activeProfile, createProfile, signIn, signOut } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [creating, setCreating] = useState(profiles.length === 0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState<ProfileRole>('student');
  const [grade, setGrade] = useState<GradeLevel>('Grade 9');
  const [pinCreate, setPinCreate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const finish = (profile: Profile) => {
    navigate(destinationFor(profile, state?.from), { replace: true });
  };

  const chooseProfile = async (profile: Profile) => {
    if (busy) return;
    setAuthError(null);
    if (profile.pinHash) {
      setSelectedId((current) => (current === profile.id ? null : profile.id));
      setPin('');
      return;
    }
    setBusy(true);
    const result = await signIn(profile.id);
    setBusy(false);
    if (result.ok) finish(profile);
    else setAuthError(result.error ?? 'That profile could not be opened.');
  };

  const unlockProfile = async (event: FormEvent, profile: Profile) => {
    event.preventDefault();
    if (busy) return;
    if (!pin.trim()) {
      setAuthError('Enter your PIN to open this profile.');
      return;
    }
    setBusy(true);
    const result = await signIn(profile.id, pin);
    setBusy(false);
    if (result.ok) {
      finish(profile);
    } else {
      setAuthError(result.error ?? 'That PIN is not right. Try again.');
    }
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (!cleanName) {
      setFormError('Add a name or nickname for this profile.');
      return;
    }
    const cleanPin = pinCreate.trim();
    if (cleanPin && !/^\d{4,8}$/.test(cleanPin)) {
      setFormError('Use 4 to 8 digits for a PIN, or leave the PIN blank.');
      return;
    }
    setBusy(true);
    try {
      const profile = await createProfile({
        name: cleanName,
        role,
        grade: role === 'student' ? grade : '',
        pin: cleanPin || undefined,
      });
      finish(profile);
    } catch {
      setFormError('That profile could not be created. This browser may block local storage or Web Crypto in private mode.');
      setBusy(false);
    }
  };

  const startSwitching = () => {
    signOut();
    setSelectedId(null);
    setPin('');
    setAuthError(null);
    setCreating(false);
    setFormError(null);
  };

  return (
    <section className="signin-page">
      <div className="container signin-grid">
        <div className="signin-copy">
          <Link to="/" className="back-home"><ChevronLeft size={16} aria-hidden="true" /> Back to home</Link>
          <span className="tag-pill">Local profiles · No email</span>
          <h1 className="page-title">Your tutor lives <span className="marker">in this browser.</span></h1>
          <p className="page-lede">
            No sign-up form, no email, no password reset. Make a profile stored on this device, and your sessions stay
            with you — not on a Parley server.
          </p>
          <ul className="signin-points">
            <li>
              <span className="icon-tile accent-blue"><UserRound size={19} aria-hidden="true" /></span>
              <div>
                <strong>Students and guardians, side by side.</strong>
                <p>A student profile starts sessions. A guardian profile on the same browser sees recaps, progress, and safety check-ins.</p>
              </div>
            </li>
            <li>
              <span className="icon-tile accent-yellow"><LockKeyhole size={19} aria-hidden="true" /></span>
              <div>
                <strong>An optional PIN for shared devices.</strong>
                <p>The PIN is stored only as a one-way hash. It keeps a sibling or classmate from opening your history — it is not bank-level security.</p>
              </div>
            </li>
            <li>
              <span className="icon-tile accent-green"><KeyRound size={19} aria-hidden="true" /></span>
              <div>
                <strong>Your AI key is per profile.</strong>
                <p>Each student profile connects its own free key, kept in this browser. A guardian profile never sees it.</p>
              </div>
            </li>
          </ul>
          <p className="soft-note">
            <ShieldCheck size={16} aria-hidden="true" /> No analytics, no data selling, no cloud sync. Clearing this
            browser&apos;s site data removes every local profile, session, and key.
          </p>
        </div>

        <div className="signin-card">
          {activeProfile ? (
            <div className="signedin-state">
              <span className="avatar avatar--xl">{initials(activeProfile.name)}</span>
              <span className="kicker">Signed in on this device</span>
              <h2 className="h2">Hi, {firstName(activeProfile.name)}.</h2>
              <p className="signedin-meta">
                {activeProfile.role === 'guardian' ? 'Guardian profile' : roleLabel(activeProfile)}
                <span> · {activeProfile.pinHash ? 'PIN protected' : 'No PIN'}</span>
              </p>
              <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => finish(activeProfile)}>
                Continue as {firstName(activeProfile.name)} <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-secondary btn-block" onClick={startSwitching}>
                Switch profile or sign out
              </button>
              <p className="signin-small">Switching signs this profile out on this browser. Nothing is deleted.</p>
            </div>
          ) : creating ? (
            <div>
              <div className="signin-card-head">
                <div>
                  <span className="kicker">New profile</span>
                  <h2 className="h2">Who is using Parley?</h2>
                </div>
                {profiles.length > 0 && (
                  <button type="button" className="text-btn" onClick={() => { setCreating(false); setFormError(null); }}>
                    Back to profiles
                  </button>
                )}
              </div>
              <form className="signin-form" onSubmit={(event) => void handleCreate(event)} noValidate>
                <div className="field">
                  <label htmlFor="profile-name" className="field-label">Name or nickname</label>
                  <input
                    id="profile-name"
                    className="input"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Dhiaan"
                    maxLength={40}
                    autoComplete="off"
                    autoFocus
                  />
                  <span className="field-help">Only the first name is used in greetings. It stays on this device.</span>
                </div>

                <div className="field">
                  <span className="field-label" id="role-label">This profile is for</span>
                  <div className="role-toggle" role="group" aria-labelledby="role-label">
                    <button
                      type="button"
                      className={`role-option ${role === 'student' ? 'is-active' : ''}`}
                      aria-pressed={role === 'student'}
                      onClick={() => setRole('student')}
                    >
                      <UserRound size={18} aria-hidden="true" />
                      <span><strong>Student</strong><small>Start tutoring sessions</small></span>
                    </button>
                    <button
                      type="button"
                      className={`role-option ${role === 'guardian' ? 'is-active' : ''}`}
                      aria-pressed={role === 'guardian'}
                      onClick={() => setRole('guardian')}
                    >
                      <Users size={18} aria-hidden="true" />
                      <span><strong>Guardian</strong><small>View progress &amp; recaps</small></span>
                    </button>
                  </div>
                </div>

                {role === 'student' ? (
                  <div className="field">
                    <label htmlFor="profile-grade" className="field-label">Grade level</label>
                    <select
                      id="profile-grade"
                      className="input select"
                      value={grade}
                      onChange={(event) => setGrade(event.target.value as GradeLevel)}
                    >
                      {GRADE_LEVELS.map((item) => (
                        <option key={item} value={item}>{item === 'Other' ? 'Other (tell Parley in a session)' : item}</option>
                      ))}
                    </select>
                    <span className="field-help">Parley adapts its vocabulary and pacing to this level.</span>
                  </div>
                ) : (
                  <p className="role-note">
                    A guardian profile can open recaps, progress, practice results, and safety check-ins from this
                    browser. It cannot start tutoring sessions or read API keys.
                  </p>
                )}

                <div className="field">
                  <label htmlFor="profile-pin" className="field-label">Optional PIN</label>
                  <input
                    id="profile-pin"
                    className="input"
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={pinCreate}
                    onChange={(event) => setPinCreate(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                    placeholder="4–8 digits (optional)"
                    autoComplete="new-password"
                  />
                  <span className="field-help">Leave blank to make this profile open with one click. A forgotten PIN cannot be recovered; delete the profile data instead.</span>
                </div>

                {formError && <p className="form-error" role="alert">{formError}</p>}

                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                  {busy ? <><span className="spinner spinner--sm" aria-hidden="true" /> Creating profile…</> : <>Create profile &amp; continue <ArrowRight size={18} aria-hidden="true" /></>}
                </button>
                <p className="signin-small">
                  <CheckCircle2 size={14} aria-hidden="true" /> Stored only in this browser. No email is ever asked for.
                </p>
              </form>
            </div>
          ) : (
            <div>
              <div className="signin-card-head">
                <div>
                  <span className="kicker">Profiles on this device</span>
                  <h2 className="h2">Pick up where you left off.</h2>
                </div>
              </div>
              <ul className="profile-pick-list">
                {profiles.map((profile) => {
                  const selected = selectedId === profile.id;
                  return (
                    <li key={profile.id}>
                      <button
                        type="button"
                        className={`profile-pick ${selected ? 'is-selected' : ''}`}
                        onClick={() => void chooseProfile(profile)}
                        aria-expanded={profile.pinHash ? selected : undefined}
                        disabled={busy}
                      >
                        <span className="avatar avatar--lg">{initials(profile.name)}</span>
                        <span className="profile-pick-text">
                          <strong>{profile.name}</strong>
                          <span>{roleLabel(profile)}</span>
                        </span>
                        {profile.pinHash ? <LockKeyhole size={17} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
                      </button>
                      {selected && profile.pinHash && (
                        <form className="pin-form" onSubmit={(event) => void unlockProfile(event, profile)}>
                          <label htmlFor={`pin-${profile.id}`} className="field-label">Enter PIN for {firstName(profile.name)}</label>
                          <div className="pin-row">
                            <input
                              id={`pin-${profile.id}`}
                              className="input"
                              type="password"
                              inputMode="numeric"
                              value={pin}
                              onChange={(event) => setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                              autoComplete="off"
                              autoFocus
                            />
                            <button type="submit" className="btn btn-primary" disabled={busy || !pin}>
                              {busy ? 'Checking…' : 'Unlock'}
                            </button>
                          </div>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
              {authError && <p className="form-error" role="alert">{authError}</p>}
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => { setCreating(true); setAuthError(null); setSelectedId(null); }}
              >
                Create a new profile
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
