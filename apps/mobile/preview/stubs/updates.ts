export const reloadAsync = () => Promise.resolve();
export const useUpdates = () => ({
  currentlyRunning: { isEmbeddedLaunch: true, runtimeVersion: 'preview' },
  isUpdatePending: false,
});
