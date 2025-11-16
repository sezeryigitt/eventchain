import { useState, useEffect } from 'react';
import client from '../../../api/client';

/**
 * Hook to fetch all registered users
 */
export function useRegisteredUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await client.get('/api/users');
      setUsers(response.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError(err.message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const isRegisteredUser = (walletAddress) => {
    if (!walletAddress) return false;
    const normalized = walletAddress.toLowerCase().trim();
    return users.some(user => user.address?.toLowerCase() === normalized);
  };

  return {
    users,
    loading,
    error,
    isRegisteredUser,
    refetch: fetchUsers
  };
}
