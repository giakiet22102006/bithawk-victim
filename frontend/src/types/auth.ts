export interface AuthUser {
  id: string;
  name: string;
  email: string;
  /** VND per month, null until the user tells us. */
  monthlyIncome: number | null;
  /** VND per month on top of all minimum payments. */
  extraPayment: number;
}

export type UserSettings = Pick<AuthUser, 'monthlyIncome' | 'extraPayment'>;

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues extends LoginValues {
  name: string;
}

/** Router state that fills in the email on the sign-in and sign-up pages. */
export type AuthLocationState = { email?: string } | null;
