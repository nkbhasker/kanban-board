'use client';

import { useRegister } from '@/hooks/use-auth';
import { RegisterFormData, registerSchema } from '@/lib/validations';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Kanban } from 'lucide-react';

export default function RegisterPage() {
  const registerMutation = useRegister();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    const { confirmPassword, ...registerData } = data;
    registerMutation.mutate(registerData);
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-[#21262d] rounded-xl border border-[#30363d]">
              <Kanban className="h-8 w-8 text-[#f0f6fc]" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-[#f0f6fc]">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-[#7d8590]">
            Or{' '}
            <Link
              href="/auth/signin"
              className="font-medium text-[#58a6ff] hover:text-[#79c0ff] transition-colors"
            >
              sign in to your existing account
            </Link>
          </p>
        </div>
        
        {/* Form Card */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6">
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#f0f6fc] mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#f0f6fc] placeholder-[#7d8590] focus:outline-none focus:ring-2 focus:ring-[#58a6ff] focus:border-transparent transition-colors ${
                  errors.name ? 'border-[#f85149]' : 'border-[#30363d] hover:border-[#8b949e]'
                }`}
                placeholder="Enter your full name"
                {...register('name')}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.name.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#f0f6fc] mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#f0f6fc] placeholder-[#7d8590] focus:outline-none focus:ring-2 focus:ring-[#58a6ff] focus:border-transparent transition-colors ${
                  errors.email ? 'border-[#f85149]' : 'border-[#30363d] hover:border-[#8b949e]'
                }`}
                placeholder="Enter your email address"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.email.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#f0f6fc] mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#f0f6fc] placeholder-[#7d8590] focus:outline-none focus:ring-2 focus:ring-[#58a6ff] focus:border-transparent transition-colors ${
                  errors.password ? 'border-[#f85149]' : 'border-[#30363d] hover:border-[#8b949e]'
                }`}
                placeholder="Enter your password (min 6 characters)"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.password.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#f0f6fc] mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#f0f6fc] placeholder-[#7d8590] focus:outline-none focus:ring-2 focus:ring-[#58a6ff] focus:border-transparent transition-colors ${
                  errors.confirmPassword ? 'border-[#f85149]' : 'border-[#30363d] hover:border-[#8b949e]'
                }`}
                placeholder="Confirm your password"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.confirmPassword.message}</p>
              )}
            </div>

            {registerMutation.error && (
              <div className="bg-[#490202] border border-[#f85149] rounded-md p-3">
                <div className="text-sm text-[#f85149]">
                  {registerMutation.error.message || 'Registration failed. Please try again.'}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || registerMutation.isPending}
              className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-[#238636] hover:bg-[#2ea043] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#238636] focus:ring-offset-[#0d1117] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting || registerMutation.isPending ? (
                <div className="flex items-center justify-center">
                  <div className="relative">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  </div>
                  <span className="ml-2">Creating account...</span>
                </div>
              ) : (
                'Create account'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-[#7d8590]">
            By creating an account, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}
