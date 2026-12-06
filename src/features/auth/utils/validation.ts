export interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  program: string;
  semester: number;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export type RegisterFieldErrors = Partial<Record<keyof RegisterFormValues, string>>;
export type LoginFieldErrors = Partial<Record<keyof LoginFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El nombre completo es obligatorio.';
  }
  if (trimmed.length < 3) {
    return 'Debe tener al menos 3 caracteres.';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El correo electrónico es obligatorio.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Ingresa un correo electrónico válido.';
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'La contraseña es obligatoria.';
  }
  if (value.length < 6) {
    return 'Debe tener mínimo 6 caracteres.';
  }
  return undefined;
}

export function validateProgram(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El programa o carrera es obligatorio.';
  }
  if (trimmed.length < 3) {
    return 'Ingresa el nombre completo de tu programa.';
  }
  return undefined;
}

export function validateSemester(value: number): string | undefined {
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    return 'Selecciona un semestre entre 1 y 10.';
  }
  return undefined;
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const fullNameErr = validateFullName(values.fullName);
  const emailErr = validateEmail(values.email);
  const passwordErr = validatePassword(values.password);
  const programErr = validateProgram(values.program);
  const semesterErr = validateSemester(values.semester);

  if (fullNameErr) errors.fullName = fullNameErr;
  if (emailErr) errors.email = emailErr;
  if (passwordErr) errors.password = passwordErr;
  if (programErr) errors.program = programErr;
  if (semesterErr) errors.semester = semesterErr;

  return errors;
}

export function validateLoginForm(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;
  if (!values.password) {
    errors.password = 'Ingresa tu contraseña.';
  }
  return errors;
}
