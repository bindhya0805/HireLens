import setAuthToken from "../utils/setAuthToken";
import {jwtDecode} from "jwt-decode";
import {
  GET_ERRORS,
  SET_CURRENT_USER,
  USER_LOADING,
  USER_LOADING_DONE
} from "./types";
import API from "./axios";

export const registerUser = (userData, navigate) => 
  async (dispatch) => {
    try {
      dispatch(setUserLoading());
      const response = await API.post('/api/users/register', userData);
      
      if (response.status === 200) {
        dispatch({ type: USER_LOADING_DONE });
        navigate("/login");
      } else {
        dispatch({
          type: GET_ERRORS,
          payload: response.data
        });
      }
    } catch (error) {
      dispatch({
        type: GET_ERRORS,
        payload: error.response?.data || { message: 'Registration failed' }
      });
      dispatch({ type: USER_LOADING_DONE });
    }
  };

export const loginUser = (userData) => async (dispatch) => {
  dispatch(setUserLoading());
  try {
    const response = await API.post('/api/users/login', userData);
    if (response.status === 200) {
      const { token } = response.data;
      localStorage.setItem("jwtToken", token);
      setAuthToken(token);
      const decoded = jwtDecode(token);
      dispatch(setCurrentUser(decoded));
    } else {
      dispatch({
        type: GET_ERRORS,
        payload: response.data
      });
    }
  } catch (error) {
    dispatch({
      type: GET_ERRORS,
      payload: error.response?.data || { message: 'Login failed' }
    });
  }
};

export const setCurrentUser = decoded => {
  return {
    type: SET_CURRENT_USER,
    payload: decoded
  };
};

export const setUserLoading = () => {
  return {
    type: USER_LOADING
  };
};

export const logoutUser = () => dispatch => {
  localStorage.removeItem("jwtToken");
  setAuthToken(false);
  dispatch(setCurrentUser({}));
};