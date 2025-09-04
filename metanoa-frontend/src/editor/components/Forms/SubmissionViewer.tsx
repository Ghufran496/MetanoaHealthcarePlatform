import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  EditorDialog, 
  EditorDialogContent, 
  EditorDialogHeader, 
  EditorDialogTitle 
} from '@/components/ui/editor-dialog'
import { 
  Download, 
  Calendar,
  Globe,
  Monitor,
  AlertTriangle
} from 'lucide-react'

interface Submission {
  id: string
  formId: string
  responses: Record<string, any>
  submittedAt: string
  submitterInfo?: {
    ip?: string
    userAgent?: string
  }
}

interface FormField {
  id: string
  label: string
  type: string
  isPublished: boolean
}

interface SubmissionViewerProps {
  submission: Submission
  form: any
  open: boolean
  onOpenChange: (open: boolean) => void
  formFields?: FormField[]
  unpublishedFields?: FormField[]
}

export function SubmissionViewer({ 
  submission, 
  form, 
  open, 
  onOpenChange, 
  formFields = [], 
  unpublishedFields = [] 
}: SubmissionViewerProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    })
  }

  const handleExportSubmission = () => {
    // Create a downloadable JSON file
    const dataStr = JSON.stringify(submission, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `submission-${submission.id.slice(0, 8)}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const renderResponseValue = (responseData: any) => {
    // Handle new response format with value and meta
    if (responseData && typeof responseData === 'object' && responseData.value !== undefined) {
      const { value } = responseData
      
      if (typeof value === 'boolean') {
        return <Badge variant={value ? 'default' : 'secondary'}>{value ? 'Yes' : 'No'}</Badge>
      }
      
      if (Array.isArray(value)) {
        if (value.length === 0) {
          return <span className="text-muted-foreground italic">No selections</span>
        }
        return (
          <div className="space-y-1">
            {value.map((item, index) => (
              <Badge key={index} variant="outline">{String(item)}</Badge>
            ))}
          </div>
        )
      }
      
      if (typeof value === 'string') {
        if (value.trim() === '') {
          return <span className="text-muted-foreground italic">No response</span>
        }
        return <span className="break-words">{value}</span>
      }
      
      if (typeof value === 'object' && value !== null) {
        return <pre className="text-xs bg-muted p-2 rounded">{JSON.stringify(value, null, 2)}</pre>
      }
      
      return <span className="break-words">{String(value)}</span>
    }
    
    // Fallback for old response format
    if (typeof responseData === 'boolean') {
      return <Badge variant={responseData ? 'default' : 'secondary'}>{responseData ? 'Yes' : 'No'}</Badge>
    }
    
    if (Array.isArray(responseData)) {
      if (responseData.length === 0) {
        return <span className="text-muted-foreground italic">No selections</span>
      }
      return (
        <div className="space-y-1">
          {responseData.map((item, index) => (
            <Badge key={index} variant="outline">{String(item)}</Badge>
          ))}
        </div>
      )
    }
    
    if (typeof responseData === 'object' && responseData !== null) {
      return <pre className="text-xs bg-muted p-2 rounded">{JSON.stringify(responseData, null, 2)}</pre>
    }
    
    return <span className="break-words">{String(responseData)}</span>
  }

  const getDefaultLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      'unifiedAnswerField': 'answer field',
      'unifiedFormField': 'form field',
      'labelElement': 'label element',
      'taskList': 'task list field'
    }
    return `Untitled ${typeLabels[type] || type}`
  }

  const getFieldInfo = (fieldId: string): { label: string; type: string; isPublished: boolean } => {
    // Check published fields first
    const publishedField = formFields.find(f => f.id === fieldId)
    if (publishedField) {
      return {
        label: publishedField.label,
        type: publishedField.type,
        isPublished: true
      }
    }
    
    // Check unpublished fields
    const unpublishedField = unpublishedFields.find(f => f.id === fieldId)
    if (unpublishedField) {
      return {
        label: unpublishedField.label,
        type: unpublishedField.type,
        isPublished: false
      }
    }
    
    // Try to get from response meta as fallback
    const responseData = submission.responses[fieldId]
    if (responseData?.meta) {
      const metaType = responseData.meta.type || 'unknown'
      const metaLabel = responseData.meta.label || getDefaultLabel(metaType)
      return {
        label: metaLabel,
        type: metaType,
        isPublished: false
      }
    }
    
    // Final fallback
    return {
      label: getDefaultLabel('unknown'),
      type: 'unknown',
      isPublished: false
    }
  }

  // Separate published and unpublished responses
  const publishedResponses: Array<[string, any]> = []
  const unpublishedResponses: Array<[string, any]> = []

  Object.entries(submission.responses).forEach(([fieldId, responseData]) => {
    const fieldInfo = getFieldInfo(fieldId)
    if (fieldInfo.isPublished) {
      publishedResponses.push([fieldId, responseData])
    } else {
      unpublishedResponses.push([fieldId, responseData])
    }
  })

  return (
    <EditorDialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <EditorDialogHeader>
          <EditorDialogTitle className="flex items-center justify-between">
            <span>Submission Details</span>
            <Button variant="outline" size="sm" onClick={handleExportSubmission} className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </EditorDialogTitle>
        </EditorDialogHeader>

        <div className="space-y-6">
          {/* Submission Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Submission Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Submission ID</div>
                  <div className="font-mono text-sm">#{submission.id.slice(0, 8)}...</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Form</div>
                  <div>{form?.name || 'Unknown Form'}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Submitted At
                  </div>
                  <div>{formatDate(submission.submittedAt)}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Status</div>
                  <Badge variant="secondary">Submitted</Badge>
                </div>
              </div>

              {submission.submitterInfo && (
                <>
                  <Separator />
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-2">Submitter Information</div>
                    <div className="space-y-2 text-sm">
                      {submission.submitterInfo.ip && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-3 w-3 text-muted-foreground" />
                          <span className="text-muted-foreground">IP Address:</span>
                          <span className="font-mono">{submission.submitterInfo.ip}</span>
                        </div>
                      )}
                      {submission.submitterInfo.userAgent && (
                        <div className="flex items-start gap-2">
                          <Monitor className="h-3 w-3 text-muted-foreground mt-0.5" />
                          <span className="text-muted-foreground">User Agent:</span>
                          <span className="text-xs break-all">{submission.submitterInfo.userAgent}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Published Form Responses */}
          {publishedResponses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge variant="default" className="text-xs">Published</Badge>
                  Current Form Fields
                </CardTitle>
                <CardDescription>
                  Responses to fields that are currently active in the form.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {publishedResponses.map(([fieldId, responseData]) => {
                    const fieldInfo = getFieldInfo(fieldId)
                    return (
                      <div key={fieldId} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="font-medium">{fieldInfo.label}</div>
                            <div className="text-sm text-muted-foreground font-mono">{fieldId}</div>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="text-xs">
                              {fieldInfo.type}
                            </Badge>
                            <Badge variant="default" className="text-xs">
                              Published
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="text-sm font-medium text-muted-foreground mb-1">Response:</div>
                          <div className="min-h-[2rem] p-2 bg-muted/50 rounded border">
                            {renderResponseValue(responseData)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Unpublished/Legacy Form Responses */}
          {unpublishedResponses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">Unpublished</Badge>
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Legacy/Removed Fields
                </CardTitle>
                <CardDescription>
                  Responses to fields that have been removed from the current form but were present when this submission was made.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {unpublishedResponses.map(([fieldId, responseData]) => {
                    const fieldInfo = getFieldInfo(fieldId)
                    return (
                      <div key={fieldId} className="border rounded-lg p-4 bg-muted/20">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="font-medium text-muted-foreground">{fieldInfo.label}</div>
                            <div className="text-sm text-muted-foreground font-mono">{fieldId}</div>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="text-xs">
                              {fieldInfo.type}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Unpublished
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="text-sm font-medium text-muted-foreground mb-1">Response:</div>
                          <div className="min-h-[2rem] p-2 bg-muted/50 rounded border">
                            {renderResponseValue(responseData)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-amber-800 dark:text-amber-200">Legacy Data Notice</p>
                      <p className="text-amber-700 dark:text-amber-300 mt-1">
                        These fields were part of the form when this submission was made but have since been removed or renamed. 
                        The data is preserved for historical accuracy.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {publishedResponses.length === 0 && unpublishedResponses.length === 0 && (
            <Card>
              <CardContent className="text-center py-8 text-muted-foreground">
                <p>No responses found in this submission.</p>
              </CardContent>
            </Card>
          )}

          {/* Raw Data */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Raw Data</CardTitle>
              <CardDescription>
                Complete submission data in JSON format for debugging purposes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
                {JSON.stringify(submission, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      </EditorDialogContent>
    </EditorDialog>
  )
}
