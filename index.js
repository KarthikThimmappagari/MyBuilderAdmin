/**
 * @format
 */

import { AppRegistry, View } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import App from './app/index.js';
import { name as appName } from './app.json';

// Register background handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('[DEBUG] Background Message Received:', JSON.stringify(remoteMessage, null, 2));
  
  const notifee = require('@notifee/react-native').default;
  const { AndroidImportance } = require('@notifee/react-native');

  const title = remoteMessage.notification?.title || remoteMessage.data?.title || 'New Update';
  const body = remoteMessage.notification?.body || remoteMessage.data?.body || remoteMessage.data?.message || '';

  if (title || body) {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'default',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
      },
    });
  }
});

// Notifee background events
notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;
  console.log('Notifee background event', type, notification);
});

AppRegistry.registerComponent(appName, () => App);
