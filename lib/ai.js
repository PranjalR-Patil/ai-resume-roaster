import { buildPrompt, parseRoast, BadAnswerError } from "./prompt.js";
import { claudeIsConfigured, claudeModel, generateWithClaude } from "./claude.js";
import { geminiIsConfigured, geminiModels, generateWithGemini } from "./gemini.js";

// An error whose message is safe to show to the user.
export class AIError extends Error {
  constructor(message, { busy = false } = {}) {
    super(message);
    this.busy = busy;
  }
}

const RETRY_DELAY_MS = Number(process.env.RETRY_DELAY_MS ?? 1500);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 429 = rate limited, 500/502/503/529 = provider overloaded or hiccuping: worth retrying.
const isTemporary = (err) => [429, 500, 502, 503, 529].includes(err?.status);

// Calls one model. Retries temporary failures, and asks again if the answer isn't valid JSON.
async function attempt(label, call) {
  let lastError;
  for (let i = 1; i <= 3; i++) {
    try {
      return parseRoast(await call());
    } catch (err) {
      lastError = err;
      const retryable = isTemporary(err) || err instanceof BadAnswerError;
      console.warn(`${label} attempt ${i}/3 failed: ${err.status ?? ""} ${err.message}`);
      if (!retryable || i === 3) break;
      await sleep(RETRY_DELAY_MS * (err instanceof BadAnswerError ? 0.3 : i));
    }
  }
  throw lastError;
}

// Main entry point: Claude first, Gemini as backup. Returns { score, headline, roast, strengths, weaknesses, suggestions }.
export async function roastResume(resumeText) {
  const prompt = buildPrompt(resumeText);
  const steps = [];

  if (claudeIsConfigured()) {
    steps.push({ label: `claude (${claudeModel()})`, call: () => generateWithClaude(prompt) });
  }
  if (geminiIsConfigured()) {
    for (const model of geminiModels()) {
      steps.push({ label: `gemini (${model})`, call: () => generateWithGemini(prompt, model) });
    }
  }
  if (steps.length === 0) {
    console.error("No AI key set. Add AI_GATEWAY_API_KEY (Claude) or GEMINI_API_KEY to your environment.");
    throw new AIError("The server is not configured with an AI key yet.");
  }

  let lastError;
  for (const step of steps) {
    try {
      return await attempt(step.label, step.call);
    } catch (err) {
      lastError = err;
      console.error(`${step.label} gave up:`, err.status ?? "", err.message);
    }
  }

  if (isTemporary(lastError)) {
    throw new AIError("The AI is very busy right now. Please wait a few seconds and try again.", { busy: true });
  }
  throw new AIError("The AI request failed. Please try again in a moment.");
}
