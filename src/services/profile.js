import { supabase } from "../lib/supabase";

export async function getProfile(userId) {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return data;
}

export async function upsertProfile(userId, fields) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, ...fields }, { onConflict: "id" });
  if (error) throw error;
}

export async function markOnboardingComplete(userId) {
  await upsertProfile(userId, { onboarding_complete: true });
}
