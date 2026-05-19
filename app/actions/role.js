import * as actionTypes from './actionTypes';

// Action Creators
const getRolesSuccess = (roles) => ({
  type: actionTypes.GET_ROLES_SUCCESS,
  payload: roles,
});

const getRolesFailure = (error) => ({
  type: actionTypes.GET_ROLES_FAILURE,
  payload: error,
});

const getPermissionsSuccess = (permissions, roleId) => ({
  type: actionTypes.GET_PERMISSIONS_SUCCESS,
  payload: { permissions, roleId },
});

const getPermissionsFailure = (error) => ({
  type: actionTypes.GET_PERMISSIONS_FAILURE,
  payload: error,
});

// Thunks
export const getRoles = () => {
  return async (dispatch) => {
    try {
      const response = await fetch('https://buildncraft.in/api/admin/get_roles', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.status) {
        dispatch(getRolesSuccess(data.roles));
      } else {
        dispatch(getRolesFailure(data.message || 'Failed to fetch roles'));
      }
    } catch (error) {
      console.error('getRoles error:', error);
      dispatch(getRolesFailure('Network error'));
    }
  };
};


export const getPermissions = (roleId) => {
  return async (dispatch) => {
    try {
      const response = await fetch(`https://buildncraft.in/api/admin/get_permissions?role_id=${roleId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.status) {
        console.log("data--", data);
        dispatch(getPermissionsSuccess(data, roleId));
      } else {
        dispatch(getPermissionsFailure(data.message || 'Failed to fetch permissions'));
      }
    } catch (error) {
      console.error('getPermissions error:', error);
      dispatch(getPermissionsFailure('Network error'));
    }
  };
};
