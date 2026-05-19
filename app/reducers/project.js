
import * as actionTypes from '../actions/actionTypes';

const initialState = {
  list: [],
  summary: null,
  loading: false,
  error: null,
};

const ProjectReducer = (state = initialState, action) => {
  switch (action.type) {
    case actionTypes.GET_PROJECTS_START:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case actionTypes.GET_PROJECTS_SUCCESS:
      return {
        ...state,
        list: action.projects,
        summary: action.summary,
        loading: false,
        error: null,
      };
    case actionTypes.GET_PROJECTS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error,
      };
    case actionTypes.LOGOUT:
      return initialState;
    default:
      return state;
  }
};

export default ProjectReducer;
