import axios from "axios";
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:9091/api/v1";
const API = axios.create({
  baseURL: baseURL,
  withCredentials: true

})
API.interceptors.request.use((req) => {
  if (req.url.includes('/auth/login') || req.url.includes('/auth/signup') || req.url.includes('/hotels/all')) {
    return req;
  }
  const token = localStorage.getItem("token");
  if (token && token !== 'undefined' && token !== 'null') {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});
API.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/')) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post(`${baseURL}/auth/refresh`, {}, {
          withCredentials: true
        });

        const newToken = refreshResponse.data.token;

        localStorage.setItem('token', newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return API(originalRequest);

      } catch (refreshError) {

        console.error('Session expired. Please log in again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/';

        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default API;
