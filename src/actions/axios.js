import axios from 'axios';
import { getCookie } from 'cookies-next';
import API_BASE_URL from '../config/api';

const API = axios.create({
    baseURL: API_BASE_URL,
});

API.interceptors.request.use(
    (req) => {
        const token = getCookie('token') ;
        req.headers.Authorization = token && `Bearer ${token}`;

        return req;
    },
    (error) => {
        return Promise.reject(error);
    }
);

API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default API;
