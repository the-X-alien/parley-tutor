import type { GradeLevel } from '../data/subjects';

export type ProfileRole = 'student' | 'guardian';

export interface Profile {
  id: string;
  name: string;
  role: ProfileRole;
  grade: GradeLevel | '';
  pinHash?: string;
  createdAt: number;
}

export type ProviderId = 'gemini' | 'groq';

export interface ProviderKeys {
  gemini?: string;
  groq?: string;
  geminiModel?: string;
  groqModel?: string;
  groqVisionModel?: string;
  groqModels?: string[];
  preferred: ProviderId;
}

export interface VoiceSettings {
  autoSpeak: boolean;
  rate: number;
  voiceURI: string;
  recogLang: string;
  inputMode: 'push' | 'hands-free';
}

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  autoSpeak: true,
  rate: 1,
  voiceURI: '',
  recogLang: 'en-US',
  inputMode: 'push',
};

export const RECOGNITION_LANGUAGES: { value: string; label: string }[] = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'es-ES', label: 'Spanish (Spain)' },
  { value: 'es-MX', label: 'Spanish (Mexico)' },
  { value: 'fr-FR', label: 'French' },
  { value: 'zh-CN', label: 'Chinese (Mandarin)' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'ko-KR', label: 'Korean' },
];

export type BoardColor = 'ink' | 'blue' | 'red' | 'green' | 'amber';

export interface TutorBoardStep {
  kind: 'line' | 'arrow' | 'curve' | 'text' | 'rect' | 'circle' | 'point';
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  points?: [number, number][];
  x?: number;
  y?: number;
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  r?: number;
  color?: BoardColor;
  label?: string;
}

export type BoardCommandKind = TutorBoardStep['kind'] | 'pen';

export interface BoardCommand {
  id: string;
  author: 'tutor' | 'student';
  kind: BoardCommandKind;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  points?: [number, number][];
  x?: number;
  y?: number;
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  r?: number;
  color?: BoardColor;
  label?: string;
}

export interface TurnAttachment {
  docId: string;
  name: string;
  kind: 'pdf' | 'image';
}

export interface Turn {
  id: string;
  role: 'user' | 'tutor' | 'safety';
  text: string;
  raw?: string;
  createdAt: number;
  provider?: ProviderId;
  fallbackFrom?: ProviderId;
  attachments?: TurnAttachment[];
}

export interface PracticeAttempt {
  id: string;
  answer: string;
  correct: boolean;
  feedback: string;
  createdAt: number;
}

export type PracticeDifficulty = 'easy' | 'medium' | 'challenging';

export interface PracticeProblem {
  id: string;
  question: string;
  skill: string;
  difficulty: PracticeDifficulty;
  hint: string;
  answer: string;
  explanation: string;
  attempts: PracticeAttempt[];
}

export interface PracticeSet {
  id: string;
  topic: string;
  createdAt: number;
  provider?: ProviderId;
  fallbackFrom?: ProviderId;
  problems: PracticeProblem[];
}

export interface SessionSummary {
  title: string;
  summary: string;
  covered: string[];
  strengths: string[];
  stuckOn: string[];
  nextSteps: string[];
  generatedByAI: boolean;
  createdAt: number;
}

export interface SafetyFlag {
  id: string;
  kind: 'crisis';
  createdAt: number;
  message: string;
}

export interface TutorSession {
  id: string;
  profileId: string;
  subject: string;
  grade: string;
  goal: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  endedAt?: number;
  status: 'active' | 'ended';
  activeSeconds: number;
  turns: Turn[];
  board: BoardCommand[];
  uploadIds: string[];
  practiceSets: PracticeSet[];
  summary?: SessionSummary;
  summaryError?: boolean;
  snapshot?: string;
  providerUsed?: ProviderId;
  safetyFlags: SafetyFlag[];
}

export interface DocChunk {
  id: string;
  page: number;
  text: string;
}

export interface StudyDoc {
  id: string;
  profileId: string;
  sessionId?: string;
  name: string;
  kind: 'pdf' | 'image';
  mime: string;
  size: number;
  createdAt: number;
  pageCount?: number;
  chunkCount?: number;
  chunks?: DocChunk[];
  dataUrl?: string;
  blankPages?: number[];
}

export interface TutorReply {
  say: string;
  boardClear: boolean;
  steps: TutorBoardStep[];
  raw: string;
}

export interface GeneratedProblem {
  question: string;
  skill: string;
  difficulty: PracticeDifficulty;
  hint: string;
  answer: string;
  explanation: string;
}

export interface PracticeGeneration {
  topic: string;
  problems: GeneratedProblem[];
  raw: string;
}

export interface EvaluationResult {
  correct: boolean;
  feedback: string;
  hint: string;
}

export interface SummaryResult {
  title: string;
  summary: string;
  covered: string[];
  strengths: string[];
  stuckOn: string[];
  nextSteps: string[];
}

export interface ProviderModelInfo {
  provider: ProviderId;
  model: string;
  visionModel?: string;
  availableModels: string[];
}

export interface SavedKeys {
  keysByProfile: Record<string, ProviderKeys>;
}
