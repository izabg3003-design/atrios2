// Armazenamento de token Bearer exclusivamente em memória JS/React (nunca em localStorage/sessionStorage)
type AuthRole = 'master' | 'user' | 'affiliate' | null;

let currentAuthToken: string | null = null;
let currentAuthRole: AuthRole = null;
let currentAuthCompanyId: string | null = null;
let currentAuthEmail: string | null = null;

export function setAuthSession(params: {
  token: string;
  role: 'master' | 'user' | 'affiliate';
  companyId?: string | null;
  email?: string | null;
}) {
  currentAuthToken = params.token;
  currentAuthRole = params.role;
  currentAuthCompanyId = params.companyId || null;
  currentAuthEmail = params.email || null;
}

export function clearAuthSession() {
  currentAuthToken = null;
  currentAuthRole = null;
  currentAuthCompanyId = null;
  currentAuthEmail = null;
}

export function getAuthToken(): string | null {
  return currentAuthToken;
}

export function getAuthRole(): AuthRole {
  return currentAuthRole;
}

export function getAuthCompanyId(): string | null {
  return currentAuthCompanyId;
}

export function getAuthEmail(): string | null {
  return currentAuthEmail;
}

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (currentAuthToken) {
    headers['Authorization'] = `Bearer ${currentAuthToken}`;
  }
  return headers;
}
