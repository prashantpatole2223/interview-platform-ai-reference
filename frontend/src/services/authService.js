import api from './api';

export const signup = async ({ name, email, password, role }) => {
  const { data } = await api.post('/auth/signup', { name, email, password, role });
  return data.data; // { user, accessToken }
};

export const login = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data; // { user, accessToken }
};

export const logout = async () => {
  await api.post('/auth/logout');
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data.data.user;
};

export const refreshAccessToken = async () => {
  const { data } = await api.post('/auth/refresh');
  return data.data; // { user, accessToken }
};
