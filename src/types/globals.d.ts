export {};

declare global {
  interface Window {
    __RECTIFY_INJECTED?: boolean;
    __RECTIFY_URLCHANGE_LISTENER_INSTALLED?: boolean;
  }

  // Chrome extension global
  const chrome: any;
}
