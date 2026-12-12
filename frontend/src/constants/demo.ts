/**
 * The seeded account the sign-in form starts with (see `npm run db:seed`), so a visitor can look around at once.
 * It is public by design. Set to null to leave the form empty, for example on a server with real users.
 */
export const DEMO_ACCOUNT: { email: string; password: string } | null = {
  email: 'finsight@gmail.com',
  password: 'Demo@123',
};
