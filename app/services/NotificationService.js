import messaging from '@react-native-firebase/messaging';
import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import { store } from '@/store';
import * as rootNavigation from '@/navigation/rootNavigation';
import * as actionTypes from '@/actions/actionTypes';

const BASE_URL = 'https://buildncraft.in/api';

class NotificationService {
  /**
   * Request push notification permission
   */
  async requestUserPermission() {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const { PermissionsAndroid } = require('react-native');
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Android 13+ Notification permission granted');
        return true;
      }
      return false;
    }

    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Authorization status:', authStatus);
      return true;
    }
    return false;
  }

  /**
   * Get FCM Token
   */
  async getFcmToken() {
    try {
      console.log('[DEBUG] Requesting FCM token from Firebase...');
      // Ensure device is registered for remote messages
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await messaging().registerDeviceForRemoteMessages();
      }
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        console.warn('************************************************');
        console.warn('  FCM DEVICE TOKEN:');
        console.warn('  ' + fcmToken);
        console.warn('************************************************');
        return fcmToken;
      } else {
        console.warn('[DEBUG] No token returned from Firebase.');
      }
    } catch (error) {
      console.error('[DEBUG] Error getting FCM token:', error);
    }
    return null;
  }

  /**
   * Register Device Token with Backend
   */
  async registerDeviceToken(userId, token) {
    if (!userId || !token) return;

    try {
      const response = await fetch(`${BASE_URL}/admin/register_device_token.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login_user_id: userId,
          device_token: token,
          app_type: 'admin',
        }),
      });

      const data = await response.json();
      console.log('Register Device Token Response:', data);

      if (data.status || data.success) {
        await AsyncStorage.setItem('registered_fcm_token', token);
      }
      return data;
    } catch (error) {
      console.error('Error registering device token:', error);
    }
  }

  /**
   * Fetch Notifications
   */
  async fetchNotifications(userId, limit = 50, offset = 0) {
    try {
      const response = await fetch(
        `${BASE_URL}/get_notifications.php?login_user_id=${userId}&app_type=admin&limit=${limit}&offset=${offset}`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return { success: false, data: [] };
    }
  }

  /**
   * Mark Notification as Read
   */
  async markAsRead(userId, notificationId = null, markAll = false) {
    try {
      const body = {
        login_user_id: userId,
        app_type: 'admin',
      };

      if (markAll) {
        body.mark_all = true;
      } else {
        body.notification_id = notificationId;
      }

      const response = await fetch(`${BASE_URL}/mark_notification_read.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false };
    }
  }

  /**
   * Send Notification (Manual)
   */
  async sendNotification(payload) {
    try {
      const response = await fetch(`${BASE_URL}/admin/send_notification.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending notification:', error);
      return { success: false };
    }
  }

  /**
   * Initialize Notification Listeners
   */
  async initialize(onNotificationReceived) {
    try {
      console.log('[DEBUG] initialize: Loading notifee...');
      const notifee = require('@notifee/react-native').default;
      const { AndroidImportance } = require('@notifee/react-native');

      console.log('[DEBUG] initialize: Creating channel...');
      // Create a channel (required for Android)
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });

      console.log('[DEBUG] initialize: Setting presentation options...');
      // Set iOS foreground presentation options
      if (Platform.OS === 'ios') {
        await messaging().setForegroundNotificationPresentationOptions({
          alert: true,
          badge: true,
          sound: true,
        });
      }

      console.log('[DEBUG] initialize: Setting onMessage listener...');
      // When the app is in foreground
      messaging().onMessage(async remoteMessage => {
        console.warn('------------------------------------');
        console.warn('[FCM] MESSAGE RECEIVED IN FOREGROUND');
        console.warn('------------------------------------');

        const title = remoteMessage.notification?.title || remoteMessage.data?.title || 'New Notification';
        const body = remoteMessage.notification?.body || remoteMessage.data?.body || remoteMessage.data?.message || '';

        // 1. Display the popup/banner
        await notifee.displayNotification({
          title: title,
          body: body,
          android: {
            channelId: 'default',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        });

        // 2. Inject into local state immediately for instant UI update
        const localNotif = {
          id: remoteMessage.messageId || Date.now().toString(),
          title: title,
          message: body,
          is_read: false,
          created_at: moment().format('YYYY-MM-DD HH:mm:ss'),
          ...(remoteMessage.data || {})
        };
        store.dispatch({ type: 'ADD_NOTIFICATION_LOCAL', payload: localNotif });

        // 3. Sync full list from API
        const state = store.getState();
        const userId = state.auth.user?.login_user_id || state.auth.user?.user_id;
        if (userId) {
          console.warn('[FCM] Refreshing notifications for user:', userId);
          // To avoid circular dependency with @/actions, we call the API service directly
          this.fetchNotifications(userId).then(data => {
            if (data.status || data.success) {
              store.dispatch({
                type: 'FETCH_NOTIFICATIONS_SUCCESS',
                payload: data.notifications || data.data || [],
              });
            }
          });
        }

        if (onNotificationReceived) {
          onNotificationReceived(remoteMessage);
        }
      });

      console.log('[DEBUG] initialize: Setting background listeners...');
      // When the app is opened from a quit state
      messaging()
        .getInitialNotification()
        .then(remoteMessage => {
          if (remoteMessage) {
            console.log('Initial Notification:', remoteMessage);
          }
        });

      // When the app is in background but not quit
      messaging().onNotificationOpenedApp(remoteMessage => {
        console.log('Notification caused app to open from background:', remoteMessage);
        this.handleNavigation(remoteMessage);
      });

      // Token refresh listener
      messaging().onTokenRefresh(token => {
        console.warn('************************************************');
        console.warn('  FCM TOKEN REFRESHED:');
        console.warn('  ' + token);
        console.warn('************************************************');
        this.handleTokenRefresh(token);
      });

      console.log('[DEBUG] initialize: SUCCESS');
    } catch (error) {
      console.error('[DEBUG] initialize: FAILED', error);
      const { Alert } = require('react-native');
      Alert.alert('Notification Init Error', error.message);
    }
  }

  async handleTokenRefresh(token) {
    const userStr = await AsyncStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.login_user_id || user.login_user_id) {
        this.registerDeviceToken(user.login_user_id || user.login_user_id, token);
      }
    }
  }

  handleNavigation(remoteMessage) {
    const { data } = remoteMessage;
    const screen = data?.screen || 'ENotification';
    console.log('[DEBUG] Navigating to:', screen);
    rootNavigation.navigate(screen);
  }
}

export default new NotificationService();
