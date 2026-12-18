import axios from 'axios';

// Single configured Axios instance. In dev the Vite proxy handles "/api".
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

/** Turns any Axios error into { message, fieldErrors } for the UI. */
export function getErrorMessage(err) {
  if (err.response?.data) {
    const { message, errors } = err.response.data;
    return { message: message || 'The request failed.', fieldErrors: errors || {} };
  }
  if (err.code === 'ECONNABORTED') {
    return { message: 'The server took too long to respond. Try again.', fieldErrors: {} };
  }
  return {
    message: 'Cannot reach the server. Check that the backend is running.',
    fieldErrors: {},
  };
}

export default client;
