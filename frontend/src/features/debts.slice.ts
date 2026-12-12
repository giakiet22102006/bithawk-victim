import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UserDebt } from '@/types/debt';
import { userChanged } from './auth.slice';

interface DebtsState {
  /** Undefined until loaded. */
  items?: UserDebt[];
}

const debtsSlice = createSlice({
  name: 'debts',
  initialState: {} as DebtsState,
  reducers: {
    debtsLoaded(state, { payload }: PayloadAction<UserDebt[]>) {
      state.items = payload;
    },
    /** Adds a new debt or replaces the one with the same id. */
    debtSaved(state, { payload }: PayloadAction<UserDebt>) {
      const items = state.items ?? [];
      const index = items.findIndex(({ id }) => id === payload.id);
      state.items = index === -1 ? [...items, payload] : items.with(index, payload);
    },
    debtRemoved(state, { payload }: PayloadAction<string>) {
      state.items = state.items?.filter(({ id }) => id !== payload);
    },
  },
  extraReducers: (builder) =>
    /* Signing out or switching account must not leave the previous user's debts on screen. */
    builder.addCase(userChanged, (state, { payload }) => (payload ? state : {})),
});

export const { debtsLoaded, debtSaved, debtRemoved } = debtsSlice.actions;
export default debtsSlice.reducer;
