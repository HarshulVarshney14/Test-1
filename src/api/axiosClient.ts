import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.REACT_APP_SERVER,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("phoenixLoginToken");
   const email = localStorage.getItem("LoginEmail");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers["X-ltid"] = email;
  }
  return config;
});

export default axiosClient;
