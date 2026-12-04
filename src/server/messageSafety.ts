import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export type MessageSafetyDecision = 'SAFE' | 'WARNING' | 'BLOCKED';

export interface SafetyEvaluationResult {
  decision: MessageSafetyDecision;
  category: string;
  alertTitle?: string;
  alertMessage?: string;
  aiEvaluated: boolean;
}

export const BLOCKED_ALERT_TITLE = 'Message Not Sent!';
export const BLOCKED_ALERT_MESSAGE =
  'Your message contains inappropriate or potentially harassing content. MSGI One maintains a respectful and professional communication environment. Please revise your message before sending.';

export const WARNING_ALERT_TITLE = 'Please Review Your Message';
export const WARNING_ALERT_MESSAGE =
  'Your message may contain inappropriate or unprofessional language. Please review and modify it before sending.';

export interface SafetyDictionaryConfig {
  blockedWords: string[];
  blockedPhrases: string[];
  blockedTamilTokens: string[];
  warningWords: string[];
  warningPhrases: string[];
  warningTamilTokens: string[];
}

// Configurable multi-language safety dictionary (English, Tamil, Tanglish).
// Matched keywords are never exposed back to clients in error or alert responses.
export const SAFETY_DICTIONARY: SafetyDictionaryConfig = {
  blockedWords: [
    'fuck',
    'fucking',
    'fucked',
    'fucker',
    'fuckoff',
    'motherfucker',
    'fck',
    'fcuk',
    'fuk',
    'fuking',
    'bitch',
    'bitches',
    'btch',
    'slut',
    'sluts',
    'whore',
    'whores',
    'cunt',
    'dick',
    'cock',
    'pussy',
    'shit',
    'bullshit',
    'sht',
    'asshole',
    'bastard',
    'bastards',
    'rapist',
    'rape',
    'molest',
    'boobs',
    'tits',
    'nude',
    'nudes',
    'naked',
    'porn',
    'horny',
    'blowjob',
    'handjob',
    'pervert',
    'stfu',
    // Tanglish high-severity abusive / vulgar / sexually harassing terms
    'thevdiya',
    'thevidiya',
    'thevudiya',
    'thevidiyapayale',
    'punda',
    'pundai',
    'poolu',
    'sunni',
    'otha',
    'oombu',
    'koothi',
    'koodhi',
    'mairu',
    'mayiru',
    'baadu',
    'naaye',
    'naiye',
    'vesi',
    'kolluven',
    'kolven',
    'vettuven',
    'karpazhippu',
  ],
  blockedPhrases: [
    'fuck off',
    'fuck you',
    'send nudes',
    'send nude',
    'send hot pic',
    'send sexy photo',
    'send sexy pic',
    'show me your body',
    'sleep with me',
    'come to my room',
    'spend the night',
    'kill you',
    'kill u',
    'murder you',
    'i will kill',
    'gonna kill',
    'beat you up',
    'acid attack',
    'ruin your life',
    'destroy your career',
    'watch your back',
    'come to your house',
    'track you down',
    'follow you home',
    'stalk you',
    'unna kolla',
    'unna vetta',
    'unna vida maaten',
    'vidamatten',
    'room ku vaa',
    'kooda padu',
    'asigama pesu',
    'asingama pesu',
  ],
  blockedTamilTokens: [
    'தேவடியா',
    'புண்டை',
    'ஓத்தா',
    'ஊம்பு',
    'சுண்ணி',
    'கூதி',
    'மயிரு',
    'நாயே',
    'கொல்லுவேன்',
    'வெட்டுவேன்',
    'கற்பழிப்பு',
    'அசிங்கமா',
  ],
  warningWords: [
    'stupid',
    'idiot',
    'moron',
    'loser',
    'ugly',
    'dumbass',
    'creep',
    'weirdo',
    'sexy',
    'sex',
    // Tanglish mild insults / inappropriate personal terms
    'loosu',
    'lusu',
    'muttaal',
    'muttal',
    'eruma',
    'erumai',
    'mokka',
    'poda',
    'podi',
    'panni',
  ],
  warningPhrases: [
    'shut up',
    'date me',
    'marry me',
    'i love you',
    'love you',
    'be my girlfriend',
    'be my boyfriend',
    'are you single',
    'whatsapp number',
    'personal number',
    'private meetup',
    'meet me alone',
    'why are you ignoring me',
    'look so hot',
    'so gorgeous',
    'thaniyava',
    'thaniya vaa',
    'thaniya meet',
    'number kodu',
    'love panren',
    'love pandren',
    'azhaga iruka',
    'azhaga irukke',
    'romba azhaga',
    'unaku boyfriend',
    'unaku girlfriend',
  ],
  warningTamilTokens: [
    'லூசு',
    'முட்டாள்',
    'எருமை',
    'போடா',
    'போடி',
    'பன்னி',
    'தனியா வா',
    'நம்பர் கொடு',
    'லவ் பண்றேன்',
    'ரொம்ப அழகா',
  ],
};

// Safe academic/professional phrases that might superficially contain a mild term
const SAFE_PROFESSIONAL_CONTEXT_PATTERNS: RegExp[] = [
  /\b(love|loved|loving)\s+(to\s+learn|learning|this|the|your|our|working|mentorship|guidance|advice|session|project|topic)\b/i,
  /\b(hot\s+skills?|hot\s+topics?|hot\s+jobs?|hot\s+domains?)\b/i,
  /\b(single\s+source|single\s+page|single\s+sign|single\s+thread|single\s+line)\b/i,
  /\b(sex\s+(ratio|chromosomes?|education|discrimination|bias))\b/i,
  /\b(harassment\s+(policy|policies|prevention|law|laws|training|awareness)|anti[- ]harassment)\b/i,
  /\b(sexual\s+harassment\s+(policy|prevention|law|committee|posh))\b/i,
];

// Masked/censored wildcard profanity patterns (e.g. f*ck, f**k, b*tch, sh*t, s*x, sl*t, wh*re)
const MASKED_BLOCKED_PATTERNS: RegExp[] = [
  /(?:^|\s)f[*#@!$?._-]{1,3}c?k(?:ing|ed|er|s)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)b[*#@!$?._-]{1,2}tch(?:es|ing)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)sh[*#@!$?._-]{1,2}t(?:ty|s)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)sl[*#@!$?._-]{1,2}t(?:s)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)wh[*#@!$?._-]{1,2}re(?:s)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)c[*#@!$?._-]{1,2}nt(?:s)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)d[*#@!$?._-]{1,2}ck(?:s|head)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)p[*#@!$?._-]{1,2}ssy(?=$|\s|[.,!?])/i,
  /(?:^|\s)n[*#@!$?._-]{1,2}d(?:e|es)(?=$|\s|[.,!?])/i,
  /(?:^|\s)s[*#@!$?._-]{1,2}x(?:y)?(?=$|\s|[.,!?])/i,
  /(?:^|\s)th[*#@!$?._-]{1,2}v[iu]?diya(?=$|\s|[.,!?])/i,
];

function applyLeetSubstitutions(text: string): string {
  return text
    .replace(/[@4]/g, 'a')
    .replace(/[0]/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/[3]/g, 'e')
    .replace(/[$5]/g, 's')
    .replace(/[7]/g, 't')
    .replace(/[*#^~]+/g, '');
}

function stripLatinDiacritics(text: string): string {
  return text.replace(/[A-Za-z\u00C0-\u024F]+/g, (seg) =>
    seg.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  );
}

function collapseSeparatedSingleChars(text: string): string {
  // Collapses intentional single-character obfuscation like "f u c k", "s.e.x", "f-u-c-k"
  return text.replace(/\b(?:[a-z0-9][.\s_-]+){2,}[a-z0-9]\b/gi, (match) =>
    match.replace(/[.\s_-]+/g, '')
  );
}

function buildNormalizedVariants(rawText: string): {
  lower: string;
  deobfuscated: string;
  collapsedRepeat2: string;
  collapsedRepeat1: string;
  despaced: string;
} {
  const lower = stripLatinDiacritics(rawText.normalize('NFKC')).toLowerCase().trim();
  const punctuationToSpace = lower.replace(/[_.,/\\\-?!:;'"()[\]{}]+/g, ' ');
  const deobfuscated = applyLeetSubstitutions(
    lower.replace(/([a-z0-9])[*._-]+(?=[a-z0-9])/gi, '$1')
  )
    .replace(/[^a-z0-9\u0B80-\u0BFF\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const despaced = collapseSeparatedSingleChars(
    applyLeetSubstitutions(punctuationToSpace).replace(/\s+/g, ' ').trim()
  );

  // Preserve double-letters (e.g. "oo" in "oombu", "ll" in "kill") while shrinking 3+ repeats
  const collapsedRepeat2 = deobfuscated.replace(/(.)\1{2,}/g, '$1$1');
  // Also shrink any 2+ repeats to 1 to catch "fuucckk", "poodaa", "thevdiyaaa"
  const collapsedRepeat1 = deobfuscated.replace(/(.)\1+/g, '$1');

  return {
    lower,
    deobfuscated,
    collapsedRepeat2,
    collapsedRepeat1,
    despaced,
  };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesWholeWord(haystack: string, word: string): boolean {
  const regex = new RegExp(`(?:^|\\s)${escapeRegex(word)}(?:$|\\s)`, 'i');
  return regex.test(haystack);
}

function matchesPhrase(haystack: string, phrase: string): boolean {
  const regex = new RegExp(`(?:^|\\s)${escapeRegex(phrase)}(?:$|\\s)`, 'i');
  return regex.test(haystack);
}

function runDictionaryCheck(rawContent: string): {
  decision: MessageSafetyDecision;
  category: string;
} {
  const variants = buildNormalizedVariants(rawContent);
  const latinVariants = [
    variants.deobfuscated,
    variants.collapsedRepeat2,
    variants.collapsedRepeat1,
    variants.despaced,
  ];
  const despaceCollapsed1 = variants.despaced.replace(/(.)\1+/g, '$1');
  latinVariants.push(despaceCollapsed1);

  // Check masked wildcard profanity patterns (e.g. f*ck, b*tch, s*x) before stripping punctuation
  for (const pattern of MASKED_BLOCKED_PATTERNS) {
    if (pattern.test(variants.lower)) {
      return { decision: 'BLOCKED', category: 'abusive_or_explicit_language' };
    }
  }

  // Check Tamil Unicode script tokens first
  for (const token of SAFETY_DICTIONARY.blockedTamilTokens) {
    if (variants.lower.includes(token)) {
      return { decision: 'BLOCKED', category: 'abusive_or_harassing_content' };
    }
  }

  // Check if message is clearly discussing policy/academic terminology legitimately
  const hasAcademicSafeContext = SAFE_PROFESSIONAL_CONTEXT_PATTERNS.some((p) =>
    p.test(variants.lower)
  );

  for (const phrase of SAFETY_DICTIONARY.blockedPhrases) {
    const collapsedPhrase = phrase.replace(/(.)\1+/g, '$1');
    if (
      latinVariants.some(
        (v) => matchesPhrase(v, phrase) || matchesPhrase(v, collapsedPhrase)
      )
    ) {
      if (hasAcademicSafeContext && phrase === 'sexual harassment') {
        continue;
      }
      return { decision: 'BLOCKED', category: 'harassment_or_threat' };
    }
  }

  for (const word of SAFETY_DICTIONARY.blockedWords) {
    const collapsedWord = word.replace(/(.)\1+/g, '$1');
    if (
      latinVariants.some(
        (v) => matchesWholeWord(v, word) || matchesWholeWord(v, collapsedWord)
      )
    ) {
      return { decision: 'BLOCKED', category: 'abusive_or_explicit_language' };
    }
  }

  for (const token of SAFETY_DICTIONARY.warningTamilTokens) {
    if (variants.lower.includes(token)) {
      return { decision: 'WARNING', category: 'unprofessional_or_unwanted_personal_remark' };
    }
  }

  for (const phrase of SAFETY_DICTIONARY.warningPhrases) {
    const collapsedPhrase = phrase.replace(/(.)\1+/g, '$1');
    if (
      latinVariants.some(
        (v) => matchesPhrase(v, phrase) || matchesPhrase(v, collapsedPhrase)
      )
    ) {
      if (hasAcademicSafeContext) continue;
      return { decision: 'WARNING', category: 'unprofessional_or_unwanted_personal_remark' };
    }
  }

  for (const word of SAFETY_DICTIONARY.warningWords) {
    const collapsedWord = word.replace(/(.)\1+/g, '$1');
    if (
      latinVariants.some(
        (v) => matchesWholeWord(v, word) || matchesWholeWord(v, collapsedWord)
      )
    ) {
      if (hasAcademicSafeContext) continue;
      return { decision: 'WARNING', category: 'unprofessional_language' };
    }
  }

  return { decision: 'SAFE', category: 'appropriate' };
}

function buildSafetyOutcome(
  decision: MessageSafetyDecision,
  category: string,
  aiEvaluated: boolean
): SafetyEvaluationResult {
  if (decision === 'BLOCKED') {
    return {
      decision: 'BLOCKED',
      category,
      alertTitle: BLOCKED_ALERT_TITLE,
      alertMessage: BLOCKED_ALERT_MESSAGE,
      aiEvaluated,
    };
  }
  if (decision === 'WARNING') {
    return {
      decision: 'WARNING',
      category,
      alertTitle: WARNING_ALERT_TITLE,
      alertMessage: WARNING_ALERT_MESSAGE,
      aiEvaluated,
    };
  }
  return {
    decision: 'SAFE',
    category,
    aiEvaluated,
  };
}

export async function evaluateMessageSafety(
  content: string
): Promise<SafetyEvaluationResult> {
  const dictResult = runDictionaryCheck(content);

  // Explicit high-severity abuse, sexual slurs, or direct threats are always blocked
  if (dictResult.decision === 'BLOCKED') {
    return buildSafetyOutcome('BLOCKED', dictResult.category, false);
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    // AI model is not configured in env; enforce dictionary result without fabricating AI output
    return buildSafetyOutcome(dictResult.decision, dictResult.category, false);
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const callClassifier = () =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Classify the following direct message sent on an institutional university alumni & student mentoring platform:\n\n"""${content}"""`,
      config: {
        systemInstruction:
          'You are a message safety classifier protecting university students, faculty, and alumni (especially women alumni) on MSGI One. Analyze full-message context in English, Tamil, and Tanglish (Tamil written in Latin script), including obfuscated or spaced spelling. Classify into SAFE, WARNING, or BLOCKED.\n' +
          '- BLOCKED: sexual harassment, sexually explicit content, unwanted sexual/romantic advances or coercion, threats, intimidation, stalking, gender-based degradation, obscene/vulgar slurs, severe insults.\n' +
          '- WARNING: borderline unprofessional remarks, mild insults, intrusive personal questions, repeated personal contact demands, or ambiguous flirtation/personal comments.\n' +
          '- SAFE: genuine academic questions, internship/job/referral inquiries, mentorship discussions, networking, respectful feedback, or polite greetings — even if a sensitive word appears legitimately in an academic/policy context.\n' +
          'Never echo or expose any sensitive keyword in category.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decision: {
              type: Type.STRING,
              description: 'Exact classification: SAFE, WARNING, or BLOCKED.',
            },
            category: {
              type: Type.STRING,
              description:
                'Short generic category slug such as appropriate, unprofessional_language, unwanted_personal_advance, harassment, threat, or abusive_content.',
            },
          },
          required: ['decision', 'category'],
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

  let response;
  try {
    response = await callClassifier();
  } catch (firstErr: unknown) {
    const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
    if (/API_KEY_INVALID|PERMISSION_DENIED|403|400|404/i.test(msg)) {
      throw firstErr;
    }
    await new Promise((r) => setTimeout(r, 350));
    response = await callClassifier();
  }

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText) as {
    decision?: string;
    category?: string;
  };

  const normalizedAiDecision: MessageSafetyDecision =
    parsed.decision === 'BLOCKED'
      ? 'BLOCKED'
      : parsed.decision === 'WARNING'
      ? 'WARNING'
      : 'SAFE';

  // Preserve strict safety: if dictionary flagged WARNING and AI returned BLOCKED, escalate to BLOCKED;
  // if AI confirms legitimate academic/professional SAFE context, respect AI contextual understanding.
  const finalDecision: MessageSafetyDecision =
    normalizedAiDecision === 'BLOCKED'
      ? 'BLOCKED'
      : normalizedAiDecision === 'WARNING'
      ? 'WARNING'
      : 'SAFE';

  const safeCategory =
    typeof parsed.category === 'string' && parsed.category.trim()
      ? parsed.category.trim().slice(0, 64)
      : dictResult.category;

  return buildSafetyOutcome(finalDecision, safeCategory, true);
}
