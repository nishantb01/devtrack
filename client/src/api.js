import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// Attach the saved login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn an axios error into a readable message
export const errorMessage = (err) => {
  if (!err.response) return "Cannot reach the server. Check that the API is running on port 5000.";
  return err.response.data?.message || `Server error (${err.response.status}). Check the server terminal.`;
};

export default api;
