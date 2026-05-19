import * as actionTypes from './actionTypes';
import { RoleActions } from '@/actions';
import AsyncStorage from '@react-native-async-storage/async-storage';


const onLoginSuccess = (user, token) => {
  return {
    type: actionTypes.LOGIN_SUCCESS,
    payload: {
      user,
      token,
      isAuthenticated: true,
    },
  };
};

const onLoginFailure = (error) => {
  return {
    type: actionTypes.LOGIN_FAILURE,
    payload: error,
  };
};

const onLogout = () => {
  return {
    type: actionTypes.LOGOUT,
  };
};

export const authentication = (credentials) => {
  return async (dispatch) => {
    try {
      // Dummy Admin Login Check (Commented out to use real API)
      /*
      if (credentials.phone === 'admin' && credentials.password === 'admin') {
        const dummyUser = {
          id: 'admin_1',
          first_name: 'Admin',
          last_name: 'User',
          phone: 'admin',
          role: 'admin',
          party_id: 'dummy_party_id'
        };
        const dummyToken = 'dummy_admin_token';

        await AsyncStorage.setItem('user', JSON.stringify(dummyUser));
        await AsyncStorage.setItem('token', dummyToken);

        dispatch(onLoginSuccess(dummyUser, dummyToken));
        return { success: true, data: { user: dummyUser, token: dummyToken } };
      }
      */

      const response = await fetch('https://buildncraft.in/api/admin/login.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          phone: credentials.phone,
          password: credentials.password,
        }),
      });

      const data = await response.json();
      console.log("data", data);
      console.log("response", response);

      if (response.ok && (data.status || data.success)) {
        // Prepare user data, merging role if separate
        const userData = data.user || {};
        if (data.role && !userData.role) {
          userData.role = data.role;
        }

        // Store in AsyncStorage for persistence
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        if (data.token) {
          await AsyncStorage.setItem('token', data.token);
        }

        // Dispatch to Redux store
        console.log("LOGIN_SUCCESS");

        dispatch(onLoginSuccess(userData, data?.token));
        console.log("userData", userData);
        console.log("data?.token", data?.token);
        // Push Notification Registration
        try {
          const { NotificationService } = require('@/services');
          const token = await NotificationService.getFcmToken();
          const userId = userData.login_user_id || userData.login_user_id;
          if (token && userId) {
            await NotificationService.registerDeviceToken(userId, token);
          }
        } catch (error) {
          console.error('Push registration error:', error);
        }

        // FETCH PERMISSIONS FOR THE LOGGED IN USER
        if (userData.role_id) {
          console.log("userData.role_id", userData.role_id);
          dispatch(RoleActions.getPermissions(userData.role_id));
        }

        return { success: true, data };
      } else {
        const errorMessage = data.message || data.error || 'Login failed';
        dispatch(onLoginFailure(errorMessage));
        return { success: false, message: errorMessage };
      }
    } catch (error) {
      dispatch(onLoginFailure('Network error'));
      return { success: false, message: 'Network error' };
    }
  };
};

// keep your other imports & helpers above
export const logout = () => {
  return async (dispatch, getState) => {
    try {
      console.log('LOGGING OUT');

      const state = getState();
      const user = state.auth.user;
      const userId = user?.login_user_id || user?.user_id;

      // 1. Optimistic Logout (UI update immediately)
      dispatch(onLogout());

      // 2. Fetch FCM Token for deactivation
      let deviceToken = null;
      try {
        const { NotificationService } = require('@/services');
        deviceToken = await NotificationService.getFcmToken();
      } catch (tokenError) {
        console.error('Error getting FCM token for logout:', tokenError);
      }

      // 2. Call Logout API (Backend) to deactivate token
      if (userId && deviceToken) {
        try {
          const response = await fetch('https://buildncraft.in/api/admin/logout.php', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({
              login_user_id: userId,
              device_token: deviceToken,
            }),
          });
          const data = await response.json();
          console.log('Backend logout response:', data);
        } catch (apiError) {
          console.error('Backend logout API error:', apiError);
        }
      }

      // 3. Clear Manual Async Storage Keys
      await AsyncStorage.multiRemove(['user', 'token', 'registered_fcm_token']);

      console.log('Logout complete: User data and token cleared.');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
};


export const checkAuthentication = () => {
  return async (dispatch) => {
    try {
      const user = await AsyncStorage.getItem('user');
      const token = await AsyncStorage.getItem('token');

      if (user && token) {
        const parsedUser = JSON.parse(user);
        dispatch(onLoginSuccess(parsedUser, token));

        // Refetch permissions if user is logged in
        if (parsedUser.role_id) {
          dispatch(RoleActions.getPermissions(parsedUser.role_id));
        }
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
    }
  };
};