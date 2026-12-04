/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

// Build-time variable used by src/content/qrlibre.ts to point the download
// button at a specific APK without editing code.
interface ImportMetaEnv {
  readonly PUBLIC_APK_URL?: string;
}
