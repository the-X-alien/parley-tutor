import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AudioLines,
  BookOpen,
  ChevronLeft,
  Clock,
  FileText,
  Flag,
  Hand,
  LifeBuoy,
  ListChecks,
  Mic,
  Paperclip,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { useVoiceTutor } from '../../hooks/useVoiceTutor';
import { WhiteboardCanvas } from '../../components/app/WhiteboardCanvas';
import { MaterialsPanel, type UploadTask } from '../../components/app/MaterialsPanel';
import { PracticePanel, type PracticeContext } from '../../components/app/PracticePanel';
import { RichText } from '../../components/RichText';
import {
  askTutor,
  buildFallbackSummary,
  friendlyAiError,
  isAbortError,
  makeSummary,
  summarizeSession,
  transcriptForSummary,
  type ModelImage,
} from '../../lib/ai';
import { CRISIS_RESPONSE, SAFETY_CHECKIN_NOTE, detectCrisis } from '../../lib/guards';
import { extractPdfText, formatRetrievedContext, prepareImage, retrieveRelevantChunks } from '../../lib/pdf';
import {
  deleteDoc,
  getDocs,
  getSession,
  hasAnyUsableKey,
  listSessions,
  putDoc,
  putSession,
} from '../../lib/storage';
import { boardTextSummary, commandFromStep, exportBoardSnapshot } from '../../lib/whiteboard';
import type {
  BoardCommand,
  PracticeSet,
  ProviderId,
  SafetyFlag,
  SessionSummary,
  StudyDoc,
  Turn,
  TurnAttachment,
  TutorSession,
} from '../../lib/types';
import { formatClock, truncate, uid } from '../../lib/utils';

type WorkspaceView = 'talk' | 'board' | 'materials' | 'practice';
type WorkbenchTab = 'board' | 'materials' | 'practice';
type ChatError = { message: string; retryText: string; retrySource: 'typed' | 'voice' };

function providerLabel(provider?: ProviderId): string {
  if (provider === 'gemini') return 'Gemini';
  if (provider === 'groq') return 'Groq';
  return 'AI';
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable ||
    target.getAttribute('role') === 'combobox'
  );
}

function isBoardVisibleNow(tab: WorkbenchTab, view: WorkspaceView): boolean {
  if (tab !== 'board') return false;
  if (view !== 'talk') return true;
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 981px)').matches;
}

export default function TutorPage() {
  usePageMeta(
    'Tutoring session — Parley',
    'Work one question at a time with Parley: talk out loud or type, draw on the shared whiteboard, and get a recap at the end.',
  );

  const { activeProfile, keys, settings, updateSettings } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');

  const [session, setSession] = useState<TutorSession | null>(null);
  const sessionRef = useRef<TutorSession | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'missing' | 'error' | 'ended'>('loading');
  const [docs, setDocs] = useState<StudyDoc[]>([]);
  const docsRef = useRef<StudyDoc[]>([]);
  docsRef.current = docs;

  const [thinking, setThinking] = useState(false);
  const thinkingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const [input, setInput] = useState('');
  const [chatError, setChatError] = useState<ChatError | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [docError, setDocError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [mobileView, setMobileView] = useState<WorkspaceView>('talk');
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>('board');
  const [boardNotice, setBoardNotice] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const undoStackRef = useRef<BoardCommand[][]>([]);

  const [elapsed, setElapsed] = useState(0);
  const baseSecondsRef = useRef(0);
  const mountTimeRef = useRef(Date.now());

  const [endOpen, setEndOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composerFileRef = useRef<HTMLInputElement>(null);
  const endDialogRef = useRef<HTMLDivElement>(null);
  const handleSendRef = useRef<(text: string, opts?: { source?: 'typed' | 'voice' | 'retry' }) => Promise<void>>(
    async () => undefined,
  );

  const saveSession = useCallback(async (next: TutorSession): Promise<boolean> => {
    const withMeta: TutorSession = {
      ...next,
      updatedAt: Date.now(),
      activeSeconds: baseSecondsRef.current + Math.floor((Date.now() - mountTimeRef.current) / 1000),
    };
    sessionRef.current = withMeta;
    setSession(withMeta);
    try {
      await putSession(withMeta);
      setStorageError(null);
      return true;
    } catch {
      setStorageError(
        'This browser could not save your session. It is still open here — check storage space or turn off private mode.',
      );
      return false;
    }
  }, []);

  // ---------- Load the session and its uploads ----------
  useEffect(() => {
    let cancelled = false;
    if (!sessionId || !activeProfile || activeProfile.role !== 'student') return;
    setLoadState('loading');
    (async () => {
      try {
        const loaded = await getSession(sessionId);
        if (cancelled) return;
        if (!loaded || loaded.profileId !== activeProfile.id) {
          setLoadState('missing');
          return;
        }
        if (loaded.status === 'ended') {
          setLoadState('ended');
          return;
        }
        const loadedDocs = await getDocs(loaded.uploadIds).catch(() => [] as StudyDoc[]);
        if (cancelled) return;
        sessionRef.current = loaded;
        setSession(loaded);
        setDocs(loadedDocs);
        undoStackRef.current = [];
        setCanUndo(false);
        baseSecondsRef.current = loaded.activeSeconds || 0;
        mountTimeRef.current = Date.now();
        setElapsed(baseSecondsRef.current);
        setLoadState('ready');
      } catch {
        if (!cancelled) setLoadState('error');
      }
    })();
    return () => {
      cancelled = true;
      try {
        abortRef.current?.abort();
      } catch {
        // ignore abort errors on unmount
      }
    };
  }, [sessionId, activeProfile]);

  // ---------- Timer ----------
  useEffect(() => {
    if (loadState !== 'ready') return;
    const tick = () => {
      setElapsed(baseSecondsRef.current + Math.floor((Date.now() - mountTimeRef.current) / 1000));
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [loadState]);

  // ---------- Composer + transcript behavior ----------
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [session?.turns.length, thinking, chatError]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [input]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const cancelThinking = useCallback(() => {
    const controller = abortRef.current;
    abortRef.current = null;
    if (controller) {
      try {
        controller.abort();
      } catch {
        // ignore
      }
    }
    thinkingRef.current = false;
    setThinking(false);
  }, []);

  const voice = useVoiceTutor({
    settings,
    thinkingRef,
    onSubmit: (text) => {
      void handleSendRef.current(text, { source: 'voice' });
    },
    onAbortThinking: cancelThinking,
  });
  const {
    recognitionSupported,
    ttsSupported,
    handsFreeActive,
    isListening,
    isSpeaking,
    interim,
    error: voiceError,
    clearError: clearVoiceError,
    startPushToTalk,
    stopPushToTalk,
    setHandsFree,
    resumeHandsFree,
    stopSpeaking,
    speak,
  } = voice;

  const voiceStateRef = useRef({ recognitionSupported: false, isSpeaking: false });
  voiceStateRef.current = { recognitionSupported, isSpeaking };

  // Space to talk (when not typing), Escape to stop speech, Escape to close the recap dialog.
  useEffect(() => {
    if (loadState !== 'ready') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (endOpen) {
        if (event.key === 'Escape' && !ending) setEndOpen(false);
        return;
      }
      if (event.key === 'Escape') {
        if (voiceStateRef.current.isSpeaking) stopSpeaking();
        return;
      }
      if (event.code !== 'Space' || event.repeat) return;
      if (isTypingTarget(event.target)) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest('button, a, [role="button"], summary')) return;
      if (settings.inputMode !== 'push' || !voiceStateRef.current.recognitionSupported) return;
      event.preventDefault();
      startPushToTalk();
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') stopPushToTalk();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [loadState, endOpen, ending, settings.inputMode, startPushToTalk, stopPushToTalk, stopSpeaking]);

  const pushUndo = (board: BoardCommand[]) => {
    const stack = undoStackRef.current;
    stack.push(board);
    if (stack.length > 30) stack.shift();
    setCanUndo(true);
  };

  const applyBoardChange = (nextBoard: BoardCommand[], push = true) => {
    const base = sessionRef.current;
    if (!base) return;
    if (push) pushUndo(base.board);
    const snapshot = exportBoardSnapshot(nextBoard);
    void saveSession({ ...base, board: nextBoard, ...(snapshot ? { snapshot } : {}) });
  };

  const handleUndo = () => {
    const base = sessionRef.current;
    if (!base) return;
    const previous = undoStackRef.current.pop();
    if (!previous) {
      setCanUndo(false);
      return;
    }
    setCanUndo(undoStackRef.current.length > 0);
    const snapshot = exportBoardSnapshot(previous);
    void saveSession({ ...base, board: previous, ...(snapshot ? { snapshot } : {}) });
  };

  const handleClearBoard = () => {
    const base = sessionRef.current;
    if (!base || base.board.length === 0) return;
    applyBoardChange([]);
  };

  // ---------- Ask the tutor ----------
  async function handleSend(
    rawText: string,
    opts: { source?: 'typed' | 'voice' | 'retry' } = {},
  ) {
    const text = rawText.replace(/\s+/g, ' ').trim();
    if (!text || thinkingRef.current) return;
    const current = sessionRef.current;
    const profile = activeProfile;
    const currentKeys = keys;
    if (!current || current.status !== 'active' || !profile || !currentKeys || !hasAnyUsableKey(currentKeys)) {
      return;
    }
    setChatError(null);
    if (opts.source !== 'retry') setInput('');

    const now = Date.now();
    const userTurn: Turn = { id: uid('turn'), role: 'user', text, createdAt: now };
    const optimistic: TutorSession = { ...current, turns: [...current.turns, userTurn] };
    sessionRef.current = optimistic;
    setSession(optimistic);

    // Local safety pause: this message never reaches the AI provider.
    if (detectCrisis(text)) {
      const safetyTurn: Turn = {
        id: uid('turn'),
        role: 'safety',
        text: CRISIS_RESPONSE,
        createdAt: now + 1,
      };
      const safetyFlag: SafetyFlag = {
        id: uid('flag'),
        kind: 'crisis',
        createdAt: now,
        message: SAFETY_CHECKIN_NOTE,
      };
      const next: TutorSession = {
        ...optimistic,
        turns: [...optimistic.turns, safetyTurn],
        safetyFlags: [...optimistic.safetyFlags, safetyFlag],
      };
      if (isSpeaking) stopSpeaking();
      setHandsFree(false);
      await saveSession(next);
      setMobileView('talk');
      return;
    }

    thinkingRef.current = true;
    setThinking(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const sessionDocs = docsRef.current.filter(
        (doc) => current.uploadIds.includes(doc.id) || optimistic.uploadIds.includes(doc.id),
      );
      const query = [text, current.subject, current.goal].filter(Boolean).join(' ');
      const chunks = retrieveRelevantChunks(sessionDocs, query, 5);
      const materialContext = formatRetrievedContext(chunks);
      const imageDocs = sessionDocs.filter((doc) => doc.kind === 'image' && doc.dataUrl).slice(-2);
      const images: ModelImage[] = imageDocs.map((doc) => ({
        mime: doc.mime,
        dataUrl: doc.dataUrl as string,
      }));

      const usedDocIds = new Set<string>([
        ...chunks.map((chunk) => chunk.docId),
        ...imageDocs.map((doc) => doc.id),
      ]);
      const attachments: TurnAttachment[] = sessionDocs
        .filter((doc) => usedDocIds.has(doc.id))
        .map((doc) => ({ docId: doc.id, name: doc.name, kind: doc.kind }));

      let base = sessionRef.current ?? optimistic;
      if (attachments.length > 0) {
        base = {
          ...base,
          turns: base.turns.map((turn) => (turn.id === userTurn.id ? { ...turn, attachments } : turn)),
        };
        sessionRef.current = base;
        setSession(base);
      }

      let previousRecaps: string[] = [];
      try {
        const history = await listSessions(profile.id);
        previousRecaps = history
          .filter((item) => item.id !== current.id && item.status === 'ended' && item.summary)
          .slice(0, 3)
          .map(
            (item) =>
              `${item.subject}: ${item.summary?.summary ?? ''} Next: ${(item.summary?.nextSteps ?? []).join('; ')}`,
          );
      } catch {
        // Recent recaps are optional context.
      }

      if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');

      const result = await askTutor({
        keys: currentKeys,
        subject: current.subject,
        grade: current.grade,
        goal: current.goal,
        turns: current.turns,
        userText: text,
        materialContext,
        images,
        previousRecaps,
        boardText: boardTextSummary(base.board),
        boardCount: base.board.length,
        signal: controller.signal,
      });

      if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');

      const reply = result.data;
      const turnId = uid('tutor');
      const newSteps = reply.steps.map((step, index) => commandFromStep(step, index, turnId));
      const latest = sessionRef.current ?? base;

      let nextBoard = latest.board;
      let boardChanged = false;
      if (reply.boardClear) {
        nextBoard = newSteps;
        boardChanged = true;
      } else if (newSteps.length > 0) {
        nextBoard = [...latest.board, ...newSteps];
        boardChanged = true;
      }
      if (boardChanged) pushUndo(latest.board);

      const tutorTurn: Turn = {
        id: turnId,
        role: 'tutor',
        text: reply.say,
        raw: reply.raw,
        createdAt: Date.now(),
        provider: result.provider,
        ...(result.fallbackFrom ? { fallbackFrom: result.fallbackFrom } : {}),
      };

      let next: TutorSession = {
        ...latest,
        turns: [...latest.turns, tutorTurn],
        board: nextBoard,
        providerUsed: result.provider,
      };
      if (boardChanged) {
        const snapshot = exportBoardSnapshot(nextBoard);
        if (snapshot) next = { ...next, snapshot };
      }

      await saveSession(next);
      if (abortRef.current === controller) {
        abortRef.current = null;
        thinkingRef.current = false;
        setThinking(false);
        setInput('');

        if ((newSteps.length > 0 || reply.boardClear) && !isBoardVisibleNow(workbenchTab, mobileView)) {
          setBoardNotice(true);
        }

        if (settings.autoSpeak) {
          speak(reply.say);
        } else {
          resumeHandsFree();
        }
      }
    } catch (error) {
      if (abortRef.current === controller) {
        abortRef.current = null;
        thinkingRef.current = false;
        setThinking(false);
      }
      const latest = sessionRef.current ?? optimistic;
      const reverted: TutorSession = {
        ...latest,
        turns: latest.turns.filter((turn) => turn.id !== userTurn.id),
      };
      sessionRef.current = reverted;
      setSession(reverted);
      if (controller.signal.aborted || isAbortError(error)) {
        if ((opts.source ?? 'typed') === 'typed') setInput(text);
        void saveSession(reverted);
        return;
      }
      void saveSession(reverted);
      const retrySource = opts.source === 'voice' ? 'voice' : 'typed';
      setChatError({ message: friendlyAiError(error), retryText: text, retrySource });
      resumeHandsFree();
    }
  }
  handleSendRef.current = handleSend;

  // ---------- Uploads ----------
  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const profile = activeProfile;
    const startingSession = sessionRef.current;
    if (list.length === 0 || !profile || !startingSession) return;
    setDocError(null);

    for (const file of list) {
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      const isImage = file.type.startsWith('image/');
      if (!isPdf && !isImage) {
        setDocError(`“${file.name}” is not a PDF or image. Parley can read PDFs and image files only.`);
        continue;
      }
      if (isPdf && file.size > 80 * 1024 * 1024) {
        setDocError(`“${file.name}” is larger than 80 MB. Split it into chapters and upload one at a time.`);
        continue;
      }
      if (isImage && file.size > 12 * 1024 * 1024) {
        setDocError(`“${file.name}” is larger than 12 MB. Resize the photo and try again.`);
        continue;
      }
      const taskId = uid('task');
      const docId = uid('doc');
      const kind: 'pdf' | 'image' = isPdf ? 'pdf' : 'image';
      setUploadTasks((prev) => [
        ...prev,
        { id: taskId, name: file.name, kind, status: 'working', detail: isPdf ? 'Opening PDF…' : 'Preparing image…' },
      ]);
      try {
        let doc: StudyDoc;
        let note: string;
        if (isPdf) {
          const result = await extractPdfText(file, docId, (page, total) => {
            setUploadTasks((prev) =>
              prev.map((task) =>
                task.id === taskId
                  ? { ...task, detail: page === 0 ? `Reading ${total} pages…` : `Reading page ${page} of ${total}…` }
                  : task,
              ),
            );
          });
          if (result.chunks.length === 0) {
            throw new Error(
              'No selectable text was found in this PDF. It is probably a scan. Upload a photo or screenshot of the pages instead.',
            );
          }
          doc = {
            id: docId,
            profileId: profile.id,
            sessionId: startingSession.id,
            name: file.name,
            kind: 'pdf',
            mime: 'application/pdf',
            size: file.size,
            createdAt: Date.now(),
            pageCount: result.pageCount,
            chunkCount: result.chunks.length,
            chunks: result.chunks,
            blankPages: result.blankPages,
          };
          note = `Added ${file.name} — ${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}, ${result.chunks.length} searchable ${result.chunks.length === 1 ? 'passage' : 'passages'}. Parley will pull the parts that match your question.`;
        } else {
          const processed = await prepareImage(file);
          doc = {
            id: docId,
            profileId: profile.id,
            sessionId: startingSession.id,
            name: file.name,
            kind: 'image',
            mime: processed.mime,
            size: file.size,
            createdAt: Date.now(),
            dataUrl: processed.dataUrl,
          };
          note = `Added ${file.name}. It will be sent with your next message when the selected model supports images.`;
        }
        const latest = sessionRef.current;
        if (!latest || latest.status !== 'active') {
          throw new Error('This session ended before the file finished loading. Upload it in a new session.');
        }
        await putDoc(doc);
        await saveSession({ ...latest, uploadIds: Array.from(new Set([...latest.uploadIds, doc.id])) });
        setDocs((prev) => [...prev.filter((item) => item.id !== doc.id), doc]);
        setUploadTasks((prev) => prev.filter((task) => task.id !== taskId));
        setNotice(note);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'That file could not be uploaded.';
        setUploadTasks((prev) =>
          prev.map((task) => (task.id === taskId ? { ...task, status: 'error', detail: message } : task)),
        );
        setDocError(message);
      }
    }
  }

  async function handleRemoveDoc(docId: string) {
    const base = sessionRef.current;
    if (!base) return;
    const next = { ...base, uploadIds: base.uploadIds.filter((id) => id !== docId) };
    await saveSession(next);
    setDocs((prev) => prev.filter((doc) => doc.id !== docId));
    try {
      await deleteDoc(docId);
    } catch {
      // The session no longer references it even if cleanup fails.
    }
    setNotice('Removed the file from this session.');
  }

  function addPracticeSet(set: PracticeSet) {
    const base = sessionRef.current;
    if (!base) return;
    void saveSession({ ...base, practiceSets: [...base.practiceSets, set] });
  }

  function updatePracticeSet(updated: PracticeSet) {
    const base = sessionRef.current;
    if (!base) return;
    void saveSession({
      ...base,
      practiceSets: base.practiceSets.map((set) => (set.id === updated.id ? updated : set)),
    });
  }

  function getPracticeContext(): PracticeContext {
    const base = sessionRef.current;
    const recentTurns = base ? base.turns.slice(-12) : [];
    const transcript = transcriptForSummary(recentTurns);
    const goal = base?.goal ?? '';
    const docsNow = docsRef.current.filter((doc) => base?.uploadIds.includes(doc.id));
    const query = [goal, transcript.split('\n').slice(-4).join(' '), base?.subject ?? ''].join(' ');
    const chunks = retrieveRelevantChunks(docsNow, query, 3);
    return { transcript, goal, materialContext: formatRetrievedContext(chunks) };
  }

  // ---------- Voice controls ----------
  function changeMode(mode: 'push' | 'hands-free') {
    if (mode === 'hands-free' && !recognitionSupported) return;
    updateSettings({ inputMode: mode });
    if (mode === 'hands-free') setHandsFree(true);
    else setHandsFree(false);
  }

  function toggleHandsFree() {
    if (!recognitionSupported) return;
    if (thinkingRef.current || isSpeaking) {
      cancelThinking();
      if (isSpeaking) stopSpeaking();
      setHandsFree(true);
      return;
    }
    setHandsFree(!handsFreeActive);
  }

  function handleMicPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    startPushToTalk();
  }

  function handleMicPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    stopPushToTalk();
  }

  function handleMicKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (!recognitionSupported) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (event.repeat) return;
      startPushToTalk();
    }
  }

  function handleMicKeyUp(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      stopPushToTalk();
    }
  }

  // ---------- Guards before the workspace can render ----------
  if (!activeProfile) {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{ from: sessionId ? `/app/tutor?session=${encodeURIComponent(sessionId)}` : '/app' }}
      />
    );
  }
  if (activeProfile.role !== 'student') return <Navigate to="/app/progress" replace />;
  if (!sessionId) return <Navigate to="/app" replace />;
  if (!keys || !hasAnyUsableKey(keys)) return <Navigate to="/app" replace />;
  if (loadState === 'ended') {
    return <Navigate to={`/app/session/${encodeURIComponent(sessionId)}`} replace />;
  }
  if (loadState === 'loading' || (loadState === 'ready' && !session)) {
    return (
      <div className="app-page">
        <div className="container">
          <div className="empty-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <h1 className="h2">Opening your session…</h1>
            <p>Getting your whiteboard, uploads, and conversation from this browser.</p>
          </div>
        </div>
      </div>
    );
  }
  if (loadState === 'missing' || loadState === 'error' || !session) {
    return (
      <div className="app-page">
        <div className="container">
          <div className="empty-state">
            <span className="icon-tile accent-blue"><BookOpen size={26} aria-hidden="true" /></span>
            <h1 className="h2">
              {loadState === 'missing' ? 'This session isn’t available.' : 'This session could not be opened.'}
            </h1>
            <p>
              {loadState === 'missing'
                ? 'It may have been deleted, or it belongs to another profile on this browser.'
                : 'Local browser storage did not answer. Reload the page, or head back to your desk.'}
            </p>
            <div className="inline-actions">
              <Link to="/app" className="btn btn-primary">Back to your desk</Link>
              <Link to="/app/history" className="btn btn-secondary">Open history</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const effectiveMode: 'push' | 'hands-free' = recognitionSupported ? settings.inputMode : 'push';
  const sessionBusy = thinking || isSpeaking;

  // ---------- End-of-session flow (uses the narrowed keys + profile) ----------
  function openEndDialog() {
    if (thinkingRef.current) cancelThinking();
    if (isSpeaking) stopSpeaking();
    setHandsFree(false);
    setEndError(null);
    setEndOpen(true);
    window.setTimeout(() => endDialogRef.current?.focus(), 0);
  }

  async function endSession() {
    if (ending) return;
    const base = sessionRef.current;
    if (!base) {
      setEndOpen(false);
      return;
    }
    setEnding(true);
    setEndError(null);
    try {
      const snapshot = exportBoardSnapshot(base.board) ?? base.snapshot;
      const hasUserTurn = base.turns.some((turn) => turn.role === 'user');
      let summary: SessionSummary;
      let summaryFailed = false;
      if (!hasUserTurn) {
        summary = makeSummary(
          buildFallbackSummary({
            subject: base.subject,
            goal: base.goal,
            turns: base.turns,
            practiceSets: base.practiceSets,
          }),
          false,
        );
      } else {
        try {
          const keySet = keys;
          if (!keySet || !hasAnyUsableKey(keySet)) {
            throw new Error('No usable AI key is connected.');
          }
          const practiceSummary = base.practiceSets
            .flatMap((set) =>
              set.problems.map(
                (problem) =>
                  `${problem.skill}: ${problem.attempts.some((attempt) => attempt.correct) ? 'solved' : 'not solved yet'} (${problem.attempts.length} ${problem.attempts.length === 1 ? 'try' : 'tries'})`,
              ),
            )
            .join('; ');
          const result = await summarizeSession({
            keys: keySet,
            subject: base.subject,
            grade: base.grade,
            goal: base.goal,
            transcript: transcriptForSummary(base.turns),
            practiceSummary,
          });
          summary = makeSummary(result.data, true);
        } catch {
          summary = makeSummary(
            buildFallbackSummary({
              subject: base.subject,
              goal: base.goal,
              turns: base.turns,
              practiceSets: base.practiceSets,
            }),
            false,
          );
          summaryFailed = true;
        }
      }

      const ended: TutorSession = {
        ...base,
        status: 'ended',
        endedAt: Date.now(),
        title: summary.title || base.title,
        summary,
        summaryError: summaryFailed,
        ...(snapshot ? { snapshot } : {}),
      };
      const ok = await saveSession(ended);
      if (!ok) {
        setEndError(
          'Could not save this session in your browser. Free up some storage or turn off private mode, then try again.',
        );
        setEnding(false);
        return;
      }
      setEnding(false);
      setEndOpen(false);
      navigate(`/app/session/${encodeURIComponent(ended.id)}`, { replace: true });
    } catch (error) {
      setEndError(friendlyAiError(error));
      setEnding(false);
    }
  }

  // ---------- Derived UI state ----------
  const turns = session.turns;
  const hasTurns = turns.length > 0;
  const practiceCount = session.practiceSets.length;
  const workingTasks = uploadTasks.filter((task) => task.status === 'working');
  const errorTasks = uploadTasks.filter((task) => task.status === 'error');
  const providerName = providerLabel(session.providerUsed);

  let voiceStatus: string;
  if (!recognitionSupported) {
    voiceStatus = 'Voice input isn’t supported in this browser. Type below — everything else still works.';
  } else if (voiceError) {
    voiceStatus = voiceError;
  } else if (thinking) {
    voiceStatus = 'Parley is thinking…';
  } else if (isSpeaking && effectiveMode === 'hands-free') {
    voiceStatus = 'Parley is talking. Speak to interrupt, or press Stop reading.';
  } else if (isSpeaking) {
    voiceStatus = 'Parley is talking. Hold the mic (or Space) to interrupt.';
  } else if (effectiveMode === 'hands-free') {
    voiceStatus = isListening
      ? 'Listening — speak naturally, then pause when you’re done.'
      : handsFreeActive
        ? 'Hands-free is on. Waiting for the next turn…'
        : 'Tap the mic to start hands-free. Parley listens, replies out loud, then listens again.';
  } else if (isListening) {
    voiceStatus = 'Listening… let go when you finish your question.';
  } else {
    voiceStatus = 'Hold the mic button to talk. Release to send.';
  }

  let micAria = 'Hold to talk';
  if (!recognitionSupported) {
    micAria = 'Voice input not supported in this browser';
  } else if (effectiveMode === 'hands-free') {
    micAria = handsFreeActive
      ? sessionBusy
        ? 'Interrupt and listen hands-free'
        : 'Turn hands-free off'
      : sessionBusy
        ? 'Interrupt and start hands-free listening'
        : 'Start hands-free listening';
  } else {
    micAria = sessionBusy ? 'Hold to interrupt and talk' : isListening ? 'Listening — release to send' : 'Hold to talk';
  }

  function setMobileTab(view: WorkspaceView) {
    setMobileView(view);
    if (view !== 'talk') setWorkbenchTab(view);
    if (view === 'board') setBoardNotice(false);
  }

  function openWorkbenchTab(tab: WorkbenchTab) {
    setWorkbenchTab(tab);
    if (tab === 'board') setBoardNotice(false);
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (thinking) return;
    void handleSend(input, { source: 'typed' });
  };

  const handleTextareaKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!thinking && input.trim()) void handleSend(input, { source: 'typed' });
    }
  };

  const applyStarter = (text: string) => {
    setChatError(null);
    setInput(text);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };

  return (
    <div className="app-page tutor-page">
      <div className="container tutor-container">
        <header className="tutor-head">
          <div className="tutor-head-main">
            <Link to="/app" className="btn btn-ghost btn-sm tutor-back">
              <ChevronLeft size={17} aria-hidden="true" /> Desk
            </Link>
            <div className="tutor-title">
              <div className="tutor-title-chips">
                <span className="chip chip--blue">{session.subject}</span>
                <span className="chip chip--plain">{session.grade}</span>
                {providerName && <span className="chip chip--plain provider-chip">{providerName}</span>}
              </div>
              <h1 className="tutor-h1">{session.title}</h1>
              {session.goal && <p className="tutor-goal">Goal: {session.goal}</p>}
            </div>
          </div>
          <div className="tutor-head-actions">
            <span className="timer-chip" title="Time in this session">
              <Clock size={15} aria-hidden="true" /> {formatClock(elapsed)}
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={openEndDialog}>
              <Flag size={15} aria-hidden="true" /> End session
            </button>
          </div>
        </header>

        {storageError && (
          <div className="inline-error" role="alert"><span>{storageError}</span></div>
        )}

        <div className="mobile-workspace-tabs" role="tablist" aria-label="Session workspace">
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'talk'}
            className={`mobile-ws-tab ${mobileView === 'talk' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('talk')}
          >
            <Mic size={15} aria-hidden="true" /> Talk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'board'}
            className={`mobile-ws-tab ${mobileView === 'board' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('board')}
          >
            <span className="mobile-ws-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
              {boardNotice && <i className="notify-dot" aria-hidden="true" />}
            </span>
            Board
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'materials'}
            className={`mobile-ws-tab ${mobileView === 'materials' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('materials')}
          >
            <FileText size={15} aria-hidden="true" /> Files{docs.length > 0 ? ` (${docs.length})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'practice'}
            className={`mobile-ws-tab ${mobileView === 'practice' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('practice')}
          >
            <ListChecks size={15} aria-hidden="true" /> Practice{practiceCount > 0 ? ` (${practiceCount})` : ''}
          </button>
        </div>

        <div className="tutor-grid" data-mobile-view={mobileView}>
          <section className="chat-panel" aria-label="Conversation">
            <div className="chat-scroll" ref={chatScrollRef}>
              {!hasTurns && !thinking && (
                <div className="chat-empty">
                  <span className="chat-empty-mark" aria-hidden="true"><BookOpen size={26} /></span>
                  <h2 className="h2">What are you working on?</h2>
                  <p>
                    Start with the problem, a page number, or the part that makes no sense. Parley will ask the next
                    question — not hand you the answer.
                  </p>
                  <div className="chat-starters">
                    <button
                      type="button"
                      className="starter-btn"
                      onClick={() => applyStarter('I have a problem I’m stuck on. Let me describe it: ')}
                    >
                      I have a problem I&apos;m stuck on.
                    </button>
                    <button
                      type="button"
                      className="starter-btn"
                      onClick={() => applyStarter(`I don’t know where to start with ${session.subject}. Can you ask me one question to find out what I understand?`)}
                    >
                      I don&apos;t know where to start with {session.subject}.
                    </button>
                    <button
                      type="button"
                      className="starter-btn"
                      onClick={() => applyStarter(`I want to understand a topic in ${session.subject}. Ask me what I already know first.`)}
                    >
                      I want to understand a topic from scratch.
                    </button>
                    {docs.length > 0 && (
                      <button
                        type="button"
                        className="starter-btn"
                        onClick={() => applyStarter('I uploaded a file. Ask me what I notice in it, then help me work through the part I don’t understand.')}
                      >
                        Help me use what I uploaded.
                      </button>
                    )}
                  </div>
                  <p className="chat-empty-hint">
                    Tap a starter to put it in the box, then edit it or send. Nothing is sent until you press send.
                  </p>
                </div>
              )}

              {turns.map((turn) => {
                if (turn.role === 'user') {
                  return (
                    <div key={turn.id} className="msg msg-user">
                      <div className="msg-bubble">{turn.text}</div>
                      {turn.attachments && turn.attachments.length > 0 && (
                        <div className="msg-attachments" aria-label="Files used for this message">
                          {turn.attachments.map((attachment) => (
                            <span key={attachment.docId} className="attachment-chip">
                              <FileText size={12} aria-hidden="true" /> {truncate(attachment.name, 30)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                if (turn.role === 'safety') {
                  return (
                    <div key={turn.id} className="msg msg-safety" role="alert">
                      <div className="safety-card">
                        <div className="safety-card-head">
                          <span className="safety-card-icon" aria-hidden="true"><LifeBuoy size={22} /></span>
                          <div>
                            <span className="kicker">A pause for safety</span>
                            <h3 className="h3">You deserve support from a real person.</h3>
                          </div>
                        </div>
                        {turn.text.split('\n\n').map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                        <div className="safety-card-actions">
                          <a
                            className="btn btn-secondary btn-sm"
                            href="https://988lifeline.org/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Open 988lifeline.org
                          </a>
                          <span>In the US, call or text 988. Immediate danger: call 911.</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={turn.id} className="msg msg-tutor">
                    <span className="msg-avatar" aria-hidden="true">P</span>
                    <div className="msg-tutor-body">
                      <div className="msg-tutor-bubble">
                        <RichText text={turn.text} />
                      </div>
                      <div className="msg-meta">
                        <span className="msg-provider">
                          {turn.provider
                            ? turn.fallbackFrom
                              ? `${providerLabel(turn.fallbackFrom)} was busy — ${providerLabel(turn.provider)} replied`
                              : `${providerLabel(turn.provider)} · Parley`
                            : 'Parley'}
                        </span>
                        {ttsSupported && (
                          <button
                            type="button"
                            className="msg-action"
                            onClick={() => speak(turn.text)}
                            aria-label="Read this reply aloud"
                          >
                            <Volume2 size={14} aria-hidden="true" /> Read aloud
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {thinking && (
                <div className="msg msg-tutor msg-thinking" role="status">
                  <span className="msg-avatar" aria-hidden="true">P</span>
                  <div className="msg-tutor-body">
                    <div className="msg-tutor-bubble typing-bubble">
                      <span className="typing-dots" aria-hidden="true"><i /><i /><i /></span>
                      <span>Parley is thinking…</span>
                      <button
                        type="button"
                        className="msg-action"
                        onClick={() => {
                          cancelThinking();
                          resumeHandsFree();
                        }}
                      >
                        Stop
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {chatError && (
                <div className="chat-error" role="alert">
                  <AlertCircle size={20} aria-hidden="true" />
                  <div>
                    <strong>Parley couldn&apos;t reply.</strong>
                    <p>{chatError.message}</p>
                    <div className="chat-error-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          const failed = chatError;
                          setChatError(null);
                          void handleSendRef.current(failed.retryText, { source: failed.retrySource });
                        }}
                      >
                        Try again
                      </button>
                      <button type="button" className="text-btn" onClick={() => setChatError(null)}>
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="composer-zone">
              <div className="sr-only" aria-live="polite">
                {thinking ? 'Parley is thinking.' : isSpeaking ? 'Parley is speaking.' : isListening ? 'Listening.' : ''}
              </div>

              {(notice || workingTasks.length > 0 || docError) && (
                <div className="composer-notices" aria-live="polite">
                  {notice && (
                    <div className="composer-note">
                      <span>{notice}</span>
                      <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss note"><X size={14} aria-hidden="true" /></button>
                    </div>
                  )}
                  {workingTasks.map((task) => (
                    <div key={task.id} className="composer-task">
                      <span className="spinner spinner--sm" aria-hidden="true" />
                      <span>{task.name}: {task.detail}</span>
                    </div>
                  ))}
                  {docError && (
                    <div className="composer-error" role="alert">
                      <span>{docError}</span>
                      <button type="button" onClick={() => setDocError(null)} aria-label="Dismiss upload error"><X size={14} aria-hidden="true" /></button>
                    </div>
                  )}
                  {errorTasks.length > 0 && !docError && (
                    <div className="composer-error">
                      <span>{errorTasks[errorTasks.length - 1].detail}</span>
                    </div>
                  )}
                </div>
              )}

              {interim && (
                <div className="voice-interim" aria-live="polite">
                  <span>Hearing:</span> “{interim}”
                </div>
              )}

              <div className={`voice-bar ${voiceError ? 'has-error' : ''}`.trim()}>
                <div className="voice-modes" role="group" aria-label="Voice mode">
                  <button
                    type="button"
                    className={`voice-mode ${effectiveMode === 'push' ? 'is-active' : ''}`}
                    aria-pressed={effectiveMode === 'push'}
                    disabled={!recognitionSupported}
                    onClick={() => changeMode('push')}
                  >
                    <Hand size={14} aria-hidden="true" /> Push to talk
                  </button>
                  <button
                    type="button"
                    className={`voice-mode ${effectiveMode === 'hands-free' ? 'is-active' : ''}`}
                    aria-pressed={effectiveMode === 'hands-free'}
                    disabled={!recognitionSupported}
                    onClick={() => changeMode('hands-free')}
                  >
                    <AudioLines size={14} aria-hidden="true" /> Hands-free
                  </button>
                </div>
                <p className={`voice-status ${voiceError ? 'voice-status--error' : ''}`.trim()} role={voiceError ? 'alert' : 'status'}>
                  {isListening && <span className="listening-dot" aria-hidden="true" />}
                  {voiceStatus}
                  {voiceError && (
                    <button type="button" className="voice-dismiss" onClick={clearVoiceError} aria-label="Dismiss voice message">
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </p>
                {isSpeaking && (
                  <button type="button" className="btn btn-ghost btn-sm voice-stop-btn" onClick={stopSpeaking}>
                    <Square size={13} aria-hidden="true" /> Stop reading
                  </button>
                )}
              </div>

              <form className="composer-form" onSubmit={handleSubmit}>
                <div className="composer-box">
                  <label htmlFor="tutor-input" className="sr-only">Message Parley</label>
                  <textarea
                    id="tutor-input"
                    ref={textareaRef}
                    data-testid="composer-input"
                    className="composer-input"
                    rows={1}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    placeholder={`Ask about ${session.subject}, or say what you notice…`}
                    maxLength={3000}
                    disabled={ending}
                  />
                  <div className="composer-tools">
                    <div className="composer-tools-left">
                      <button
                        type="button"
                        className="composer-icon-btn"
                        onClick={() => composerFileRef.current?.click()}
                        aria-label="Upload a PDF or image"
                        title="Upload a PDF or image"
                        disabled={ending}
                      >
                        <Paperclip size={19} aria-hidden="true" />
                      </button>
                      <span className="composer-mode-note">
                        {effectiveMode === 'hands-free'
                          ? handsFreeActive ? 'Hands-free on' : 'Hands-free ready'
                          : recognitionSupported ? 'Hold mic to talk' : 'Typed mode'}
                      </span>
                    </div>

                    {recognitionSupported && effectiveMode === 'push' && (
                      <button
                        type="button"
                        data-testid="mic-button"
                        className={`mic-btn ${isListening ? 'is-listening' : ''} ${sessionBusy ? 'is-busy' : ''}`.trim()}
                        aria-label={micAria}
                        title={micAria}
                        onPointerDown={handleMicPointerDown}
                        onPointerUp={handleMicPointerUp}
                        onPointerCancel={handleMicPointerUp}
                        onKeyDown={handleMicKeyDown}
                        onKeyUp={handleMicKeyUp}
                        onContextMenu={(event) => event.preventDefault()}
                      >
                        {sessionBusy ? <Square size={18} aria-hidden="true" /> : <Mic size={19} aria-hidden="true" />}
                        <span>{isListening ? 'Listening' : sessionBusy ? 'Interrupt' : 'Hold'}</span>
                      </button>
                    )}
                    {recognitionSupported && effectiveMode === 'hands-free' && (
                      <button
                        type="button"
                        data-testid="mic-button"
                        className={`mic-btn mic-btn--hf ${handsFreeActive ? 'is-active' : ''} ${isListening ? 'is-listening' : ''} ${sessionBusy ? 'is-busy' : ''}`.trim()}
                        aria-label={micAria}
                        aria-pressed={handsFreeActive}
                        title={micAria}
                        onClick={toggleHandsFree}
                      >
                        {sessionBusy ? <Square size={18} aria-hidden="true" /> : <AudioLines size={19} aria-hidden="true" />}
                        <span>{handsFreeActive ? (sessionBusy ? 'Interrupt' : 'Hands-free') : 'Start'}</span>
                      </button>
                    )}
                    {!recognitionSupported && (
                      <button
                        type="button"
                        data-testid="mic-button"
                        className="mic-btn is-disabled"
                        aria-label="Voice input not supported in this browser"
                        title="Voice input isn’t supported in this browser. Type instead."
                        disabled
                      >
                        <Mic size={19} aria-hidden="true" />
                        <span>Type</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      className="composer-send"
                      data-testid="send-button"
                      disabled={!input.trim() || thinking}
                      aria-label="Send message"
                      title="Send message"
                    >
                      <Send size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    ref={composerFileRef}
                    data-testid="composer-file-input"
                    type="file"
                    className="sr-only"
                    multiple
                    accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/gif"
                    tabIndex={-1}
                    onChange={(event) => {
                      if (event.target.files?.length) void handleFiles(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </div>
                <p className="composer-hint">
                  Enter sends · Shift+Enter adds a line. In push-to-talk mode, holding Space also works when you are not typing.
                </p>
              </form>
            </div>
          </section>

          <section className="workbench" aria-label="Workbench">
            <div className="workbench-tabs" role="tablist" aria-label="Workbench tools">
              <button
                type="button"
                role="tab"
                aria-selected={workbenchTab === 'board'}
                className={`workbench-tab ${workbenchTab === 'board' ? 'is-active' : ''}`}
                onClick={() => openWorkbenchTab('board')}
              >
                <span className="mobile-ws-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  {boardNotice && <i className="notify-dot" aria-hidden="true" />}
                </span>
                Whiteboard
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workbenchTab === 'materials'}
                className={`workbench-tab ${workbenchTab === 'materials' ? 'is-active' : ''}`}
                onClick={() => openWorkbenchTab('materials')}
              >
                <FileText size={16} aria-hidden="true" /> Materials{docs.length > 0 ? ` (${docs.length})` : ''}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workbenchTab === 'practice'}
                className={`workbench-tab ${workbenchTab === 'practice' ? 'is-active' : ''}`}
                onClick={() => openWorkbenchTab('practice')}
              >
                <ListChecks size={16} aria-hidden="true" /> Practice{practiceCount > 0 ? ` (${practiceCount})` : ''}
              </button>
            </div>

            <div className="workbench-body">
              {workbenchTab === 'board' && (
                <div className="wb-panel" role="tabpanel" aria-label="Whiteboard">
                  <p className="wb-panel-note">
                    Parley sketches here as it explains, one step at a time. Pick up a pen to add your own work — use
                    Undo if a mark gets in the way.
                  </p>
                  <WhiteboardCanvas
                    commands={session.board}
                    animate
                    onAddCommand={(command) => applyBoardChange([...(sessionRef.current?.board ?? []), command])}
                    onErase={(commandId) => {
                      const board = sessionRef.current?.board ?? [];
                      if (!board.some((command) => command.id === commandId)) return;
                      applyBoardChange(board.filter((command) => command.id !== commandId));
                    }}
                    onUndo={canUndo ? handleUndo : undefined}
                    onClear={handleClearBoard}
                  />
                </div>
              )}

              {workbenchTab === 'materials' && (
                <div className="wb-panel" role="tabpanel" aria-label="Materials">
                  <MaterialsPanel
                    docs={docs}
                    tasks={uploadTasks}
                    error={docError}
                    disabled={ending}
                    onUpload={(files) => void handleFiles(files)}
                    onRemoveDoc={(docId) => void handleRemoveDoc(docId)}
                    onDismissTask={(taskId) => setUploadTasks((prev) => prev.filter((task) => task.id !== taskId))}
                    onDismissError={() => setDocError(null)}
                  />
                </div>
              )}

              {workbenchTab === 'practice' && (
                <div className="wb-panel" role="tabpanel" aria-label="Practice">
                  <PracticePanel
                    sets={session.practiceSets}
                    subject={session.subject}
                    grade={session.grade}
                    keys={keys}
                    getContext={getPracticeContext}
                    onAddSet={addPracticeSet}
                    onUpdateSet={updatePracticeSet}
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {endOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !ending) setEndOpen(false);
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-session-title"
            tabIndex={-1}
            ref={endDialogRef}
          >
            <span className="icon-tile accent-blue" aria-hidden="true"><Flag size={24} /></span>
            <span className="kicker">Wrap up</span>
            <h2 id="end-session-title" className="h2">End this session?</h2>
            <p>
              Parley will write a short recap, save your whiteboard snapshot, and keep your practice results and uploads
              together in History. You can reopen it any time.
            </p>
            {endError && <p className="form-error" role="alert">{endError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEndOpen(false)}
                disabled={ending}
              >
                Keep going
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void endSession()}
                disabled={ending}
              >
                {ending ? (
                  <><span className="spinner spinner--sm" aria-hidden="true" /> Writing recap…</>
                ) : (
                  'End & save recap'
                )}
              </button>
            </div>
            <p className="modal-fine">No card, no charge, no survey. Just your recap.</p>
          </div>
        </div>
      )}
    </div>
  );
}
