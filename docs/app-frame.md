# Signed-in app frame

| Part | File |
|------|------|
| Header: page name, next payment, bell, account menu | `frontend/src/components/app/AppHeader.tsx` |
| Footer | `frontend/src/components/app/AppFooter.tsx` |
| Splash screen | `frontend/src/components/app/SplashScreen.tsx`, `frontend/src/hooks/useSplash.ts` |

- The splash screen shows on arriving in the app, at most once every 30 minutes per account (`utils/splash.ts`). A press or Esc skips it, and the account menu can replay it.
- Dashboard entrances are CSS animations named `animate-enter-*` in `styles/global.css`, plus `useCountUp` for numbers and the hawk's climb. Both wait while the splash screen covers the page (`hooks/useIntro.ts`).
- Visitors who ask for reduced motion get a short, still splash and no entrances.
- The sign-in form starts with the seeded demo account. Set `DEMO_ACCOUNT` in `frontend/src/constants/demo.ts` to null before putting the app where real users are.
