import * as actionTypes from '@/actions/actionTypes';

const initialState = {
  roles: [],
  permissions: {}, // Map roleId -> permissions object
  loading: false,
  error: null,
};

export default (state = initialState, action = {}) => {
  switch (action.type) {
    case actionTypes.GET_ROLES_SUCCESS:
      return {
        ...state,
        roles: action.payload,
        error: null,
      };
    case actionTypes.GET_ROLES_FAILURE:
      return {
        ...state,
        error: action.payload,
      };
    case actionTypes.GET_PERMISSIONS_SUCCESS:
      return {
        ...state,
        permissions: {
          ...state.permissions,
          [action.payload.roleId]: action.payload.permissions,
        },
        error: null,
      };
    case actionTypes.GET_PERMISSIONS_FAILURE:
      return {
        ...state,
        error: action.payload,
      };
    default:
      return state;
  }
};
