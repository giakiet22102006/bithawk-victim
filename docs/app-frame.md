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

## Menu and sample pages

- The menu is `components/app/navItems.ts`. On phones and tablets, entries without `isTab` sit under "Thêm".
- Cài đặt (`pages/Settings`): income and extra payment are saved on the server; how early payments are flagged and whether the splash shows are kept in the browser (`utils/preferences.ts`). The CSV export is built in the browser.
- Chi tiêu và ví (`pages/Spending`) has no backend. Income, living costs and wallets are sample data from `utils/spendingMock.ts`, answered by `api-requests/spending.requests.ts`; replace that function when the API exists. Debt payments and what is still due come from the user's real debts.
- Kế hoạch trả nợ (`pages/Plan`) needs no backend of its own: it runs `utils/plan.ts` over the user's debts, with the same maths as the dashboard. Saving the extra amount uses the existing settings endpoint. "Khoản nhỏ trước" is only a comparison; the dashboard always pays the highest rate first.
- Đầu tư (`pages/Investments`) has no backend. The portfolio and the fear and greed score are sample data from `api-requests/investment.requests.ts`; the debt it compares against is the user's real costliest one. Allocation tables (`constants/investment.ts`) follow FinSight and are shared with the home page. The good and bad scenarios are a simple estimate, not a market model.
