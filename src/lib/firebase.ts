// MOCK AUTHENTICATION - For demo/testing without Firebase
// Replace with real Firebase config when ready

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

// Mock users storage (in-memory)
const mockUsers: Map<string, { email: string; password: string; user: User }> = new Map();
let currentUser: User | null = null;
let authCallback: ((user: User | null) => void) | null = null;

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const signup = async (email: string, password: string): Promise<User> => {
  await delay(800); // Simulate API call
  
  if (mockUsers.has(email)) {
    throw new Error('Email already in use');
  }
  
  const user: User = {
    uid: Math.random().toString(36).substring(2, 15),
    email,
    displayName: null,
  };
  
  mockUsers.set(email, { email, password, user });
  currentUser = user;
  
  if (authCallback) authCallback(user);
  return user;
};

export const login = async (email: string, password: string): Promise<User> => {
  await delay(800); // Simulate API call
  
  const userData = mockUsers.get(email);
  if (!userData) {
    throw new Error('User not found');
  }
  
  if (userData.password !== password) {
    throw new Error('Invalid password');
  }
  
  currentUser = userData.user;
  if (authCallback) authCallback(userData.user);
  return userData.user;
};

export const logout = async (): Promise<void> => {
  await delay(500);
  currentUser = null;
  if (authCallback) authCallback(null);
};

export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  authCallback = callback;
  // Call immediately with current state
  callback(currentUser);
  
  // Return unsubscribe function
  return () => {
    authCallback = null;
  };
};
