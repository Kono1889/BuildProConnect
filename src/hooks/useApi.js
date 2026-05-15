import { useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

export function useApi(url, options = {}) {
  const { immediate = true, onSuccess, onError } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data: response } = await api.get(url, { params });
      setData(response.data);
      onSuccess?.(response.data);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong';
      setError(message);
      onError?.(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, onSuccess, onError]);

  useEffect(() => {
    if (immediate) execute();
  }, [immediate, execute]);

  return { data, loading, error, execute, setData };
}

export function useMutation(method = 'post') {
  const [loading, setLoading] = useState(false);

  const mutate = useCallback(async (url, payload, options = {}) => {
    setLoading(true);
    try {
      const config = options.headers ? { headers: options.headers } : {};
      const { data } = await api[method](url, payload, config);
      if (options.successMessage) toast.success(options.successMessage);
      options.onSuccess?.(data);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong';
      toast.error(message);
      options.onError?.(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [method]);

  return { mutate, loading };
}
