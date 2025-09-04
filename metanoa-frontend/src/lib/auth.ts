/**
 * Utility functions for handling authentication tokens
 */

/**
 * Get the current authentication token from session storage
 * @returns The access token or null if not found
 */
export const getAuthToken = (): string | null => {
  return sessionStorage.getItem('access_token');
};

/**
 * Get headers object with authentication token
 * @param additionalHeaders - Additional headers to include
 * @returns Headers object with Authorization header
 */
export const getAuthHeaders = (additionalHeaders: Record<string, string> = {}): Record<string, string> => {
  const token = getAuthToken();
  
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...additionalHeaders
  };
};

/**
 * Check if user is authenticated
 * @returns True if token exists, false otherwise
 */
export const isAuthenticated = (): boolean => {
  return getAuthToken() !== null;
};
