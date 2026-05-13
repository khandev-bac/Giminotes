import { useState, useCallback, useMemo } from 'react';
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

  // Memoize callbacks from options to prevent unnecessary re-renders
  const onSuccessMemo = useMemo(() => options.onSuccess, [options.onSuccess]);
  const onErrorMemo = useMemo(() => options.onError, [options.onError]);
  const successMessageMemo = useMemo(() => options.successMessage, [options.successMessage]);
  const showErrorToastMemo = useMemo(() => options.showErrorToast, [options.showErrorToast]);

  const execute = useCallback(
    async (...args: Args) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFunc(...args);
        setData(result);
        
        if (successMessageMemo) {
          addToast(successMessageMemo, 'success');
        }
        
        onSuccessMemo?.(result);
        return result;
      } catch (err: any) {
        let errorMessage = err.response?.data?.message || err.message || 'An unexpected error occurred';
        
        if (err.response?.status === 429) {
          errorMessage = 'Rate limit exceeded. Please wait before trying again.';
        }
        
        setError(err);
        
        if (showErrorToastMemo !== false) {
          addToast(errorMessage, 'error');
        }
        
        onErrorMemo?.(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunc, addToast, onSuccessMemo, onErrorMemo, successMessageMemo, showErrorToastMemo]
  );

  return {
    data,
    loading,
    error,
    execute,
    setData,
  };
}
