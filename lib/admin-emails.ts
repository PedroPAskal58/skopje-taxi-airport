export function configuredAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean)
}

// The sign-up page is public and addresses are not verified, so on a live site only the
// addresses in ADMIN_EMAILS may create an account. Without ADMIN_EMAILS nobody can, which
// stops a stranger from registering first and reading the bookings. Development keeps the
// open sign-up so a fresh copy of the project still works.
export function canRegister(email: string) {
  const allowed = configuredAdminEmails()
  if (allowed.length > 0) return allowed.includes(email.trim().toLowerCase())
  return process.env.NODE_ENV !== 'production'
}
