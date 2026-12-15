import { createClient } from "@supabase/supabase-js";

let client;

// Created on first use, so the app can still start (and show a helpful error) if the
// Supabase settings are missing.
function getClient() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error("Supabase is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Database row -> the shape the pages use.
function toRoast(row) {
  return {
    id: row.id,
    fileName: row.file_name,
    resumeText: row.resume_text,
    score: row.score,
    headline: row.headline,
    roast: row.roast,
    strengths: row.strengths,
    weaknesses: row.weaknesses,
    suggestions: row.suggestions,
    createdAt: row.created_at,
  };
}

export async function saveRoast({ userId, userEmail, fileName, resumeText, result }) {
  const { data, error } = await getClient()
    .from("roasts")
    .insert({
      user_id: userId,
      user_email: userEmail ?? null,
      file_name: fileName ?? null,
      resume_text: resumeText,
      score: result.score,
      headline: result.headline,
      roast: result.roast,
      strengths: result.strengths,
      weaknesses: result.weaknesses,
      suggestions: result.suggestions,
    })
    .select()
    .single();
  if (error) throw new Error(`Saving roast failed: ${error.message}`);
  return toRoast(data);
}

// Only returns the roast if it belongs to this user, so nobody can open someone else's by guessing an id.
export async function getRoast(id, userId) {
  if (!UUID.test(id)) return null;
  const { data, error } = await getClient()
    .from("roasts")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Loading roast failed: ${error.message}`);
  return data ? toRoast(data) : null;
}

export async function listRoasts(userId, limit = 20) {
  const { data, error } = await getClient()
    .from("roasts")
    .select("id, file_name, resume_text, score, headline, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Loading history failed: ${error.message}`);
  return data.map((r) => ({
    id: r.id,
    fileName: r.file_name,
    preview: r.resume_text.slice(0, 80),
    score: r.score,
    headline: r.headline,
    createdAt: r.created_at,
  }));
}

export async function countRecentRoasts(userId, minutes = 60) {
  const since = new Date(Date.now() - minutes * 60 * 1000).toISOString();
  const { count, error } = await getClient()
    .from("roasts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);
  if (error) throw new Error(`Rate-limit check failed: ${error.message}`);
  return count ?? 0;
}
