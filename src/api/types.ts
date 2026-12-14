/** Every Rolnopol endpoint wraps its payload in the same envelope. */
export interface ApiEnvelope<T> {
  success: boolean;
  timestamp: string;
  data?: T;
  message?: string;
  error?: string;
}

export interface UserCredentials {
  email: string;
  password: string;
}

export interface NewUser extends UserCredentials {
  displayedName?: string;
}

export interface User {
  id: number;
  email: string;
  displayedName: string;
  isActive: boolean;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface NewField {
  name: string;
  area: number;
}

export interface Field extends NewField {
  id: number;
  userId: number;
}

export interface Staff {
  id: number;
  userId: number;
  name: string;
  surname: string;
  age: number;
}

export interface Animal {
  id: number;
  userId: number;
  type: string;
  amount: number;
  fieldId?: number | null;
}
