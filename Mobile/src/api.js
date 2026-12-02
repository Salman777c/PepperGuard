import { Platform } from 'react-native';

const BASE_URL = 'http://127.0.0.1:5000';

export const API = {

  // ---------------- AUTH ----------------

  login: async (phone, password) => {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password }),
    });

    return res.json();
  },

  register: async (name, phone, password) => {
    const res = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, password }),
    });

    return res.json();
  },

  // ---------------- PREDICT ----------------

  predict: async (imageUri, phone, location, token) => {
    const formData = new FormData();

    if (Platform.OS === 'web') {
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const mimeType = blob.type || 'image/jpeg';
      const extension = mimeType.split('/')[1] === 'jpeg'
        ? 'jpg'
        : mimeType.split('/')[1] || 'jpg';

      formData.append(
        'file',
        blob,
        `pepper_leaf.${extension}`
      );

    } else {
      const filename = imageUri.split('/').pop() || 'pepper_leaf.jpg';
      const ext = filename.split('.').pop().toLowerCase();

      const mimeType =
        ext === 'jpg' || ext === 'jpeg'
          ? 'image/jpeg'
          : 'image/png';

      formData.append('file', {
        uri: imageUri,
        name: filename,
        type: mimeType,
      });
    }

    if (location) {
      formData.append('lat', String(location.latitude));
      formData.append('lon', String(location.longitude));
    }

    const res = await fetch(`${BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    return res.json();
  },

  // ---------------- HISTORY ----------------

  getHistory: async (phone, token) => {
    const res = await fetch(`${BASE_URL}/history`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.json();
  },

  // ---------------- PROFILE ----------------

  getProfile: async (token) => {
    const res = await fetch(`${BASE_URL}/profile`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.json();
  },
};