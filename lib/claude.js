import Anthropic from "@anthropic-ai/sdk";

// Claude, through the Anthropic SDK. Two ways to authenticate (the gateway key wins if both are set):
//  - AI_GATEWAY_API_KEY: a Vercel AI Gateway key. Same SDK, different URL.
//  - ANTHROPIC_API_KEY:  a normal key from console.anthropic.com.
const GATEWAY_URL = process.env.AI_GATEWAY_URL || "https://ai-gateway.vercel.sh";

export function claudeIsConfigured() {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.ANTHROPIC_API_KEY);
}

export const claudeModel = () =>
  process.env.CLAUDE_MODEL ||
  (process.env.AI_GATEWAY_API_KEY ? "anthropic/claude-sonnet-5" : "claude-sonnet-5-5");

export async function generateWithClaude(prompt) {
  const viaGateway = Boolean(process.env.AI_GATEWAY_API_KEY);
  const client = new Anthropic({
    apiKey: viaGateway ? process.env.AI_GATEWAY_API_KEY : process.env.ANTHROPIC_API_KEY,
    ...(viaGateway ? { baseURL: GATEWAY_URL } : {}),
    maxRetries: 0, // we do our own retrying in lib/ai.js
  });

  const message = await client.messages.create({
    model: claudeModel(),
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  // The reply is a list of content blocks; join the text ones.
  return message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}
