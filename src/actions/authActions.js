import setAuthToken from "../utils/setAuthToken";
import M from "materialize-css";
import {jwtDecode} from "jwt-decode";
import {
  GET_ERRORS,
  SET_CURRENT_USER,
  USER_LOADING,
  USER_LOADING_DONE
} from "./types";
import API from "./axios";
import { deleteCookie, setCookie } from "cookies-next";

export const registerUser = (userData, navigate) => 
  async (dispatch) => {
    try {
      dispatch(setUserLoading());
      const response = await API.post('/api/users/register', userData);
      
      if (response.status === 200) {
        dispatch({ type: USER_LOADING_DONE });
        M.toast({ html: 'Registration successful. Please log in.', classes: 'rounded cyan darken-2', displayLength: 3000 });
        navigate("/login");
      } else {
        const msg = response?.data?.detail || response?.data?.error || 'Registration failed';
        dispatch({ type: GET_ERRORS, payload: response.data });
        M.toast({ html: `Registration failed: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      }
    } catch (error) {
      const errData = error.response?.data;
      let msg = 'Registration failed';

      if (errData) {
        if (typeof errData === 'string') {
          msg = errData;
        } else if (errData.detail) {
          msg = errData.detail;
        } else if (errData.message) {
          msg = errData.message;
        } else if (errData.error) {
          msg = errData.error;
        } else {
          try {
            msg = JSON.stringify(errData);
          } catch (stringifyError) {
            msg = 'Registration failed - Invalid error format';
          }
        }
      }
      dispatch({ type: GET_ERRORS, payload: errData || { message: 'Registration failed' } });
      M.toast({ html: `Registration failed: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      dispatch({ type: USER_LOADING_DONE });
    }
  };

export const loginUser = (userData) => async (dispatch) => {
  dispatch(setUserLoading());
  try {
    const response = await API.post('/api/users/login', userData);
    if (response.status === 200) {
      const { token } = response.data;
      setCookie("jwtToken", token, { maxAge: 60 * 60 * 24 * 7 });
      setAuthToken(token);
      const decoded = jwtDecode(token);
      dispatch(setCurrentUser(decoded));
      M.toast({ html: 'Logged in successfully', classes: 'rounded cyan darken-2', displayLength: 2500 });
    } else {
      const msg = response?.data?.detail || response?.data?.error || 'Login failed';
      dispatch({ type: GET_ERRORS, payload: response.data });
      M.toast({ html: `Login failed: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
    }
  } catch (error) {
    const errData = error.response?.data;
      let msg = 'Login failed';

      if (errData) {
        if (typeof errData === 'string') {
          msg = errData;
        } else if (errData.detail) {
          msg = errData.detail;
        } else if (errData.message) {
          msg = errData.message;
        } else if (errData.error) {
          msg = errData.error;
        } else {
          try {
            msg = JSON.stringify(errData);
          } catch (stringifyError) {
            msg = 'Login failed - Invalid error format';
          }
        }
      }
    dispatch({ type: GET_ERRORS, payload: errData || { message: 'Login failed' } });
    M.toast({ html: `Login failed: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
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
  deleteCookie('jwtToken', {
    path: '/'
  });
  setAuthToken(false);
  dispatch(setCurrentUser({}));
};