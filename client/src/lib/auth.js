import { normalizeRoles, primaryRole } from './roles';
import { clearActiveWorkspace } from './teams';

const TOKEN_KEY = 'creatorops.token';
const USER_KEY = 'creatorops.user';

export const DEMO_TOKEN = 'demo-token';
export const DEMO_USER = {
  _id: 'demo_user_1',
  id: 'demo_user_1',
  name: 'Alex Rivera',
  email: 'creator@creatorops.dev',
  role: 'content_creator',
  roles: ['content_creator', 'admin'],
  workspaceId: 'ws_personal_1'
};

let memoryToken = DEMO_TOKEN;
let memoryUser = DEMO_USER;

const getStorage = () => {
  if (typeof window === 'undefined') return null;
  try {
    const testKey = 'creatorops.storage.test';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch (_error) {
    return null;
  }
};

const emitSessionChange = () => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('creatorops:session-changed'));
};

const normalizeSessionUser = user => {
  if (!user) return null;
  const userId = user._id || user.id || user.userId || 'demo_user_1';
  const normalized = {
    ...user,
    roles: normalizeRoles(user),
    role: primaryRole(user)
  };
  normalized.id = user.id || userId;
  normalized._id = user._id || userId;
  return normalized;
};

export const getUserId = user => String(user?._id || user?.id || user?.userId || 'demo_user_1');

/* Frontend-only mode: always return a valid session token so no page blocks on login. */
export const getToken = () => {
  if (typeof window === 'undefined') return DEMO_TOKEN;
  return getStorage()?.getItem(TOKEN_KEY) || memoryToken || DEMO_TOKEN;
};

export const getUser = () => {
  if (typeof window === 'undefined') return normalizeSessionUser(DEMO_USER);
  const raw = getStorage()?.getItem(USER_KEY);
  if (!raw) return normalizeSessionUser(memoryUser || DEMO_USER);
  try {
    return normalizeSessionUser(JSON.parse(raw));
  } catch (_error) {
    return normalizeSessionUser(memoryUser || DEMO_USER);
  }
};

export const saveSession = ({ token = DEMO_TOKEN, user = DEMO_USER } = {}) => {
  const previousUserId = getUserId(getUser());
  const nextUser = normalizeSessionUser(user || DEMO_USER);
  const nextUserId = getUserId(nextUser);
  if (previousUserId && nextUserId && previousUserId !== nextUserId) {
    clearActiveWorkspace();
  }

  memoryToken = token || DEMO_TOKEN;
  memoryUser = nextUser;
  const storage = getStorage();
  storage?.setItem(TOKEN_KEY, memoryToken);
  storage?.setItem(USER_KEY, JSON.stringify(memoryUser));
  emitSessionChange();
};

export const clearSession = () => {
  clearActiveWorkspace();
  const storage = getStorage();
  storage?.removeItem(TOKEN_KEY);
  storage?.removeItem(USER_KEY);
  memoryToken = DEMO_TOKEN;
  memoryUser = DEMO_USER;
  emitSessionChange();
};
