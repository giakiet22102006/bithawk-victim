export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues extends LoginValues {
  name: string;
}

/** Router state that fills in the email on the sign-in and sign-up pages. */
export type AuthLocationState = { email?: string } | null;
