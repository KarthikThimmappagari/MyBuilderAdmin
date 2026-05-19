export const userSelect = (state) => state.auth.user;

export const languageSelect = (state) => state.application.language;
export const getInto = (state) => state.application.intro;
export const getAuthState = (state) => state.auth;
export const isAuthenticated = (state) => state.auth.isAuthenticated;
export const getCurrentUser = (state) => state.auth.user;
export const getAuthToken = (state) => state.auth.token;
export const getAuthLoading = (state) => state.auth.loading;
export const getAuthError = (state) => state.auth.error;