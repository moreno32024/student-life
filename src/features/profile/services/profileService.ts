import { User } from '@supabase/supabase-js';
import { supabase } from '@/shared/lib/supabase';
import { StudentProfile } from '../types';

export interface UpdateProfileInput {
  full_name: string;
  program: string;
  semester: number;
  avatar_id: string;
}

export async function fetchStudentProfile(userId: string): Promise<StudentProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, program, semester, avatar_id, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as StudentProfile | null;
}

export async function ensureStudentProfile(user: User): Promise<StudentProfile | null> {
  const existing = await fetchStudentProfile(user.id);
  if (existing) {
    return existing;
  }

  const meta = user.user_metadata ?? {};
  const parsedSemester = Number(meta.semester);
  const semester =
    Number.isInteger(parsedSemester) && parsedSemester >= 1 && parsedSemester <= 10
      ? parsedSemester
      : 1;

  const fallbackProfile = {
    id: user.id,
    full_name: typeof meta.full_name === 'string' && meta.full_name.trim() ? meta.full_name.trim() : 'Estudiante',
    email: user.email ?? '',
    program: typeof meta.program === 'string' && meta.program.trim() ? meta.program.trim() : 'Sin definir',
    semester,
    avatar_id: typeof meta.avatar_id === 'string' && meta.avatar_id.trim() ? meta.avatar_id : 'avatar_1',
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(fallbackProfile, { onConflict: 'id' })
    .select('id, full_name, email, program, semester, avatar_id, updated_at')
    .single();

  if (error) {
    throw error;
  }

  return data as StudentProfile;
}

export async function updateStudentProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<StudentProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: input.full_name.trim(),
      program: input.program.trim(),
      semester: input.semester,
      avatar_id: input.avatar_id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('id, full_name, email, program, semester, avatar_id, updated_at')
    .single();

  if (error) {
    throw error;
  }

  return data as StudentProfile;
}
