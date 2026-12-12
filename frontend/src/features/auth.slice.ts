import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '@/types/auth';

interface AuthState {
  /** Undefined until the server has answered, null for guests. */
  user?: AuthUser | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {} as AuthState,
  reducers: {
    userChanged(state, { payload }: PayloadAction<AuthUser | null>) {
      state.user = payload;
    },
    /** The answer to the check on page load. Ignored if the visitor signed in meanwhile. */
    sessionLoaded(state, { payload }: PayloadAction<AuthUser | null>) {
      if (state.user === undefined) state.user = payload;
    },
  },
});

export const { userChanged, sessionLoaded } = authSlice.actions;
export default authSlice.reducer;
