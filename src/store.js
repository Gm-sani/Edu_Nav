import { configureStore } from "@reduxjs/toolkit";
import { applicationsApi } from "./services/applicationsApi";

export const store = configureStore({
  reducer: {
    [applicationsApi.reducerPath]: applicationsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(applicationsApi.middleware),
});

// Make store globally accessible for cache clearing
if (typeof window !== "undefined") {
  window.store = store;
}
