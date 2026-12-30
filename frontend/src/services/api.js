import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function extractErrorMessage(err) {
  if (err.response?.data?.error) {
    return err.response.data.error;
  }
  if (err.response) {
    const statusText = err.response.statusText ? ` ${err.response.statusText}` : '';
    return `Backend request failed with HTTP ${err.response.status}${statusText}.`;
  }
  if (err.code === 'ECONNABORTED') {
    return 'Request timed out. Please confirm the C++ backend server is running.';
  }
  if (err.request) {
    return 'Unable to reach the C++ backend API. Make sure scheduler_api is running on port 8080.';
  }
  return err.message || 'An unexpected error occurred.';
}

export async function checkHealth() {
  try {
    const { data } = await api.get('/health');
    return data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

export async function fetchAlgorithms() {
  try {
    const { data } = await api.get('/algorithms');
    return data.algorithms || [];
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

export async function runSimulation(payload) {
  try {
    const { data } = await api.post('/simulate', payload);
    if (!data.success) {
      throw new Error(data.error || 'Simulation failed.');
    }
    return data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

export async function runComparison(payload) {
  try {
    const { data } = await api.post('/compare', payload);
    if (!data.success) {
      throw new Error(data.error || 'Comparison failed.');
    }
    return data.results || [];
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}
