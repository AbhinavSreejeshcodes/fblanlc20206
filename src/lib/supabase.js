import { createClient } from "@supabase/supabase-js";

// Required Supabase table (run in SQL editor):
//
// create table profiles (
//   id text primary key,          -- Clerk user ID
//   email text,
//   full_name text,
//   school_name text,
//   chapter_number text,
//   grade_level text,
//   state text,
//   role text,
//   events text[],
//   notifications jsonb,
//   onboarding_complete boolean default false,
//   created_at timestamptz default now()
// );

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);
