import  { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Edit, ExternalLink, BarChart3, Users, Calendar, Settings } from 'lucide-react'
// import { useForms } from '@/apiHooks'
import { useToast } from '@/editor/hooks/use-toast'
import { FormRenderer } from './FormRenderer'
import { FormSubmissions } from './FormSubmissions'

export function FormAssessmentView() {
  const { workspaceName, formName } = useParams<{ workspaceName: string; formName: string }>()
  const navigate = useNavigate()
  // const { getFormsByWorkspace } = useForms()
  const { toast } = useToast()
  
  const [form, setForm] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Decode names from URL
  const decodedWorkspaceName = workspaceName?.replace(/-/g, ' ') || ''
  const decodedFormName = formName?.replace(/-/g, ' ') || ''

  useEffect(() => {
    loadForm()
  }, [workspaceName, formName])

  const loadForm = async () => {
    setLoading(true)
    try {
      // TODO: Get workspace ID and then get forms
      // For now, using mock data
      const mockForm = {
        id: 'form-123',
        name: decodedFormName,
        description: `Assessment form in ${decodedWorkspaceName} workspace`,
        formType: 'Assessment',
        formDefinition: {
          type: 'doc',
          content: [
            {
              type: 'heading',
              id: 'heading-1',
              attrs: { level: 1 },
              content: [{ type: 'text', text: decodedFormName }]
            },
            {
              type: 'paragraph',
              id: 'para-1',
              content: [{ type: 'text', text: 'This is a sample assessment form.' }]
            }
          ]
        },
        formHtml: `<h1>${decodedFormName}</h1><p>This is a sample assessment form.</p>`,
        workspaceId: 'workspace-123',
        isActive: true,
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      }
      
      setForm(mockForm)
    } catch (error) {
      toast({
        title: "Error Loading Form",
        description: "An error occurred while loading the form.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate(`/dashboard/workspaces/${workspaceName}`)
  }

  const workspaceSlugParam = workspaceName
  const handleEditForm = () => {
    if (workspaceSlugParam) {
      navigate(`/dashboard/workspaces/${workspaceSlugParam}/forms/${form.id}/edit`)
    } else {
      navigate(`/dashboard/forms/${form.id}/edit`)
    }
  }

  const handleViewPublicForm = () => {
    const publicUrl = `${window.location.origin}/forms/${form.id}/fill`
    window.open(publicUrl, '_blank')
  }

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }))
    
    // Clear error for this field if it exists
    if (errors[fieldId]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldId]
        return newErrors
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading form...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Form Not Found</CardTitle>
            <CardDescription>
              The requested form could not be found.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to {decodedWorkspaceName}
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{form.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">{form.formType}</Badge>
                <Badge variant={form.isActive ? 'default' : 'secondary'}>
                  {form.isActive ? 'Published' : 'Draft'}
                </Badge>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleViewPublicForm} className="gap-2">
              <ExternalLink className="h-4 w-4" />
              View Public Form
            </Button>
            {form.isActive && (
              <Button onClick={handleEditForm} className="gap-2">
                <Edit className="h-4 w-4" />
                Edit Form
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="preview" className="gap-2">
              <Calendar className="h-4 w-4" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="submissions" className="gap-2">
              <Users className="h-4 w-4" />
              Submissions
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">24</div>
                  <p className="text-xs text-muted-foreground">+12% from last week</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">85%</div>
                  <p className="text-xs text-muted-foreground">Above average</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Completion Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">3.2m</div>
                  <p className="text-xs text-muted-foreground">2 minutes faster</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Form Information</CardTitle>
                <CardDescription>
                  Basic details about this assessment form.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Form Name</div>
                    <div>{form.name}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Type</div>
                    <div>{form.formType}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Created</div>
                    <div>{formatDate(form.createdAt)}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Last Updated</div>
                    <div>{formatDate(form.updatedAt)}</div>
                  </div>
                </div>
                
                {form.description && (
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Description</div>
                    <div className="mt-1">{form.description}</div>
                  </div>
                )}

                <div>
                  <div className="text-sm font-medium text-muted-foreground">Public URL</div>
                  <div className="mt-1 p-2 bg-muted rounded text-sm font-mono break-all">
                    {window.location.origin}/forms/{form.id}/fill
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview">
            <Card>
              <CardHeader>
                <CardTitle>Form Preview</CardTitle>
                <CardDescription>
                  This is how your form will appear to users.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FormRenderer
                  formDefinition={form.formDefinition}
                  formData={formData}
                  errors={errors}
                  onChange={handleFieldChange}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Submissions Tab */}
          <TabsContent value="submissions">
            <FormSubmissions />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Form Settings</CardTitle>
                <CardDescription>
                  Configure form behavior and access settings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Form settings and configuration options will be available here.
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium">Form Status</div>
                      <Badge variant={form.isActive ? 'default' : 'secondary'} className="mt-1">
                        {form.isActive ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <div>
                      <div className="text-sm font-medium">Form ID</div>
                      <div className="font-mono text-sm mt-1">{form.id}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
