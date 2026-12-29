import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL;
if (!apiBaseUrl) {
  throw new Error('EXPO_PUBLIC_API_URL must be set in the app environment.');
}

const client = axios.create({ baseURL: apiBaseUrl });

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
