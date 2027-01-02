// Demo storage: accounts are kept in this browser's localStorage.
// Replace these functions with API calls when the backend is ready.
const USERS = 'tenantos_users';
const SESSION = 'tenantos_session';

const clean = (value) => value.trim().toLowerCase();

const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS)) || [];
  } catch {
    return [];
  }
};

async function hash(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const hasAccounts = () => getUsers().length > 0;

// returns an error message if any value is already registered, otherwise ''
export function findDuplicate(values) {
  const labels = { company: 'Company name', workspace: 'Workspace', name: 'Name', email: 'Email' };
  const users = getUsers();
  for (const [key, value] of Object.entries(values)) {
    if (users.some((u) => clean(u[key]) === clean(value))) {
      return `Invalid: ${labels[key]} is already registered.`;
    }
  }
  return '';
}

export async function registerUser({ company, workspace, name, email, password, modules }) {
  const error = findDuplicate({ company, workspace, name, email });
  if (error) return error;

  const user = {
    company: company.trim(),
    workspace: clean(workspace),
    name: name.trim(),
    email: clean(email),
    password: await hash(password),
    modules,
  };
  localStorage.setItem(USERS, JSON.stringify([...getUsers(), user]));
  return '';
}

export async function loginUser({ workspace, email, password }) {
  const hashed = await hash(password);
  const user = getUsers().find(
    (u) => u.workspace === clean(workspace) && u.email === clean(email) && u.password === hashed,
  );
  if (!user) return false;
  localStorage.setItem(SESSION, user.email);
  return true;
}

export const currentUser = () =>
  getUsers().find((u) => u.email === localStorage.getItem(SESSION)) || null;

export const logout = () => localStorage.removeItem(SESSION);