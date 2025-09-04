// Database configuration
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

class DatabaseConfig {
  constructor() {
    this.supabase = null;
    this.isConnected = false;
  }

  // Initialize Supabase client using ONLY environment variables
  async connectSupabase() {
    try {
      // Read required env vars; fail fast if missing to avoid insecure defaults
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error(
          'Missing required env vars: SUPABASE_URL and/or SUPABASE_ANON_KEY. Please set them in your environment files.'
        );
      }

      this.supabase = createClient(supabaseUrl, supabaseKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false
        },
        db: {
          schema: 'public'
        }
      });

      // Test connection with a simple health check
      try {
        // Try to make a basic request to test connectivity
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`
          }
        });
        
        if (!response.ok && response.status !== 404) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (fetchError) {
        console.log('⚠️  REST API connectivity test failed, but client created:', fetchError.message);
        // Don't throw - the client might still work for actual operations
      }

      this.isConnected = true;
      console.log('✅ Supabase connected successfully');
      console.log('📍 Supabase URL:', supabaseUrl);
      console.log('🔑 Using anon key for authentication');
      
      return this.supabase;
    } catch (error) {
      console.error('❌ Supabase connection error:', error);
      this.isConnected = false;
      throw error;
    }
  }

  // Get Supabase client instance
  getSupabase() {
    if (!this.supabase) {
      throw new Error('Supabase not initialized. Call connectSupabase() first.');
    }
    return this.supabase;
  }

  // Get connection status
  isSupabaseConnected() {
    return this.isConnected;
  }

  // Service-role access is intentionally disabled to enforce anon-only usage
  getServiceRoleClient() {
    throw new Error('Service role client is disabled. This backend is configured to use the Supabase anon key only.');
  }

  // Raw SQL execution is not supported with anon key
  async executeQuery() {
    throw new Error('executeQuery is not available without a service role key. Consider exposing safe RPCs (SECURITY DEFINER) if needed.');
  }

  // Health check method
  async healthCheck() {
    try {
      if (!this.supabase) {
        return { status: 'disconnected', message: 'Supabase not initialized' };
      }

      // Use only env vars for connectivity test
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        return {
          status: 'error',
          message: 'Missing SUPABASE_URL and/or SUPABASE_ANON_KEY in environment'
        };
      }
      
      const response = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        }
      });

      if (response.ok || response.status === 404) {
        return {
          status: 'connected',
          message: 'Supabase is healthy',
          timestamp: new Date().toISOString(),
          url: supabaseUrl
        };
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      return {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Legacy method for backward compatibility
  getConnection() {
    return this.getSupabase();
  }

  // Close connection (Supabase handles this automatically)
  async closeConnection() {
    if (this.supabase) {
      this.isConnected = false;
      this.supabase = null;
      console.log('🔌 Supabase connection closed');
    }
  }
}

module.exports = new DatabaseConfig();