import { useState, useCallback } from 'react';
import { useUIStore } from '@/store/useUIStore';

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
  successMessage?: string;
  showErrorToast?: boolean;
}

export function useApi<T = any, Args extends any[] = any[]>(
  apiFunc: (...args: Args) => Promise<T>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  
  const addToast = useUIStore((state) => state.addToast);

  const execute = useCallback(
    async (...args: Args) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFunc(...args);
        setData(result);
        
        if (options.successMessage) {
          addToast(options.successMessage, 'success');
        }
        
        options.onSuccess?.(result);
        return result;
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || err.message || 'An unexpected error occurred';
        setError(err);
        
        if (options.showErrorToast !== false) {
          addToast(errorMessage, 'error');
        }
        
        options.onError?.(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunc, options, addToast]
  );

  return {
    data,
    loading,
    error,
    execute,
    setData,
  };
}
