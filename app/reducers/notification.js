// app/reducers/notification.js
import * as actionTypes from '@/actions/actionTypes';

const initialState = {
  notifications: [],
  unreadCount: 0,
};

export default (state = initialState, action) => {
  switch (action.type) {
    case actionTypes.FETCH_NOTIFICATIONS_SUCCESS:
      const notifications = action.payload || [];
      // Robust check for "0", 0, false, or null/undefined
      const unreadCount = notifications.filter(notif => 
        notif.is_read == 0 || notif.is_read === false || notif.is_read === '0'
      ).length;
      return {
        ...state,
        notifications,
        unreadCount,
      };
    case actionTypes.INCREMENT_UNREAD_COUNT:
      return {
        ...state,
        unreadCount: state.unreadCount + 1,
      };
    case 'MARK_AS_READ_LOCAL':
      const { notificationId, markAll } = action.payload;
      const updatedNotifications = state.notifications.map(notif => {
        if (markAll || notif.id === notificationId) {
          return { ...notif, is_read: true };
        }
        return notif;
      });
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: markAll ? 0 : Math.max(0, state.unreadCount - 1),
      };
    case 'ADD_NOTIFICATION_LOCAL':
      const newNotif = action.payload;
      // Prevent duplicates
      if (state.notifications.find(n => n.id === newNotif.id)) return state;
      return {
        ...state,
        notifications: [newNotif, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      };
    case actionTypes.LOGOUT:
      return initialState;
    default:
      return state;
  }
};
