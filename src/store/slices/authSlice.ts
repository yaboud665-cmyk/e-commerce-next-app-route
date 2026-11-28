import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  clearSession,
  decodeToken,
  getErrorMessage,
  getStoredUser,
  getToken,
  saveSession,
} from "@/lib/api";
import { authService } from "@/lib/services/auth";
import type { AuthSession, SignupPayload } from "@/lib/types";

type Status = "idle" | "loading" | "succeeded" | "failed";

interface AuthState {
  token: string | null;
  user: AuthSession["user"] | null;
  userId: string | null;
  status: Status;
  error: string | null;
  /** true once the persisted session has been read from localStorage */
  initialized: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  userId: null,
  status: "idle",
  error: null,
  initialized: false,
};

export const initializeAuth = createAsyncThunk("auth/initialize", async () => {
  const token = getToken();
  const user = getStoredUser();
  if (!token || !user) return null;
  const decoded = decodeToken(token);
  if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
    clearSession();
    return null;
  }
  return { token, user: { ...user, _id: user._id ?? decoded?.id } } as AuthSession;
});

export const login = createAsyncThunk<
  AuthSession,
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.signin(credentials);
    const decoded = decodeToken(res.token);
    const session: AuthSession = {
      token: res.token,
      user: { _id: decoded?.id, ...res.user },
    };
    saveSession(session);
    return session;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const register = createAsyncThunk<
  AuthSession,
  SignupPayload,
  { rejectValue: string }
>("auth/register", async (payload, { rejectWithValue }) => {
  try {
    const res = await authService.signup(payload);
    const decoded = decodeToken(res.token);
    const session: AuthSession = {
      token: res.token,
      user: { _id: decoded?.id, ...res.user },
    };
    saveSession(session);
    return session;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      clearSession();
      state.token = null;
      state.user = null;
      state.userId = null;
      state.status = "idle";
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    setUser(state, action: PayloadAction<Partial<AuthSession["user"]>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        saveSession({ token: state.token ?? "", user: state.user });
      }
    },
  },
  extraReducers(builder) {
    builder
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.initialized = true;
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.userId = action.payload.user._id ?? null;
          state.status = "succeeded";
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.initialized = true;
      })
      .addMatcher(
        (action) => [login.pending.type, register.pending.type].includes(action.type),
        (state) => {
          state.status = "loading";
          state.error = null;
        },
      )
      .addMatcher(
        (action) => [login.fulfilled.type, register.fulfilled.type].includes(action.type),
        (state, action: PayloadAction<AuthSession>) => {
          state.status = "succeeded";
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.userId = action.payload.user._id ?? null;
        },
      )
      .addMatcher(
        (action) => [login.rejected.type, register.rejected.type].includes(action.type),
        (state, action: PayloadAction<string | undefined>) => {
          state.status = "failed";
          state.error = action.payload ?? "Request failed";
        },
      );
  },
});

export const { logout, clearAuthError, setUser } = authSlice.actions;
export default authSlice.reducer;

export const selectIsAuthenticated = (state: { auth: AuthState }) => Boolean(state.auth.token);
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
