export const GITHUB_REPO_URL = "https://github.com/andhikamarcella/h2h-web";
export const HEARTFLIX_APP_VERSION = "1.1.0";

export const HEARTFLIX_DOWNLOADS = {
  version: HEARTFLIX_APP_VERSION,
  releasesPageUrl: `${GITHUB_REPO_URL}/releases/latest`,
  allReleasesUrl: `${GITHUB_REPO_URL}/releases`,
  androidApkFileName: `Heartflix-${HEARTFLIX_APP_VERSION}-Android-GoogleTV-Universal.apk`,
  androidApkUrl: `${GITHUB_REPO_URL}/releases/download/v${HEARTFLIX_APP_VERSION}/Heartflix-${HEARTFLIX_APP_VERSION}-Android-GoogleTV-Universal.apk`,
  windowsExeFileName: `Heartflix-Setup-${HEARTFLIX_APP_VERSION}-Windows.exe`,
  windowsExeUrl: `${GITHUB_REPO_URL}/releases/download/v${HEARTFLIX_APP_VERSION}/Heartflix-Setup-${HEARTFLIX_APP_VERSION}-Windows.exe`,
} as const;
