import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { fetchWithAuth } from '@/lib/fetch';
import { LoginFormData, RegisterFormData } from '@/lib/validations';
import { useIdentity } from '@/contexts/identity';
import { User } from '@/types/user';
import { SIGNIN_PATH } from '@/constants';

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    token: string;
  };
}

export function useLogin() {
  const router = useRouter();
  const { setIdentity } = useIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginFormData): Promise<AuthResponse> => {
      return fetchWithAuth<AuthResponse>('/api/authn/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        setIdentity({ user: response.data.user });
        queryClient.invalidateQueries({ queryKey: ['user'] });
        router.push('/');
      }
    },
    onError: (error) => {
      console.error('Login error:', error);
    },
  });
}

export function useRegister() {
  const router = useRouter();
  const { setIdentity } = useIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<RegisterFormData, 'confirmPassword'>): Promise<AuthResponse> => {
      return fetchWithAuth<AuthResponse>('/api/authn/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        setIdentity({ user: response.data.user });
        queryClient.invalidateQueries({ queryKey: ['user'] });
        router.push('/');
      }
    },
    onError: (error) => {
      console.error('Registration error:', error);
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const { setIdentity } = useIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<{ success: boolean; message: string }> => {
      return fetchWithAuth<{ success: boolean; message: string }>('/api/authn/signout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: () => {
      setIdentity(null);
      queryClient.clear();
      // Redirect to sign in
      router.push('/auth/signin');
    },
    onError: (error) => {
      console.error('Logout error:', error);
      setIdentity(null);
      queryClient.clear();
      router.push(SIGNIN_PATH);
    },
  });
}
