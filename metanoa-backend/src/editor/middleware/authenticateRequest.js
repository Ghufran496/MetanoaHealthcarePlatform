const { supabase } = require('../../supabaseClient');

const authenticateRequest = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        
        if (error || !user) {
            return res.status(401).json({ error: 'Invalid token', details: error?.message });
        }

        // Get the user record from the users table to get the internal integer ID
        const { data: userRecord, error: userError } = await supabase
            .from('users')
            .select('id, clinic_id, role_id, dept_id')
            .eq('user_id', user.id)  // user_id is the UUID from auth.users
            .single();

        if (userError || !userRecord) {
            console.error('User lookup error:', userError);
            return res.status(401).json({ error: 'User not found in database' });
        }

        // Set req.user with the internal integer ID
        req.user = {
            ...user,
            id: userRecord.id,  // This is the integer ID from users table
            clinic_id: userRecord.clinic_id,
            role_id: userRecord.role_id,
            dept_id: userRecord.dept_id
        };
        
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        return res.status(500).json({ error: 'Authentication failed' });
    }
};

module.exports = authenticateRequest;