
import * as actionTypes from './actionTypes';

export const getProjects = (params = {}) => async (dispatch) => {
  dispatch({ type: actionTypes.GET_PROJECTS_START });
  try {
    const { user_id, role_name } = params;
    let url = 'https://buildncraft.in/api/admin/projects.php';
    
    const queryParams = [];
    if (user_id) queryParams.push(`user_id=${user_id}`);
    if (role_name) queryParams.push(`role_name=${role_name}`);
    
    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }

    const response = await fetch(url);
    const result = await response.json();
    if (result.status) {
      dispatch({
        type: actionTypes.GET_PROJECTS_SUCCESS,
        projects: result.projects,
        summary: result.summary,
      });
    } else {
      dispatch({
        type: actionTypes.GET_PROJECTS_FAILURE,
        error: result.message || 'Failed to fetch projects',
      });
    }
  } catch (error) {
    dispatch({
      type: actionTypes.GET_PROJECTS_FAILURE,
      error: error.message || 'Network error',
    });
  }
};
