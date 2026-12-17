/*
 * Browser-side test doubles for Parley's end-to-end checks.
 * Loaded with page.addInitScript(). Nothing here touches a real AI provider,
 * a real microphone, or real audio output.
 */
(() => {
  if (window.__parleyTestMocks) return;
  window.__parleyTestMocks = true;

  const mock = {
    spoken: [],
    cancelled: 0,
    recs: [],
    aiCalls: [],
    failGemini: false,
    failGroq: false,
    speechEnded: true,
  };
  window.__mock = mock;

  // ---------- Speech synthesis ----------
  const synth = {
    speaking: false,
    paused: false,
    pending: false,
    getVoices: () => [
      { voiceURI: 'mock-en', name: 'Mock English', lang: 'en-US', default: true, localService: true },
    ],
    speak(utterance) {
      mock.spoken.push(utterance.text);
      mock.currentUtterance = utterance;
      synth.speaking = true;
      mock.speechEnded = false;
      setTimeout(() => {
        try {
          if (typeof utterance.onstart === 'function') utterance.onstart({});
        } catch {
          /* ignore */
        }
      }, 1);
    },
    cancel() {
      mock.cancelled += 1;
      synth.speaking = false;
      mock.currentUtterance = null;
      mock.speechEnded = true;
    },
    resume() {},
    pause() {},
    addEventListener() {},
    removeEventListener() {},
    onvoiceschanged: null,
  };
  try {
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  } catch {
    window.speechSynthesis = synth;
  }

  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
      this.volume = 1;
      this.voice = null;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    }
  }
  window.SpeechSynthesisUtterance = MockUtterance;

  // Let a test finish the current spoken chunk (the next queued chunk starts automatically).
  window.__finishSpeech = () => {
    const utterance = mock.currentUtterance;
    mock.currentUtterance = null;
    synth.speaking = false;
    mock.speechEnded = true;
    try {
      if (utterance && typeof utterance.onend === 'function') utterance.onend({});
    } catch {
      /* ignore */
    }
  };
  window.__finishAllSpeech = () => {
    for (let i = 0; i < 20; i += 1) window.__finishSpeech();
  };

  // ---------- Speech recognition ----------
  let recSeq = 0;
  class MockRecognition {
    constructor() {
      this.id = ++recSeq;
      this.lang = '';
      this.continuous = false;
      this.interimResults = false;
      this.maxAlternatives = 1;
      this.started = false;
      this.onstart = null;
      this.onresult = null;
      this.onerror = null;
      this.onend = null;
      mock.recs.push(this);
    }
    start() {
      this.started = true;
      setTimeout(() => {
        if (this.started && typeof this.onstart === 'function') this.onstart({});
      }, 5);
    }
    stop() {
      this.started = false;
      setTimeout(() => {
        if (typeof this.onend === 'function') this.onend({});
      }, 5);
    }
    abort() {
      this.started = false;
      setTimeout(() => {
        if (typeof this.onend === 'function') this.onend({});
      }, 5);
    }
    emitInterim(text) {
      if (typeof this.onresult === 'function') {
        this.onresult({
          resultIndex: 0,
          results: [Object.assign([{ transcript: text, confidence: 0.7 }], { isFinal: false })],
        });
      }
    }
    emitFinal(text) {
      if (typeof this.onresult === 'function') {
        this.onresult({
          resultIndex: 0,
          results: [Object.assign([{ transcript: text, confidence: 0.95 }], { isFinal: true })],
        });
      }
    }
    emitError(code) {
      if (typeof this.onerror === 'function') this.onerror({ error: code });
    }
  }
  window.SpeechRecognition = MockRecognition;
  window.webkitSpeechRecognition = MockRecognition;
  window.__lastRec = () => mock.recs[mock.recs.length - 1];

  // ---------- AI provider mock (browser fetch) ----------
  const practice = {
    topic: 'Linear equations',
    problems: [
      {
        question: 'Solve 2x + 5 = 23.',
        skill: 'Two-step equations',
        difficulty: 'easy',
        hint: 'What should you undo first on the left side?',
        answer: 'x = 9',
        explanation: 'Subtract 5 from both sides to get 2x = 18, then divide by 2 to get x = 9.',
      },
      {
        question: 'Solve 3(x - 2) = 12.',
        skill: 'Distributive property',
        difficulty: 'medium',
        hint: 'Can you divide both sides before distributing?',
        answer: 'x = 6',
        explanation: 'Divide by 3 to get x - 2 = 4, then add 2 to get x = 6.',
      },
      {
        question: 'Solve 5x - 4 = 3x + 8.',
        skill: 'Variables on both sides',
        difficulty: 'challenging',
        hint: 'How can you move the x terms to one side?',
        answer: 'x = 6',
        explanation: 'Subtract 3x from both sides: 2x - 4 = 8. Add 4: 2x = 12. Divide by 2: x = 6.',
      },
      {
        question: 'Solve x/4 + 1 = 5.',
        skill: 'Two-step equations',
        difficulty: 'easy',
        hint: 'What happens if you subtract 1 from both sides?',
        answer: 'x = 16',
        explanation: 'Subtract 1 to get x/4 = 4, then multiply by 4 to get x = 16.',
      },
    ],
  };

  const summary = {
    title: 'Solving two-step equations',
    summary:
      'Dhiaan worked through solving 2x + 5 = 23 by undoing operations one at a time. He explained the steps aloud and checked his thinking. He still wanted a reminder about dividing both sides.',
    covered: ['Solving two-step equations', 'Undoing operations in reverse order'],
    strengths: ['Explained the first step in his own words'],
    stuckOn: ['Dividing both sides of an equation'],
    nextSteps: ['Try one more equation with a fraction coefficient'],
  };

  const json = (payload, status = 200) =>
    new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });

  const geminiWrap = (payload) =>
    json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] }, finishReason: 'STOP' }],
    });

  const groqWrap = (payload) =>
    json({ choices: [{ message: { content: JSON.stringify(payload) }, finish_reason: 'stop' }] });

  const tutorSteps = [
    { kind: 'text', x: 70, y: 80, text: 'Find x', size: 'lg', color: 'ink' },
    { kind: 'line', x1: 180, y1: 480, x2: 720, y2: 480, color: 'blue' },
    { kind: 'line', x1: 180, y1: 480, x2: 180, y2: 180, color: 'blue' },
    { kind: 'line', x1: 180, y1: 180, x2: 720, y2: 480, color: 'blue' },
    { kind: 'text', x: 110, y: 350, text: '3', size: 'md' },
    { kind: 'text', x: 420, y: 520, text: '4', size: 'md' },
    { kind: 'text', x: 500, y: 300, text: 'x', size: 'md', color: 'red' },
    { kind: 'circle', cx: 180, cy: 480, r: 12, color: 'amber' },
  ];

  function payloadFor(system, userText) {
    if (system.includes('[TASK:PRACTICE_GENERATE]')) return practice;
    if (system.includes('[TASK:PRACTICE_EVALUATE]')) {
      const match = userText.match(/<student_answer>(.*?)<\/student_answer>/);
      const answer = ((match && match[1]) || '').trim();
      return /^(x\s*=\s*)?9$/.test(answer)
        ? { correct: true, feedback: 'Yes! Subtracting 5 gives 2x = 18, and dividing by 2 gives x = 9.', hint: '' }
        : {
            correct: false,
            feedback: 'Not quite — check the step where you isolate x.',
            hint: 'After subtracting 5 from both sides, what equation do you have?',
          };
    }
    if (system.includes('[TASK:SESSION_SUMMARY]')) return summary;

    const replyIndex = mock.aiCalls.filter((call) => call.kind === 'generate').length - 1;
    const replies = [
      'Nice — you spotted the right angle. Before I say more: **which side is across from the 90° angle?**',
      'Exactly — the hypotenuse is across from the right angle. If one leg is 3 and the other is 4, what does $a^2 + b^2 = c^2$ give you?',
      'Good progress. What do you get when you square 3 and 4, then add them?',
      'You are close. Tell me what number times itself equals your sum.',
    ];
    return {
      say: replies[Math.min(replyIndex, replies.length - 1)],
      whiteboard: {
        clear: false,
        steps:
          replyIndex === 0
            ? tutorSteps
            : replyIndex === 1
              ? [
                  { kind: 'text', x: 470, y: 100, text: 'a² + b² = c²', size: 'md', color: 'blue' },
                  { kind: 'arrow', x1: 360, y1: 540, x2: 420, y2: 545, color: 'red' },
                ]
              : [],
      },
    };
  }

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
    const isGemini = url.startsWith('https://generativelanguage.googleapis.com/');
    const isGroq = url.startsWith('https://api.groq.com/');
    if (!isGemini && !isGroq) return originalFetch(input, init);
    const provider = isGemini ? 'gemini' : 'groq';
    const method = (init && init.method) || (input instanceof Request ? input.method : 'GET');
    const headers = (init && init.headers) || {};
    const apiKey = isGemini ? headers['x-goog-api-key'] : String(headers.Authorization || '').replace(/^Bearer\s+/i, '');
    mock.lastKey = apiKey;

    if (method === 'GET' && (url.endsWith('/models') || url.includes('/models?'))) {
      mock.aiCalls.push({ kind: 'models', provider, url });
      if ((isGemini && mock.failGemini) || (isGroq && mock.failGroq)) {
        return json({ error: { message: 'Simulated failure', status: 'UNAUTHENTICATED' } }, 401);
      }
      if (isGemini) {
        return json({
          models: [
            { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
            { name: 'models/gemini-2.5-pro', supportedGenerationMethods: ['generateContent'] },
            { name: 'models/text-embedding-004', supportedGenerationMethods: ['embedContent'] },
          ],
        });
      }
      return json({
        data: [
          { id: 'openai/gpt-oss-120b' },
          { id: 'whisper-large-v3' },
          { id: 'meta-llama/llama-4-scout-17b-16e-instruct' },
        ],
      });
    }

    const body = JSON.parse((init && init.body) || '{}');
    const system = isGemini
      ? (body.systemInstruction && body.systemInstruction.parts && body.systemInstruction.parts[0].text) || ''
      : (body.messages && body.messages.find((m) => m.role === 'system') && body.messages.find((m) => m.role === 'system').content) || '';
    const userText = JSON.stringify(isGemini ? body.contents || [] : body.messages || []);
    mock.aiCalls.push({ kind: 'generate', provider, url, system, body, userText });

    if ((isGemini && mock.failGemini) || (isGroq && mock.failGroq)) {
      return json({ error: { message: 'Simulated provider outage', status: 'UNAVAILABLE' } }, 503);
    }
    const payload = payloadFor(String(system), userText);
    return isGemini ? geminiWrap(payload) : groqWrap(payload);
  };
})();
