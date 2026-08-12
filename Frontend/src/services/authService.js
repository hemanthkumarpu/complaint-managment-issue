import api, { useMock } from './api';
import { getUsers, saveUsers } from '../utils/mockDb';

export const login = async (email, password) => {
  if (useMock) {
    // Delay to simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error('Invalid email or password.');
    }

    if (user.password !== password) {
      throw new Error('Invalid email or password.');
    }

    // Return mock JWT and user info
    const token = `mock-jwt-token-for-${user.id}`;
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userResponse));

    return { token, user: userResponse };
  } else {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  }
};

export const register = async (name, email, password, role = 'user') => {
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
      password, // In a real backend this would be hashed
      role,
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

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userResponse));

    return { token, user: userResponse };
  } else {
    const response = await api.post('/auth/register', { name, email, password, role });
    const { token, user } = response.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getMe = async () => {
  if (useMock) {
    const userStr = localStorage.getItem('user');
    if (!userStr) throw new Error('Not authenticated');
    return JSON.parse(userStr);
  } else {
    const response = await api.get('/auth/me');
    return response.data;
  }
};
