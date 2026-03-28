import axios from 'axios';
import { Platform } from 'react-native';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

const resolveBaseUrl = () => {
  if (!API_BASE_URL) return undefined;
  if (Platform.OS === 'android') {
    if (API_BASE_URL.includes('localhost')) {
      return API_BASE_URL.replace('localhost', '10.0.2.2');
    }
    if (API_BASE_URL.includes('127.0.0.1')) {
      return API_BASE_URL.replace('127.0.0.1', '10.0.2.2');
    }
  }
  return API_BASE_URL;
};

export const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
});
