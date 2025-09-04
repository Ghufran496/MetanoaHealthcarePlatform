-- Create enum for form types
CREATE TYPE form_type AS ENUM ('Assessment');

-- Create forms table
CREATE TABLE IF NOT EXISTS public.forms (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    form_type form_type DEFAULT 'Assessment',
    form_definition JSONB NOT NULL,
    form_html TEXT, -- Store the HTML representation of the form
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_by UUID, -- References users(id) - will be added when user system is implemented
    is_active BOOLEAN DEFAULT true
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_forms_name ON public.forms(name);
CREATE INDEX IF NOT EXISTS idx_forms_form_type ON public.forms(form_type);
CREATE INDEX IF NOT EXISTS idx_forms_workspace_id ON public.forms(workspace_id);
CREATE INDEX IF NOT EXISTS idx_forms_created_at ON public.forms(created_at);
CREATE INDEX IF NOT EXISTS idx_forms_created_by ON public.forms(created_by);
CREATE INDEX IF NOT EXISTS idx_forms_is_active ON public.forms(is_active);

-- Create GIN index for JSONB form_definition for efficient querying
CREATE INDEX IF NOT EXISTS idx_forms_form_definition ON public.forms USING GIN (form_definition);

-- Enable Row Level Security (RLS)
ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations for now (you can restrict this later based on user authentication)
CREATE POLICY "Allow all operations on forms" ON public.forms
    FOR ALL USING (true);

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_forms_updated_at
    BEFORE UPDATE ON public.forms
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();