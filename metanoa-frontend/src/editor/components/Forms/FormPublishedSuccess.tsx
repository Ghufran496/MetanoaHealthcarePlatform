import { useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle, Copy, ExternalLink, ArrowLeft, Edit } from 'lucide-react'
import { useToast } from '@/editor/hooks/use-toast'

interface FormPublishedSuccessProps {}

export function FormPublishedSuccess({}: FormPublishedSuccessProps) {
  const { formId } = useParams<{ formId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)

  // Get form data from navigation state
  const formData = location.state?.formData
  const workspaceName = location.state?.workspaceName
  const workspaceSlug = workspaceName ? workspaceName.toLowerCase().replace(/\s+/g, '-') : ''

  if (!formData) {
    // Redirect back if no form data
    navigate('/dashboard')
    return null
  }

  // Generate the public form URL
  const baseUrl = window.location.origin
  const publicFormUrl = `${baseUrl}/forms/${formId}/response`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicFormUrl)
      setCopied(true)
      toast({
        title: "Link Copied",
        description: "The form link has been copied to your clipboard.",
      })
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy the link. Please copy it manually.",
        variant: "destructive",
      })
    }
  }

  const handleOpenForm = () => {
    window.open(publicFormUrl, '_blank')
  }

  const handleBackToDashboard = () => {
    navigate('/dashboard')
  }

  const handleEditForm = () => {
    navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/edit`)
  }

  const handleViewSubmissions = () => {
    navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/submissions`)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Form Published Successfully!</h1>
            <p className="text-muted-foreground mt-2">
              Your form "{formData.name}" is now live and ready to collect responses.
            </p>
          </div>
        </div>

        {/* Form Details Card */}
        <Card>
          <CardHeader>
            <CardTitle>Form Details</CardTitle>
            <CardDescription>
              Your form has been published and is now accessible via the link below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-muted-foreground">Form Name</Label>
                <p className="font-medium">{formData.name}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Workspace</Label>
                <p className="font-medium">{workspaceName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Form Type</Label>
                <p className="font-medium">{formData.formType}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <p className="font-medium text-green-600">Published</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Share Link Card */}
        <Card>
          <CardHeader>
            <CardTitle>Share Your Form</CardTitle>
            <CardDescription>
              Copy this link to share your form with others. Anyone with this link can fill out and submit the form.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="form-url">Public Form URL</Label>
              <div className="flex gap-2">
                <Input
                  id="form-url"
                  value={publicFormUrl}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  onClick={handleCopyLink}
                  variant="outline"
                  className="shrink-0"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            
            <Button onClick={handleOpenForm} variant="outline" className="w-full gap-2">
              <ExternalLink className="h-4 w-4" />
              Open Form in New Tab
            </Button>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleBackToDashboard} variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
          
          <Button onClick={handleEditForm} variant="outline" className="gap-2">
            <Edit className="h-4 w-4" />
            Edit Form
          </Button>
          
          <Button onClick={handleViewSubmissions} className="gap-2">
            View Submissions
          </Button>
        </div>

        {/* Additional Info */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground space-y-2">
              <p><strong>Next Steps:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Share the form link with your intended audience</li>
                <li>Monitor submissions in the Submissions section</li>
                <li>Edit the form anytime if you need to make changes</li>
                <li>Download or export submission data when needed</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
