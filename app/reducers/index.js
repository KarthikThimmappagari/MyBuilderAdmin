import { combineReducers } from 'redux';
import AuthReducer from './auth';
import ApplicationReducer from './application';
import RoleReducer from './role';
import ProjectReducer from './project';
import NotificationReducer from './notification';

export default combineReducers({
  auth: AuthReducer,
  application: ApplicationReducer,
  role: RoleReducer,
  project: ProjectReducer,
  notification: NotificationReducer,
});
