import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const kbPath = join(__dirname, '..', 'data', 'knowledge-base.json');
const knowledgeBase = JSON.parse(readFileSync(kbPath, 'utf8'));

/**
 * Normalize raw visitor text for deterministic word/phrase matching.
 * Keeps alphanumeric words plus selected separators used in hospital terms (e.g. 24/7, x-ray, c-arm).
 */
export function normalizeMessage(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9/\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Escape a literal term for whole-word boundary matching.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Score a single intent deterministically using multi-word phrases and whole-word keywords.
 */
function scoreIntent(normalizedText, tokensSet, intent) {
  let score = 0;

  for (const phrase of intent.phrases || []) {
    const normPhrase = normalizeMessage(phrase);
    if (!normPhrase) continue;
    const regex = new RegExp(`(?:^|\\s)${escapeRegex(normPhrase)}(?:\\s|$)`);
    if (regex.test(normalizedText)) {
      score += 10;
    }
  }

  for (const keyword of intent.keywords || []) {
    const normKw = normalizeMessage(keyword);
    if (!normKw) continue;
    if (normKw.includes(' ')) {
      const regex = new RegExp(`(?:^|\\s)${escapeRegex(normKw)}(?:\\s|$)`);
      if (regex.test(normalizedText)) {
        score += 6;
      }
    } else if (tokensSet.has(normKw)) {
      score += 6;
    }
  }

  return score;
}

/**
 * Deterministically resolve the best matching hospital intent or safe fallback.
 */
export function matchHospitalIntent(rawMessage) {
  const normalized = normalizeMessage(rawMessage);
  if (!normalized) {
    return {
      intent: knowledgeBase.fallback.intent,
      reply: knowledgeBase.fallback.reply,
      actions: knowledgeBase.fallback.actions,
      score: 0,
    };
  }

  const tokens = normalized.split(' ').filter(Boolean);
  const tokensSet = new Set(tokens);

  // Also include hyphen-split subtokens so e.g. "x-ray" matches "xray" / "ray" cleanly if listed
  for (const token of tokens) {
    if (token.includes('-')) {
      tokensSet.add(token.replace(/-/g, ''));
      for (const part of token.split('-')) {
        if (part) tokensSet.add(part);
      }
    }
  }

  let best = null;

  for (const intent of knowledgeBase.intents) {
    const score = scoreIntent(normalized, tokensSet, intent);
    if (score < (intent.minScore ?? 6)) continue;

    if (
      !best ||
      score > best.score ||
      (score === best.score && (intent.priority || 0) > (best.priority || 0))
    ) {
      best = {
        intent: intent.id,
        reply: intent.reply,
        actions: intent.actions || [],
        score,
        priority: intent.priority || 0,
      };
    }
  }

  if (!best) {
    return {
      intent: knowledgeBase.fallback.intent,
      reply: knowledgeBase.fallback.reply,
      actions: knowledgeBase.fallback.actions,
      score: 0,
    };
  }

  return {
    intent: best.intent,
    reply: best.reply,
    actions: best.actions,
    score: best.score,
  };
}

export { knowledgeBase };
