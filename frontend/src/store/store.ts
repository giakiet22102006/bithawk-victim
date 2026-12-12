import { configureStore } from '@reduxjs/toolkit';
import auth from '@/features/auth.slice';
import debts from '@/features/debts.slice';

export const store = configureStore({ reducer: { auth, debts } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
