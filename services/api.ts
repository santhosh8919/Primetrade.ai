
import { User, Task, Note } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';
const IS_MOCK = true;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getStorageItem = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
const setStorageItem = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

export const apiService = {
  // --- Auth ---
  login: async (email: string, password: string): Promise<{ user: User; token: string }> => {
    if (IS_MOCK) {
      await sleep(800);
      const users = getStorageItem('mock_users');
      const user = users.find((u: any) => u.email === email);
      if (!user) throw new Error('User not found. Try signing up!');
      return { user, token: 'mock-jwt-token-' + Date.now() };
    }
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  signup: async (name: string, email: string, password: string): Promise<{ user: User; token: string }> => {
    if (IS_MOCK) {
      await sleep(800);
      const users = getStorageItem('mock_users');
      if (users.find((u: any) => u.email === email)) throw new Error('User already exists');
      const newUser = { id: Date.now().toString(), name, email, createdAt: new Date().toISOString() };
      users.push(newUser);
      setStorageItem('mock_users', users);
      return { user: newUser, token: 'mock-jwt-token-' + Date.now() };
    }
    const res = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) throw new Error('Signup failed');
    return res.json();
  },

  updateProfile: async (token: string, name: string): Promise<User> => {
    if (IS_MOCK) {
      await sleep(600);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...user, name };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      const users = getStorageItem('mock_users');
      const index = users.findIndex((u: any) => u.email === user.email);
      if (index !== -1) users[index].name = name;
      setStorageItem('mock_users', users);
      
      return updatedUser;
    }
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name })
    });
    return res.json();
  },

  // --- Tasks ---
  getTasks: async (token: string): Promise<Task[]> => {
    if (IS_MOCK) {
      await sleep(500);
      return getStorageItem('mock_tasks');
    }
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  createTask: async (token: string, task: Partial<Task>): Promise<Task> => {
    if (IS_MOCK) {
      await sleep(400);
      const tasks = getStorageItem('mock_tasks');
      const newTask = { ...task, id: Date.now().toString(), createdAt: new Date().toISOString() } as Task;
      tasks.push(newTask);
      setStorageItem('mock_tasks', tasks);
      return newTask;
    }
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(task)
    });
    return res.json();
  },

  updateTask: async (token: string, id: string, updates: Partial<Task>): Promise<Task> => {
    if (IS_MOCK) {
      const tasks = getStorageItem('mock_tasks');
      const index = tasks.findIndex((t: Task) => t.id === id);
      tasks[index] = { ...tasks[index], ...updates };
      setStorageItem('mock_tasks', tasks);
      return tasks[index];
    }
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  deleteTask: async (token: string, id: string): Promise<void> => {
    if (IS_MOCK) {
      const tasks = getStorageItem('mock_tasks');
      setStorageItem('mock_tasks', tasks.filter((t: Task) => t.id !== id));
      return;
    }
    await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  },

  // --- Notes ---
  getNotes: async (token: string): Promise<Note[]> => {
    if (IS_MOCK) {
      await sleep(500);
      return getStorageItem('mock_notes');
    }
    const res = await fetch(`${API_BASE_URL}/notes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  createNote: async (token: string, note: Partial<Note>): Promise<Note> => {
    if (IS_MOCK) {
      await sleep(400);
      const notes = getStorageItem('mock_notes');
      const newNote = { ...note, id: Date.now().toString(), createdAt: new Date().toISOString() } as Note;
      notes.push(newNote);
      setStorageItem('mock_notes', notes);
      return newNote;
    }
    const res = await fetch(`${API_BASE_URL}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(note)
    });
    return res.json();
  },

  updateNote: async (token: string, id: string, updates: Partial<Note>): Promise<Note> => {
    if (IS_MOCK) {
      const notes = getStorageItem('mock_notes');
      const index = notes.findIndex((n: Note) => n.id === id);
      notes[index] = { ...notes[index], ...updates };
      setStorageItem('mock_notes', notes);
      return notes[index];
    }
    const res = await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  deleteNote: async (token: string, id: string): Promise<void> => {
    if (IS_MOCK) {
      const notes = getStorageItem('mock_notes');
      setStorageItem('mock_notes', notes.filter((n: Note) => n.id !== id));
      return;
    }
    await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }
};
