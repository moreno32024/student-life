export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  program: string;
  semester: number;
  avatar_id: string;
  avatar_url?: string | null;
  avatar_frame?: string | null;
  updated_at: string;
}

export interface AvatarOption {
  id: string;
  label: string;
  emoji: string;
  tint: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'avatar_1', label: 'Ingeniería', emoji: '🎓', tint: '#2563EB' },
  { id: 'avatar_2', label: 'Código', emoji: '💻', tint: '#0EA5E9' },
  { id: 'avatar_3', label: 'Ciencias', emoji: '🔬', tint: '#0284C7' },
  { id: 'avatar_4', label: 'Diseño', emoji: '🎨', tint: '#3B82F6' },
  { id: 'avatar_5', label: 'Finanzas', emoji: '📊', tint: '#10B981' },
  { id: 'avatar_6', label: 'Campus', emoji: '📚', tint: '#6366F1' },
];

export const AVATAR_FRAME_OPTIONS: Array<{ id: string; color: string; label: string }> = [
  { id: 'blue', color: '#2563EB', label: 'Azul' },
  { id: 'sky', color: '#0EA5E9', label: 'Celeste' },
  { id: 'emerald', color: '#10B981', label: 'Esmeralda' },
  { id: 'indigo', color: '#6366F1', label: 'Índigo' },
  { id: 'amber', color: '#F59E0B', label: 'Ámbar' },
  { id: 'rose', color: '#EC4899', label: 'Rosa' },
];

export const UNIPAMPLONA_PROGRAMS: string[] = [
  'Ingeniería de Sistemas',
  'Ingeniería Industrial',
  'Ingeniería Civil',
  'Ingeniería Electrónica',
  'Ingeniería Mecánica',
  'Medicina',
  'Psicología',
  'Derecho',
  'Contaduría Pública',
  'Administración de Empresas',
  'Comunicación Social',
  'Licenciatura en Lenguas',
];
