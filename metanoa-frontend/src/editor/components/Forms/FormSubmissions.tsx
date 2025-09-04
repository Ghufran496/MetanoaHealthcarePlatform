import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  EditorDialog, 
  EditorDialogContent, 
  EditorDialogDescription, 
  EditorDialogFooter, 
  EditorDialogHeader, 
  EditorDialogTitle 
} from '@/components/ui/editor-dialog'
import { 
  Trash2, 
  Eye, 
} from 'lucide-react'
import { useFormSubmissions } from '@/editor/apiHooks/useFormSubmissions'
import { SubmissionViewer } from './SubmissionViewer'
import { useToast } from '@/editor/hooks/use-toast'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useForms } from '@/editor/apiHooks'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Menu } from 'lucide-react'
import { Copy } from 'lucide-react'
import { Edit } from 'lucide-react'
import { RefreshCw } from 'lucide-react'
import { Link } from 'lucide-react'
import { getAuthHeaders } from '@/lib/auth'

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

export function FormSubmissions() {
  const { formId } = useParams<{ formId: string }>()
  const navigate = useNavigate()
  const { getFormById } = useForms()
  const { getFormSubmissions, deleteSubmission } = useFormSubmissions()
  const { toast } = useToast()

  const [form, setForm] = useState<any>(null)
  const [workspace, setWorkspace] = useState<any>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [submissionToDelete, setSubmissionToDelete] = useState<Submission | null>(null)
  const [publishedFields, setPublishedFields] = useState<FormField[]>([]) // Only currently published fields
  const [unpublishedFields, setUnpublishedFields] = useState<FormField[]>([]) // Only unpublished fields

  useEffect(() => {
    if (formId) {
      loadFormAndSubmissions()
    }
  }, [formId])

  const getDefaultLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      'unifiedAnswerField': 'answer field',
      'unifiedFormField': 'form field',
      'labelElement': 'label element',
      'taskList': 'task list field'
    }
    return `Untitled ${typeLabels[type] || type}`
  }

  const extractFormFields = (formDefinition: any): FormField[] => {
    if (!formDefinition?.content) return []

    const fields: FormField[] = []

    const extractFields = (content: any[]) => {
      content.forEach(element => {
        // Handle unified field types and other elements
        const isUnifiedAnswerField = element.type === 'unifiedAnswerField'
        const isUnifiedFormField = element.type === 'unifiedFormField'
        const isOtherElement = ['labelElement', 'taskList'].includes(element.type)

        if (isUnifiedAnswerField || isUnifiedFormField || isOtherElement) {
          let fieldType = element.type
          let fieldLabel = element.attrs?.label || element.attrs?.text || getDefaultLabel(element.type)

          // For unified fields, get the actual field type from attrs
          if (isUnifiedAnswerField) {
            fieldType = element.attrs?.type || 'shortAnswer'
            fieldLabel = element.attrs?.label || getDefaultLabel(fieldType)
          } else if (isUnifiedFormField) {
            fieldType = element.attrs?.type || 'multiple-choice'
            fieldLabel = element.attrs?.label || getDefaultLabel(fieldType)
          }

          fields.push({
            id: element.id,
            label: fieldLabel,
            type: fieldType,
            isPublished: true
          })
        }
        if (element.content) {
          extractFields(element.content)
        }
      })
    }

    extractFields(formDefinition.content)
    return fields
  }

  // Fixed function to properly identify unpublished fields
  const findAllFieldsFromSubmissions = (submissions: Submission[], currentPublishedFields: FormField[]): { allFields: FormField[], unpublishedFields: FormField[] } => {
    const publishedFieldIds = new Set(currentPublishedFields.map(f => f.id))
    const allFieldsMap = new Map<string, FormField>()
    const unpublishedFieldsMap = new Map<string, FormField>()



    // Add all currently published fields to allFields
    currentPublishedFields.forEach(field => {
      allFieldsMap.set(field.id, field)
    })

    // Find fields that exist in submissions but not in current form definition
    submissions.forEach(submission => {
      Object.entries(submission.responses).forEach(([fieldId, responseData]) => {
        const isPublished = publishedFieldIds.has(fieldId)
        const metaLabel = responseData?.meta?.label || 'Unknown'
        const metaType = responseData?.meta?.type || 'unknown'

        if (!isPublished && !allFieldsMap.has(fieldId)) {
          // This field exists in submissions but not in current form - it's unpublished
          const label = metaLabel || getDefaultLabel(metaType)

          const unpublishedField = {
            id: fieldId,
            label: label,
            type: metaType,
            isPublished: false
          }

          allFieldsMap.set(fieldId, unpublishedField)
          unpublishedFieldsMap.set(fieldId, unpublishedField)
        }
      })
    })

    return {
      allFields: Array.from(allFieldsMap.values()),
      unpublishedFields: Array.from(unpublishedFieldsMap.values())
    }
  }

  const loadFormAndSubmissions = async () => {
    if (!formId) return

    setLoading(true)
    try {
      // Load form details
      const formResult = await getFormById(formId)
      if (formResult.success && formResult.data) {
        setForm(formResult.data)

        // Try to get workspace information
        if (formResult.data.workspaceId) {
          try {
            const workspaceResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/workspaces/${formResult.data.workspaceId}`, {
              headers: getAuthHeaders()
            })
            if (workspaceResponse.ok) {
              const workspaceData = await workspaceResponse.json()
              if (workspaceData.success && workspaceData.data) {
                setWorkspace(workspaceData.data)
              }
            }
          } catch (workspaceError) {
            console.warn('Failed to load workspace information:', workspaceError)
          }
        }

        // Extract currently published fields from current form definition
        const currentPublishedFields = extractFormFields(formResult.data.formDefinition)
        setPublishedFields(currentPublishedFields)
      }

      // Load submissions from API
      const submissionsResult = await getFormSubmissions(formId)
      if (submissionsResult.success && submissionsResult.data) {
        setSubmissions(submissionsResult.data)

        // Find all fields (published + unpublished) from submissions
        if (formResult.success && formResult.data) {
          const currentPublishedFields = extractFormFields(formResult.data.formDefinition)
          const { unpublishedFields } = findAllFieldsFromSubmissions(submissionsResult.data, currentPublishedFields)

          // setAllFields(allFields)
          setUnpublishedFields(unpublishedFields)
        }
      } else {
        setSubmissions([])
        // setAllFields([])
        setUnpublishedFields([])
      }
    } catch (error) {
      toast({
        title: "Error Loading Data",
        description: "An error occurred while loading form submissions.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewSubmission = (submission: Submission) => {
    setSelectedSubmission(submission)
    setIsViewerOpen(true)
  }

  const handleResubmitSubmission = (submission: Submission) => {
    // Navigate to the form fill page with the submission ID for editing
    const workspaceSlug = workspace ? workspace.title.toLowerCase().replace(/\s+/g, '-') : ''
    if (workspaceSlug) {
      navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/response?edit=${submission.id}`)
    } else {
      navigate(`/dashboard/forms/${formId}/response?edit=${submission.id}`)
    }
  }


  const handleDeleteSubmissionClick = (submission: Submission) => {
    setSubmissionToDelete(submission)
    setDeleteDialogOpen(true)
  }

  const handleDeleteSubmissionConfirm = async () => {
    if (!submissionToDelete) return

    try {
      const result = await deleteSubmission(submissionToDelete.id)

      if (result.success) {
        setSubmissions(prev => prev.filter(s => s.id !== submissionToDelete.id))
        toast({
          title: "Submission Deleted",
          description: "The submission has been deleted successfully.",
        })
      } else {
        throw new Error(result.message || 'Failed to delete submission')
      }
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : "An error occurred while deleting the submission.",
        variant: "destructive",
      })
    } finally {
      setDeleteDialogOpen(false)
      setSubmissionToDelete(null)
    }
  }

  const handleCopyFormLink = async () => {
    if (!formId) return

    const baseUrl = window.location.origin
    const publicFormUrl = `${baseUrl}/forms/${formId}/response`

    try {
      await navigator.clipboard.writeText(publicFormUrl)
      toast({
        title: "Link Copied",
        description: "The form link has been copied to your clipboard.",
      })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy the link. Please copy it manually.",
        variant: "destructive",
      })
    }
  }

  const getFieldValue = (submission: Submission, fieldId: string): string => {
    const responseData = submission.responses[fieldId]
    if (!responseData) return '-'

    // Handle new response format with value and meta
    if (responseData && typeof responseData === 'object' && responseData.value !== undefined) {
      const value = responseData.value
      if (Array.isArray(value)) {
        return value.length > 0 ? value.join(', ') : '-'
      }
      if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No'
      }
      return String(value) || '-'
    }

    // Handle old format
    if (Array.isArray(responseData)) {
      return responseData.length > 0 ? responseData.join(', ') : '-'
    }
    if (typeof responseData === 'boolean') {
      return responseData ? 'Yes' : 'No'
    }
    return String(responseData) || '-'
  }

  const filteredSubmissions = submissions.filter(submission => {
    if (!searchTerm) return true

    const searchLower = searchTerm.toLowerCase()

    // Search in submission ID
    if (submission.id.toLowerCase().includes(searchLower)) return true

    // Search in all field values
    return Object.values(submission.responses).some(responseData => {
      const value = getFieldValue(submission, Object.keys(submission.responses).find(key => submission.responses[key] === responseData) || '')
      return value.toLowerCase().includes(searchLower)
    })
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  // Mobile Actions Menu Component for table rows
  const MobileActionsMenu = ({ submission }: { submission: Submission }) => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 sm:hidden">
          <Menu className="h-3 w-3" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-auto">
        <SheetHeader>
          <SheetTitle>Submission Actions</SheetTitle>
        </SheetHeader>
        <div className="grid gap-3 py-4">
          <Button
            variant="outline"
            onClick={() => handleViewSubmission(submission)}
            className="justify-start gap-2"
          >
            <Eye className="h-4 w-4" />
            View Submission
          </Button>
          <Button
            variant="outline"
            onClick={() => handleResubmitSubmission(submission)}
            className="justify-start gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit Submission
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleDeleteSubmissionClick(submission)}
            className="justify-start gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete Submission
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading submissions...</p>
        </div>
      </div>
    )
  }

  const workspaceSlug = workspace ? workspace.title.toLowerCase().replace(/\s+/g, '-') : ''

  return (
    <>
      {/* Unified Page Header */}

      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-4 sm:py-6 max-w-7xl">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold truncate">Form Submissions</h1>
              <p className="text-muted-foreground text-sm sm:text-base truncate">
                {form?.name || 'Loading...'}
              </p>
            </div>

            {/* Desktop Actions removed */}

            {/* Mobile Actions removed */}
          </div>

          {/* Form Link Card */}
          {form && (
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Link className="h-4 w-4 sm:h-5 sm:w-5" />
                  Public Form Link
                </CardTitle>
                <CardDescription className="text-sm">
                  Share this link with users to collect form responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={`${window.location.origin}/forms/${formId}/response`}
                    readOnly
                    className="font-mono text-xs sm:text-sm flex-1"
                  />
                  <Button
                    onClick={handleCopyFormLink}
                    variant="outline"
                    className="shrink-0 gap-2 text-xs sm:text-sm"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Cards removed by request */}

          {/* Submissions Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Submissions ({filteredSubmissions.length})</CardTitle>
              {/* Description removed */}
            </CardHeader>
            <CardContent className="z-0">
              {filteredSubmissions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No submissions found.</p>
                  {searchTerm ? (
                    <p className="text-sm mt-2">Try adjusting your search criteria.</p>
                  ) : null}
                </div>
              ) : (
                <div className="overflow-x-auto -mx-6 px-6">
                  <div className="min-w-full inline-block align-middle">
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="border-r border-border min-w-[160px] sticky left-0 bg-background z-10">
                            <div className="flex flex-col">
                              <span className="font-medium">Submitted At</span>
                              <span className="text-xs text-muted-foreground">Actions</span>
                            </div>
                          </TableHead>
                          {/* Published Fields */}
                          {publishedFields.map((field, index) => (
                            <TableHead
                              key={field.id}
                              className={`border-r border-border min-w-[140px] ${index === publishedFields.length - 1 && unpublishedFields.length === 0 ? 'border-r-0' : ''}`}
                            >
                              <div className="flex flex-col">
                                <span className="font-medium text-sm truncate" title={field.label}>
                                  {field.label}
                                </span>
                                <Badge variant="default" className="text-xs w-fit mt-1">
                                  Published
                                </Badge>
                              </div>
                            </TableHead>
                          ))}
                          {/* Unpublished Fields */}
                          {unpublishedFields.map((field, index) => (
                            <TableHead
                              key={field.id}
                              className={`border-r border-border min-w-[140px] ${index === unpublishedFields.length - 1 ? 'border-r-0' : ''}`}
                            >
                              <div className="flex flex-col">
                                <span className="font-medium text-muted-foreground text-sm truncate" title={field.label}>
                                  {field.label}
                                </span>
                                <Badge variant="secondary" className="text-xs w-fit mt-1">
                                  Unpublished
                                </Badge>
                              </div>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredSubmissions.map((submission) => (
                          <TableRow key={submission.id} className="hover:bg-muted/50 group">
                            <TableCell className="border-r border-border sticky left-0 bg-background group-hover:bg-muted/50 z-10">
                              <div className="flex flex-col gap-2">
                                <span className="font-mono text-xs sm:text-sm">
                                  {formatDate(submission.submittedAt)}
                                </span>
                                <div className="flex gap-1">
                                  {/* Desktop Actions */}
                                  <div className="hidden sm:flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleViewSubmission(submission)}
                                      className="h-6 w-6 p-0 hover:bg-primary/10"
                                      title="View submission"
                                    >
                                      <Eye className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleResubmitSubmission(submission)}
                                      className="h-6 w-6 p-0 hover:bg-blue-100 text-blue-600 hover:text-blue-700"
                                      title="Edit submission"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteSubmissionClick(submission)}
                                      className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                      title="Delete submission"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  {/* Mobile Actions */}
                                  <MobileActionsMenu submission={submission} />
                                </div>
                              </div>
                            </TableCell>
                            {/* Published Field Values */}
                            {publishedFields.map((field, index) => (
                              <TableCell
                                key={field.id}
                                className={`border-r border-border ${index === publishedFields.length - 1 && unpublishedFields.length === 0 ? 'border-r-0' : ''}`}
                              >
                                <div className="max-w-[120px] truncate text-xs sm:text-sm" title={getFieldValue(submission, field.id)}>
                                  {getFieldValue(submission, field.id)}
                                </div>
                              </TableCell>
                            ))}
                            {/* Unpublished Field Values */}
                            {unpublishedFields.map((field, index) => (
                              <TableCell
                                key={field.id}
                                className={`text-muted-foreground border-r border-border ${index === unpublishedFields.length - 1 ? 'border-r-0' : ''}`}
                              >
                                <div className="max-w-[120px] truncate text-xs sm:text-sm" title={getFieldValue(submission, field.id)}>
                                  {getFieldValue(submission, field.id)}
                                </div>
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Field Legend removed */}
        </div>

        {/* Delete Confirmation Dialog */}
        <EditorDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <EditorDialogContent className="sm:max-w-[425px]">
            <EditorDialogHeader>
              <EditorDialogTitle>Delete submission</EditorDialogTitle>
              <EditorDialogDescription>
                Are you sure you want to delete this submission?
                This action cannot be undone and will permanently remove all response data.
              </EditorDialogDescription>
            </EditorDialogHeader>
            <EditorDialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteSubmissionConfirm}
              >
                Delete Submission
              </Button>
            </EditorDialogFooter>
          </EditorDialogContent>
        </EditorDialog>

        {/* Submission Viewer Modal */}
        {selectedSubmission && (
          <SubmissionViewer
            submission={selectedSubmission}
            form={form}
            open={isViewerOpen}
            onOpenChange={setIsViewerOpen}
            formFields={publishedFields}
            unpublishedFields={unpublishedFields}
          />
        )}
      </div>
    </>
  )
}
