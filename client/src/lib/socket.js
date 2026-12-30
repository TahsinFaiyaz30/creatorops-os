/*
 * Frontend-only mode: lightweight local stub so no WebSocket connection is
 * opened against a backend server.
 */

export const SOCKET_URL = '';
export const realtimeEnabled = false;

const listeners = new Map();

const noopSocket = {
  connected: false,
  auth: {},
  on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return this;
  },
  off(event, handler) {
    if (!handler) {
      listeners.delete(event);
    } else {
      listeners.get(event)?.delete(handler);
    }
    return this;
  },
  emit() {
    return this;
  },
  connect() {
    return this;
  },
  disconnect() {
    return this;
  }
};

export const getSocket = () => noopSocket;
export const disconnectSocket = () => {};
