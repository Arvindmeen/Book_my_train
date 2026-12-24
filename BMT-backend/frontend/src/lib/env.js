// Single place that reads build-time configuration.
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  googleClientId:
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    // Public OAuth client ID of the existing deployment; override via .env.
    '285711246913-fma3kt05h73e9vb8nsijut84obkmbsgo.apps.googleusercontent.com',
};
