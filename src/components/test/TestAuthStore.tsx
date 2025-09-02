import React from 'react';

import { useAuthStore } from '@/store/authStore';

export const TestAuthStore: React.FC = () => {
  console.log('TestAuthStore: Trying to import useAuthStore');

  const { isAuthenticated } = useAuthStore();
  console.log('TestAuthStore: useAuthStore imported successfully', { isAuthenticated });

  return <div>Auth Store Test: {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>;
};

export default TestAuthStore;
