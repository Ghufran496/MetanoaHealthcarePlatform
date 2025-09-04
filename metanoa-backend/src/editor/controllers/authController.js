const { supabase } = require('../../supabaseClient');
class authController {
    async createUser(req, res) {
        const {
            email,
            name,
            password
        } = req.body;

        const userId = req.user.id;

        try {
            const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true // user can log in immediately
            });

            if (authError) {
            return res.status(400).json({ error: 'Supabase Auth error', details: authError.message });
            }

            const { error } = await supabase
            .from('users')
            .insert({ user_id: authUser.user.id, clinic_id:1, role_id:1, dept_id:1, name, username:email, metadata:{}});

            if (error) return res.status(500).json({ error: error.message });

            return res.status(201).json({ message: 'User created successfully', authUser });

        } catch (error) {
            console.error('User creation failed:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        
        res.json({ user: userId });
    }

    async createUsers(req, res) {
        const users = req.body;

        if (!Array.isArray(users)) {
            return res.status(400).json({ error: 'Request body must be an array of users' });
        }

        const results = [];
        const errors = [];

        try {
            for (let i = 0; i < users.length; i++) {
                const user = users[i];
                const { name, user_name, emr_id, license_number, dept_id } = user;

                if (!name || !user_name) {
                    errors.push({ index: i, error: 'Missing required fields: name or user_name' });
                    continue;
                }

                try {
                    // Create user in Supabase Auth
                    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
                        email: user_name,
                        password: 'asd123##',
                        email_confirm: true
                    });

                    if (authError) {
                        errors.push({ index: i, name, user_name, error: authError.message });
                        continue;
                    }

                    // Insert user into users table
                    const { error: dbError } = await supabase
                        .from('users')
                        .insert({
                            user_id: authUser.user.id,
                            clinic_id: 1,
                            role_id: 2,
                            dept_id: dept_id || null,
                            name,
                            username: user_name,
                            emr_id: emr_id || null,
                            license_number: license_number || null,
                            metadata: {}
                        });

                    if (dbError) {
                        errors.push({ index: i, name, user_name, error: dbError.message });
                        continue;
                    }

                    results.push({ index: i, name, user_name, success: true });

                } catch (userError) {
                    errors.push({ index: i, name, user_name, error: userError.message });
                }
            }

            return res.status(200).json({ 
                message: `Processed ${users.length} users`,
                successful: results.length,
                failed: errors.length,
                results,
                errors
            });

        } catch (error) {
            console.error('Bulk user creation failed:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

        // ...existing code...
    async getAuthUser(req, res) {
        try {
            // Get user_id from JWT or session (assuming req.user is set by auth middleware)
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: "Unauthorized" });
            }
    
            // Fetch user with clinic/org info
            const { data, error } = await supabase
                .from('users')
                .select(`
                    id,
                    name,
                    role_id,
                    dept_id,
                    clinic_id,
                    user_id,
                    clinics (
                        org_id
                    )
                `)
                .eq('id', userId)
                .single();
    
            if (error || !data) {
                return res.status(404).json({ error: "User not found", userId });
            }
    
            // Flatten org_id from clinics relation
            const org_id = data.clinics?.org_id || null;
    
            return res.json({
                id: data.id,
                name: data.name,
                role_id: data.role_id,
                dept_id: data.dept_id,
                clinic_id: data.clinic_id,
                org_id
            });
        } catch (err) {
            console.error('authUser error:', err);
            return res.status(500).json({ error: "Internal server error" });
        }
    }
    // ...existing code...



}

module.exports = new authController();