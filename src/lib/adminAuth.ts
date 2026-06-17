// Simpele admin-toegang voor de MVP: wachtwoord uit de env-variabele.
// Voor productie: vervang dit door echte Supabase-auth + rollen.
const KEY = 'kazou.admin'

export function adminPassword(): string {
  return import.meta.env.VITE_ADMIN_PASSWORD || 'changeme'
}

export function login(password: string): boolean {
  if (password === adminPassword()) {
    sessionStorage.setItem(KEY, '1')
    return true
  }
  return false
}

export function isAdmin(): boolean {
  return sessionStorage.getItem(KEY) === '1'
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(KEY)
}
