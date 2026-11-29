const BASE_URL = import.meta.env.PROD ? '/api' : 'http://localhost:5000/api';

export const apiFetch = async (endpoint, options = {}) => {
  let accessToken = localStorage.getItem('accessToken');

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  };

  let response = await fetch(`${BASE_URL}${endpoint}`, config);

  // If access token expired, attempt refresh once
  if (response.status === 401 && localStorage.getItem('refreshToken')) {
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') }),
    });

    if (refreshRes.ok) {
      const tokens = await refreshRes.json();
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
      response = await fetch(`${BASE_URL}${endpoint}`, config);
    } else {
      localStorage.clear();
      window.location.href = '/login';
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API Request Failed');
  }
  return data;
};