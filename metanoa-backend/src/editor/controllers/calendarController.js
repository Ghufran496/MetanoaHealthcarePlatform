const { supabase } = require('../../supabaseClient');


class CalendarController {
  async createSession(req, res) {
    try {
      const { client_id, consultant_id, session_date, start_time, end_time } = req.body;
      
      // Validate required fields
      if (!client_id || !consultant_id || !session_date || !start_time || !end_time) {
        return res.status(400).json({
          error: 'Missing required fields: client_id, consultant_id, session_date, start_time, end_time'
        });
      }

      // Insert session into database
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          patient_id: client_id,
          consultant_id: consultant_id,
          session_date: session_date,
          start_time: start_time,
          end_time: end_time,
          created_by: req.user.id, // Use authenticated user's ID
          updated_by: req.user.id
        })
        .select();

      if (error) {
        console.error('Error creating session:', error);
        return res.status(500).json({ error: 'Failed to create session' });
      }

      return res.status(201).json({
        message: 'Session created successfully',
        session: data[0]
      });

    } catch (err) {
      console.error('Error in createSession:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSessions(req, res) {
    try {
      const { startDate, endDate, userId } = req.query;
      const userClinicId = req.user.clinic_id;
      const userRoleId = req.user.role_id;
      const userInternalId = req.user.id;

      console.log('getSessions called with params:', { startDate, endDate, userId, userClinicId, userRoleId });

      // Validate required fields
      if (!startDate || !endDate) {
        return res.status(400).json({
          error: 'Missing required fields: startDate, endDate'
        });
      }

      // Query sessions with clinic filtering through joins
      let query = supabase
        .from('sessions')
        .select(`
          id,
          patient_id,
          consultant_id,
          session_date,
          start_time,
          end_time,
          plan,
          session_notes,
          patients!inner(id, name, clinic_id),
          consultant:users!consultant_id(id, name, clinic_id)
        `)
        .gte('session_date', startDate)
        .lte('session_date', endDate)
        .eq('is_deleted', false)
        .eq('patients.clinic_id', userClinicId)
        .eq('consultant.clinic_id', userClinicId)
        .order('session_date', { ascending: true })
        .order('start_time', { ascending: true });

      // Restrict for consultants/therapists (role 2 or 3)
      if (userRoleId === 2 || userRoleId === 3) {
        query = query.eq('consultant_id', userInternalId);
      } else if (userId && userId !== 'all') {
        // Filter by user if specified (could be patient or consultant)
        query = query.or(`patient_id.eq.${userId},consultant_id.eq.${userId}`);
      }

      console.log('Executing query...');
      const { data: sessions, error } = await query;

      if (error) {
        console.error('Supabase error details:', error);
        return res.status(500).json({ 
          error: 'Failed to fetch sessions',
          details: error.message,
          code: error.code
        });
      }

      console.log(`Found ${sessions?.length || 0} sessions`);

      if (sessions && sessions.length > 0) {
        // Transform sessions to calendar events format
        const events = sessions.map(session => {
          const patient = session.patients;
          const consultant = session.consultant;

          const sessionDate = session.session_date;
          const startDateTime = `${sessionDate}T${session.start_time}`;
          const endDateTime = `${sessionDate}T${session.end_time}`;

          // Generate colors based on session type or consultant
          const colors = ['blue', 'green', 'purple', 'orange', 'red', 'yellow'];
          const colorIndex = session.consultant_id % colors.length;

          return {
            id: session.id,
            title: `${patient?.name || 'Unknown Patient'} - ${consultant?.name || 'Unknown Consultant'}`,
            description: session.plan || session.session_notes || 'Therapy session',
            startDate: new Date(startDateTime).toISOString(),
            endDate: new Date(endDateTime).toISOString(),
            color: colors[colorIndex],
            client: {
              id: session.patient_id.toString(),
              name: patient?.name || 'Unknown Patient',
              picturePath: null
            },
            therapist: {
              id: session.consultant_id.toString(),
              name: consultant?.name || 'Unknown Consultant',
              picturePath: null
            }
          };
        });

        console.log(`Transformed ${events.length} events`);

        return res.status(200).json({
          message: 'Sessions retrieved successfully',
          events: events,
          count: events.length
        });
      } else {
        // No sessions found
        return res.status(200).json({
          message: 'No sessions found',
          events: [],
          count: 0
        });
      }

    } catch (err) {
      console.error('Error in getSessions:', err);
      return res.status(500).json({ 
        error: 'Internal server error',
        details: err.message
      });
    }
  }
}

module.exports = CalendarController;