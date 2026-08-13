import api, { useMock } from './api';
import { getUsers, saveUsers } from '../utils/mockDb';

const storeAuthSession = (token, user) => {
  localStorage.setItem('cm_token', token);
  localStorage.setItem('cm_user', JSON.stringify(user));
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

const clearAuthSession = () => {
  localStorage.removeItem('cm_token');
  localStorage.removeItem('cm_user');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const login = async (email, password) => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }

    const token = `mock-jwt-token-for-${user.id}`;
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.toUpperCase(),
      createdAt: user.createdAt,
    };

    storeAuthSession(token, userResponse);
    return { token, user: userResponse };
  } else {
    const data = await api.auth.login(email, password);
    const { token, user } = data;
    const normalizedUser = {
      ...user,
      id: user.id || user._id,
      role: user.role ? String(user.role).toUpperCase() : 'USER',
    };
    storeAuthSession(token, normalizedUser);
    return { token, user: normalizedUser };
  }
};

export const register = async (name, email, password, role = 'USER') => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());

    if (exists) {
      throw new Error('User already exists with this email.');
    }

    const newUser = {
      id: `usr-${users.length + 1}`,
      name,
      email,
      password,
      role: role.toUpperCase(),
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);

    const token = `mock-jwt-token-for-${newUser.id}`;
    const userResponse = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt,
    };

    storeAuthSession(token, userResponse);
    return { token, user: userResponse };
  } else {
    const data = await api.auth.register({ name, email, password, role });
    const { token, user } = data;
    const normalizedUser = {
      ...user,
      id: user.id || user._id,
      role: user.role ? String(user.role).toUpperCase() : 'USER',
    };
    storeAuthSession(token, normalizedUser);
    return { token, user: normalizedUser };
  }
};

export const logout = () => {
  clearAuthSession();
};

export const getMe = async () => {
  if (useMock) {
    const userStr = localStorage.getItem('cm_user') || localStorage.getItem('user');
    if (!userStr) throw new Error('Not authenticated');
    return JSON.parse(userStr);
  } else {
    const data = await api.auth.getCurrentUser();
    return data.user || data;
  }
};
