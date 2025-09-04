const databaseConfig = require('../../config/database');

class DatabaseService {
  constructor() {
    this.supabase = null;
  }

  // Initialize service with Supabase client
  async initialize() {
    try {
      this.supabase = databaseConfig.getSupabase();
      return true;
    } catch (error) {
      console.error('❌ DatabaseService initialization failed:', error);
      return false;
    }
  }

  // Test database connection
  async testConnection() {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      // Simple connectivity test using the health check from database config
      const databaseConfig = require('../../config/database');
      const healthResult = await databaseConfig.healthCheck();

      if (healthResult.status === 'connected') {
        return {
          success: true,
          message: 'Database connection successful',
          timestamp: new Date().toISOString(),
          details: healthResult
        };
      } else {
        throw new Error(healthResult.message);
      }
    } catch (error) {
      return {
        success: false,
        message: 'Database connection failed',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }



  // Generic method to insert data
  async insertData(tableName, data) {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      const { data: result, error } = await this.supabase
        .from(tableName)
        .insert(data)
        .select();

      if (error) throw error;

      return {
        success: true,
        data: result,
        message: `Data inserted into ${tableName} successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to insert data into ${tableName}`,
        error: error.message
      };
    }
  }

  // Generic method to fetch data
  async fetchData(tableName, filters = {}, options = {}) {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      let query = this.supabase.from(tableName).select(options.select || '*');

      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      // Apply options
      if (options.limit) query = query.limit(options.limit);
      if (options.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
      if (options.orderBy) query = query.order(options.orderBy.column, { ascending: options.orderBy.ascending });

      const { data, error } = await query;

      if (error) throw error;

      return {
        success: true,
        data: data,
        count: data.length,
        message: `Data fetched from ${tableName} successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to fetch data from ${tableName}`,
        error: error.message
      };
    }
  }

  // Generic method to update data
  async updateData(tableName, filters, updates) {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      let query = this.supabase.from(tableName).update(updates);

      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      const { data, error } = await query.select();

      if (error) throw error;

      return {
        success: true,
        data: data,
        message: `Data updated in ${tableName} successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to update data in ${tableName}`,
        error: error.message
      };
    }
  }

  // Generic method to delete data
  async deleteData(tableName, filters) {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      let query = this.supabase.from(tableName).delete();

      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      const { data, error } = await query.select();

      if (error) throw error;

      return {
        success: true,
        data: data,
        message: `Data deleted from ${tableName} successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to delete data from ${tableName}`,
        error: error.message
      };
    }
  }



  // Get table schema information
  async getTableSchema(tableName) {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      // With anon key only, raw schema inspection is not supported by default
      return {
        success: false,
        message: `Schema information is not available with anon key only for table: ${tableName}`,
        error: 'Missing service role or SECURITY DEFINER RPC'
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to get schema for ${tableName}`,
        error: error.message
      };
    }
  }

  // List all tables in the database
  async listTables() {
    try {
      if (!this.supabase) {
        await this.initialize();
      }

      // With anon key only, listing tables is not supported by default
      return {
        success: true,
        data: [],
        count: 0,
        message: 'Tables listing not available with anon key only (returning empty list)'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to list tables',
        error: error.message
      };
    }
  }
}

module.exports = new DatabaseService();