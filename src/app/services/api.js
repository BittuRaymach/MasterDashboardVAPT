import axios from 'axios';
import { BASE_URL } from '../../constant/path';

const commonConfig = {
  timeout: 300000,
  withCredentials: true,
};

const createApiInstance = (baseURL) => {
  const instance = axios.create({ baseURL, ...commonConfig });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error('Unauthorized! Redirecting to login.');
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export const api = createApiInstance('https://uatstatmachapi.airindiaexpress.com');
export const aixApi = createApiInstance(`${BASE_URL}`);