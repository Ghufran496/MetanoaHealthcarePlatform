-- Create form_responses table
CREATE TABLE IF NOT EXISTS public.form_responses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    form_id UUID REFERENCES public.forms(id) ON DELETE CASCADE,
    response_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    submitted_by UUID, -- References users(id) - will be added when user system is implemented
    status TEXT DEFAULT 'draft'
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_form_responses_form_id ON public.form_responses(form_id);
CREATE INDEX IF NOT EXISTS idx_form_responses_created_at ON public.form_responses(created_at);
CREATE INDEX IF NOT EXISTS idx_form_responses_submitted_by ON public.form_responses(submitted_by);
CREATE INDEX IF NOT EXISTS idx_form_responses_status ON public.form_responses(status);

-- Create GIN index for JSONB response_data for efficient querying
CREATE INDEX IF NOT EXISTS idx_form_responses_response_data ON public.form_responses USING GIN (response_data);

-- Enable Row Level Security (RLS)
ALTER TABLE public.form_responses ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations for now (you can restrict this later based on user authentication)
CREATE POLICY "Allow all operations on form_responses" ON public.form_responses
    FOR ALL USING (true);

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_form_responses_updated_at
    BEFORE UPDATE ON public.form_responses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();