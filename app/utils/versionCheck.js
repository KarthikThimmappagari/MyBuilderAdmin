import VersionCheck from 'react-native-version-check';
import { Linking, Platform } from 'react-native';

/**
 * Checks if a new version is available on the store.
 * @returns {Promise<{isNeeded: boolean, currentVersion: string, latestVersion: string, storeUrl: string} | null>}
 */
export const checkVersion = async () => {
  try {
    const updateNeeded = await VersionCheck.needUpdate();
    return updateNeeded;
  } catch (error) {
    console.warn('Version check failed:', error);
    return null;
  }
};

/**
 * Opens the app store page for the app.
 * @param {string} [storeUrl] - Optional URL to open directly.
 */
export const openStore = async (storeUrl) => {
  if (storeUrl) {
    await Linking.openURL(storeUrl);
  } else {
    const packageName = await VersionCheck.getPackageName();
    if (Platform.OS === 'android') {
      await Linking.openURL(`market://details?id=${packageName}`);
    } else {
      const appID = await VersionCheck.getAppID();
      // Fallback for iOS if no URL provided
      if (appID) {
        await Linking.openURL(`itms-apps://itunes.apple.com/app/id${appID}`);
      } else {
        console.warn("Could not determine iOS App ID");
      }
    }
  }
};
