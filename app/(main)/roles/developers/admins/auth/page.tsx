'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import Loading from '@/components/loading';
const AuthPage = () => {  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    
    if (session?.user) {
      const timer = setTimeout(() => {
        checkAdminStatus();
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [session, status]);

  const checkAdminStatus = async () => {
    if (adminCheckLoading) return; 
    
    setAdminCheckLoading(true);
    setError('');
    
    try {
      console.log('Checking admin status for:', session?.user?.email);
      
      const response = await fetch('/api/auth/check-admin', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add cache control to prevent caching issues
        cache: 'no-cache'
      });
      
      const data = await response.json();
      console.log('Admin check response:', response.status, data);
      
      if (response.ok && data.isAdmin) {
        console.log('Admin access granted!');
        router.replace('/roles/developers/admins');
        setError(''); // Clear any previous errors
      } else {
        // User is not admin
        console.log('Admin access denied:', data.message);
        setError(data.message || 'Access denied. Admin privileges required.');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setError('Error verifying admin status. Please try again.');
    } finally {
      setAdminCheckLoading(false);
    }
  };

  const handleSignIn = async (provider: string = 'credentials') => {
    if (loading) return; // Prevent multiple simultaneous sign-ins
    
    setLoading(true);
    setError('');

    try {
      const result = await signIn(provider, {
        redirect: false,
      });

      if (result?.error) {
        console.error('Sign in error:', result.error);
        setError('Sign in failed. Please check your credentials.');
      } else if (result?.ok) {
        console.log('Sign in successful');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setError('An error occurred during sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => handleSignIn('google');
  const handleCredentialsSignIn = () => handleSignIn('credentials');

  const handleSignOut = async () => {
    setError('');
    await signOut({ redirect: false });
  };

  // Show loading state while checking session
  if (status === 'loading') {
    return (
      <Loading/>
    );
  }

  return (
    <div className="wrap flex min-h-[70vh] flex-col justify-center py-12">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-4xl font-extrabold">Admin sign-in</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          {session?.user ? `Signed in as ${session.user.email}.` : "You need an admin role to manage challenges."}
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-md bg-red-100 p-4 text-red-950 dark:bg-red-950 dark:text-red-50">
            <p>{error}</p>
            {error.includes('Access denied') && <p className="mt-1 text-sm">Ask an administrator to give your account the role.</p>}
          </div>
        )}

        {session?.user ? (
          <>
            {!error && (
              <p role="status" className="mt-6">
                {adminCheckLoading ? "Checking your role" : (
                  <a href="/roles/developers/admins/uploads" className="link">
                    Go to challenge uploads
                  </a>
                )}
              </p>
            )}
            <button onClick={checkAdminStatus} disabled={adminCheckLoading} className="btn-primary mt-6 w-full">
              Check my role again
            </button>
            <button onClick={handleSignOut} disabled={adminCheckLoading} className="btn-quiet mt-2 w-full">
              Use a different account
            </button>
          </>
        ) : (
          <>
            <button onClick={handleGoogleSignIn} disabled={loading} className="btn-primary mt-8 w-full">
              {loading ? "Signing in" : "Sign in with Google"}
            </button>
            <button onClick={handleCredentialsSignIn} disabled={loading} className="btn-quiet mt-2 w-full">
              Sign in with email
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
