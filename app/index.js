import React, { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Utils from '@/utils';
import { checkVersion, openStore } from '@/utils/versionCheck';
import UpdateModal from '@/components/UpdateModal';
import App from './navigation';
import { persistor, store } from './store';

LogBox.ignoreAllLogs();

Utils.setupLayoutAnimation();

// Simple loading component for PersistGate
const LoadingComponent = () => null; // Or your custom loading screen

const Mazi = () => {
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [versionInfo, setVersionInfo] = useState(null);

  useEffect(() => {
    // Initialize Push Notifications
    const initNotifications = async () => {
      try {
        console.log('------------------------------------');
        console.log('[DEBUG] STARTING NOTIFICATION INIT');
        console.log('------------------------------------');
        
        const { NotificationService } = require('@/services');
        await NotificationService.initialize();
        
        console.log('[DEBUG] Requesting Permission...');
        const hasPermission = await NotificationService.requestUserPermission();
        console.log('[DEBUG] Has Permission:', hasPermission);
        
        if (hasPermission) {
          const token = await NotificationService.getFcmToken();
          const userStr = await AsyncStorage.getItem('user');
          if (userStr && token) {
            const user = JSON.parse(userStr);
            const userId = user.id || user.user_id;
            if (userId) {
              console.log('[DEBUG] Registering token for user:', userId);
              NotificationService.registerDeviceToken(userId, token);
            }
          }
        }
      } catch (err) {
        console.error('[DEBUG] Notification Init Error:', err);
      }
    };

    initNotifications();

    const checkAppVersion = async () => {
      const res = await checkVersion();
      if (res && res.isNeeded) {
        setVersionInfo(res);
        setUpdateModalVisible(true);
      }
    };
    checkAppVersion();
  }, []);

  const handleUpdate = () => {
    if (versionInfo?.storeUrl) {
      openStore(versionInfo.storeUrl);
    } else {
      openStore(); // Fallback
    }
  };

  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingComponent />} persistor={persistor}>
        <SafeAreaProvider>
          <App />
          <UpdateModal
            isVisible={updateModalVisible}
            currentVersion={versionInfo?.currentVersion}
            latestVersion={versionInfo?.latestVersion}
            onUpdate={handleUpdate}
            onCancel={() => setUpdateModalVisible(false)}
          />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
};

export default Mazi;