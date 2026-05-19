// app/actions/notification.js
import * as actionTypes from './actionTypes';
import { NotificationService } from '@/services';

export const fetchNotifications = (userId, limit = 50, offset = 0) => {
  return async (dispatch) => {
    try {
      const data = await NotificationService.fetchNotifications(userId, limit, offset);
      if (data.status || data.success) {
        dispatch({
          type: actionTypes.FETCH_NOTIFICATIONS_SUCCESS,
          payload: data.notifications || data.data || [],
        });
      }
      return data;
    } catch (error) {
      console.error('Action fetchNotifications error:', error);
      return { success: false };
    }
  };
};

export const markAsRead = (userId, notificationId = null, markAll = false) => {
  return async (dispatch) => {
    // 1. Instant local update
    dispatch({
      type: 'MARK_AS_READ_LOCAL',
      payload: { notificationId, markAll }
    });

    try {
      // 2. Background sync with API
      const data = await NotificationService.markAsRead(userId, notificationId, markAll);
      // We don't necessarily need to fetch again here because we updated locally,
      // but we can do it to ensure sync.
      // dispatch(fetchNotifications(userId));
      return data;
    } catch (error) {
      console.error('Action markAsRead error:', error);
      return { success: false };
    }
  };
};
