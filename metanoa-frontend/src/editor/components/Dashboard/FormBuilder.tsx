import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import Editor from '@/editor/components/Editor/Editor'
import { FormElementModal } from './FormElementModal'
import { FormField } from './FormField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Plus, Save, Eye, Loader2, Upload, AlertCircle } from 'lucide-react'
import { processFormWithUniqueIds, validateFormContent, mergeContentWithExistingIds } from '@/editor/helpers/formProcessor'
import { useForms, type FormData } from '@/editor/apiHooks'
import { useToast } from '@/editor/hooks/use-toast'
import { useNavigate } from 'react-router-dom'
import { uploadFn } from '@/editor/components/image-comand'
import { FormRenderer } from '@/editor/components/Forms/FormRenderer'

interface FormElement {
  title: string
  description: string
  icon: React.ReactNode
  searchTerms: string[]
  command: string
  category: 'basic' | 'structure' | 'media' | 'form' | 'formatting'
  requiresInput?: boolean
  inputPlaceholder?: string
  inputValidation?: (value: string) => boolean
  inputErrorMessage?: string
  inputData?: string
}

interface FormBuilderProps {
  workspaces: any[]
}

export function FormBuilder({ workspaces }: FormBuilderProps) {
  const { workspaceName, formName, formId } = useParams<{ workspaceName?: string; formName?: string; formId?: string }>()
  const [content, setContent] = useState<any>(null)
  const [originalContentWithIds, setOriginalContentWithIds] = useState<any>(null) // Track original content with IDs
  const [isElementModalOpen, setIsElementModalOpen] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [formFields, setFormFields] = useState<string[]>(['initial-field'])
  const [existingForm, setExistingForm] = useState<any>(null)
  const [loadingForm, setLoadingForm] = useState(false)
  const editorRef = useRef<any>(null)
  const { toast } = useToast()
  const navigate = useNavigate()
  const { saveForm, updateForm, getFormById, loading: isSaving } = useForms()
  const [isPublishing, setIsPublishing] = useState(false)
  const [previewFormData, setPreviewFormData] = useState<Record<string, any>>({})
  const [previewErrors, setPreviewErrors] = useState<Record<string, string>>({})

  // NEW: refs to hold live editor content without triggering re-renders
  const contentRef = useRef<any>(null)
  const htmlRef = useRef<string>('')

  // JSON textarea state for displaying and editing form content as JSON
  const [jsonText, setJsonText] = useState<string>('')
  const [jsonError, setJsonError] = useState<string>('')
  const [hasJsonChanges, setHasJsonChanges] = useState(false)

  // Determine if we're editing an existing form or creating a new one
  const isEditingExistingForm = !!formId

  // Decode names from URL
  const decodedWorkspaceName = workspaceName?.replace(/-/g, ' ') || ''
  const decodedFormName = formName?.replace(/-/g, ' ') || existingForm?.name || ''

  // Find the current workspace
  const currentWorkspace = workspaces.find(workspace =>
    workspace.title.toLowerCase().replace(/\s+/g, '-') === workspaceName ||
    workspace.id === existingForm?.workspaceId
  )

  // Function to handle JSON textarea changes
  const handleJsonChange = useCallback((value: string) => {
    setJsonText(value)
    setHasJsonChanges(true)
    
    // Validate JSON syntax
    try {
      if (value.trim()) {
        JSON.parse(value)
        setJsonError('')
      } else {
        setJsonError('')
      }
    } catch (error) {
      setJsonError('Invalid JSON syntax: ' + (error as Error).message)
    }
  }, [])

  // Function to update JSON text from current form content
  const updateJsonFromContent = useCallback((formContent: any) => {
    if (formContent) {
      setJsonText(JSON.stringify(formContent, null, 2))
      setHasJsonChanges(false)
      setJsonError('')
    }
  }, [])

  // Load existing form data if we're editing
  useEffect(() => {
    if (formId && isEditingExistingForm) {
      loadExistingForm()
    }
  }, [formId, isEditingExistingForm])

  // Monitor editor ref
  useEffect(() => {
    // Ensure editor is properly initialized with content when it becomes available
    if (editorRef.current && content && isEditingExistingForm) {
      // Set content only if it's different from current content to avoid unnecessary updates
      const currentContent = editorRef.current.getJSON();
      if (JSON.stringify(currentContent) !== JSON.stringify(content)) {
        editorRef.current.commands.setContent(content);
      }
    }
  }, [editorRef.current, content, isEditingExistingForm])

  // State for tracking original content with IDs for field preservation
  useEffect(() => {
    if (isEditingExistingForm && existingForm) {

      // Prefer existingForm.content but fall back to existingForm.formDefinition (old schema)
      const contentFromDb = existingForm.content ?? existingForm.formDefinition;

      // Normalize to TipTap's expected `{type: 'doc'}` structure
      const normalizedContent = contentFromDb
        ? (contentFromDb.type === 'form'
          ? { type: 'doc', content: contentFromDb.content || [] }
          : contentFromDb)
        : { type: 'doc', content: [] };

      setOriginalContentWithIds(normalizedContent);
      setContent(normalizedContent); // Set content state immediately

      // Set editor content explicitly to ensure it matches what we just stored
      if (editorRef.current) {
        editorRef.current.commands.setContent(normalizedContent);
      }

      // Initialize refs
      contentRef.current = normalizedContent;
      htmlRef.current = existingForm.formHtml || '';

      // Initialize JSON textarea with current content
      updateJsonFromContent(normalizedContent);

    }
  }, [isEditingExistingForm, existingForm, updateJsonFromContent]);

  // Initialize JSON textarea for new forms
  useEffect(() => {
    if (!isEditingExistingForm && !existingForm) {
      // For new forms, initialize with empty document structure
      const emptyContent = { type: 'doc', content: [] };
      updateJsonFromContent(emptyContent);
    }
  }, [isEditingExistingForm, existingForm, updateJsonFromContent]);

  const loadExistingForm = async () => {
    if (!formId) return

    setLoadingForm(true)
    try {
      const result = await getFormById(formId)
      if (result.success && result.data) {
        setExistingForm(result.data)
        // Normalize the form definition structure to match TipTap's expected format
        const normalizedContent = result.data.formDefinition?.type === 'form'
          ? { type: 'doc', content: result.data.formDefinition.content || [] }
          : result.data.formDefinition
        setContent(normalizedContent)
        setOriginalContentWithIds(normalizedContent) // Store original content with IDs
        // NEW – initialise refs so they stay up-to-date without causing re-renders
        contentRef.current = normalizedContent
        htmlRef.current = result.data.formHtml || ''
      } else {
        toast({
          title: "Form Not Found",
          description: "The requested form could not be found.",
          variant: "destructive",
        })
        navigate('/dashboard')
      }
    } catch (error) {
      toast({
        title: "Error Loading Form",
        description: "An error occurred while loading the form.",
        variant: "destructive",
      })
      navigate('/dashboard')
    } finally {
      setLoadingForm(false)
    }
  }

  const handleInsertElement = useCallback((element: FormElement) => {



    // Add a small delay to ensure editor is ready
    setTimeout(() => {
      if (!editorRef.current) {
        console.error('Editor ref not available after timeout')
        toast({
          title: "Editor Not Ready",
          description: "Please wait for the editor to load before adding elements.",
          variant: "destructive",
        })
        return
      }

      const editor = editorRef.current




      if (!editor.chain || typeof editor.chain !== 'function') {
        console.error('Editor does not have chain method')
        toast({
          title: "Editor Not Ready",
          description: "Editor is not fully initialized. Please try again.",
          variant: "destructive",
        })
        return
      }

      try {
        // Ensure editor is focused first
        if (editor.commands && editor.commands.focus) {
          editor.commands.focus()
        }

        // Map the element command to the appropriate editor command
        switch (element.command) {
          case 'paragraph':
            editor.chain().focus().setParagraph().run()
            break

          case 'shortAnswer':
            editor.chain().focus().insertUnifiedAnswerField('shortAnswer').run()
            break
          case 'longAnswer':
            editor.chain().focus().insertUnifiedAnswerField('longAnswer').run()
            break
          case 'multipleChoice':
            editor.chain().focus().insertUnifiedFormField('multiple-choice').run()
            break
          case 'checkboxes':
            editor.chain().focus().insertUnifiedFormField('checkboxes').run()
            break
          case 'dropdown':
            editor.chain().focus().insertUnifiedFormField('dropdown').run()
            break
          case 'multiSelect':
            editor.chain().focus().insertUnifiedFormField('multi-select').run()
            break
          case 'datePicker':
            editor.chain().focus().insertDatePicker().run()
            break
          case 'labelElement':
            editor.chain().focus().insertLabel().run()
            break
          case 'taskList':
            editor.chain().focus().toggleTaskList().run()
            break
          case 'heading1':
            editor.chain().focus().setHeading({ level: 1 }).run()
            break
          case 'heading2':
            editor.chain().focus().setHeading({ level: 2 }).run()
            break
          case 'heading3':
            editor.chain().focus().setHeading({ level: 3 }).run()
            break
          case 'bulletList':
            editor.chain().focus().toggleBulletList().run()
            break
          case 'orderedList':
            editor.chain().focus().toggleOrderedList().run()
            break
          case 'quote':
            editor.chain().focus().toggleBlockquote().run()
            break
          case 'codeBlock':
            editor.chain().focus().toggleCodeBlock().run()
            break
          case 'link':
            editor.chain().focus().setLink({ href: 'https://' }).run()
            break
          case 'horizontalRule':
            editor.chain().focus().setHorizontalRule().run()
            break
          case 'mathematics':
            editor.chain().focus().insertContent('$ $').run()
            break
          case 'image':
            // Handle image upload
            const input = document.createElement("input")
            input.type = "file"
            input.accept = "image/*"
            input.onchange = async () => {
              if (input.files?.length) {
                const file = input.files[0]
                const pos = editor.view.state.selection.from
                uploadFn(file, editor.view, pos)
              }
            }
            input.click()
            break
          case 'youtube':
            // Handle YouTube video with input data
            if (element.inputData) {
              editor.chain().focus().setYoutubeVideo({ src: element.inputData }).run()
            }
            break
          case 'twitter':
            // Handle Twitter post with input data
            if (element.inputData) {
              editor.chain().focus().setTweet({ src: element.inputData }).run()
            }
            break
          case 'highlight':
            editor.chain().focus().toggleHighlight().run()
            break
          case 'color':
            editor.chain().focus().setColor('#000000').run()
            break
          case 'textStyle':
            editor.chain().focus().setMark('textStyle').run()
            break
          case 'underline':
            editor.chain().focus().toggleUnderline().run()
            break
          default:
            console.warn(`Unknown command: ${element.command}`)
        }


      } catch (error) {
        console.error('Error inserting element:', error)
        toast({
          title: "Insert Failed",
          description: `Failed to insert ${element.title}. Please try again.`,
          variant: "destructive",
        })
      }

      setIsElementModalOpen(false)
    }, 100) // 100ms delay
  }, [toast])

  const handleDeleteField = useCallback((fieldId: string) => {
    setFormFields(prev => prev.filter(id => id !== fieldId))
  }, [])

  const handleAddElement = useCallback(() => {

    setIsElementModalOpen(true)
  }, [])

  const handleSave = useCallback(async () => {
    // Check if user has made changes to JSON textarea and apply them
    let currentContent = contentRef.current
    const currentHtml = htmlRef.current

    if (hasJsonChanges && jsonText.trim()) {
      // Validate and apply JSON changes
      if (jsonError) {
        toast({
          title: "Invalid JSON",
          description: "Please fix the JSON syntax errors before saving.",
          variant: "destructive",
        })
        return
      }

      try {
        const parsedJson = JSON.parse(jsonText)
        // Validate the parsed JSON structure
        if (!validateFormContent(parsedJson)) {
          toast({
            title: "Invalid JSON Structure",
            description: "The JSON structure is not valid for a form definition.",
            variant: "destructive",
          })
          return
        }
        
        // Update the current content with JSON changes
        currentContent = parsedJson
        contentRef.current = parsedJson
        
        // Update the visual editor with the new content
        if (editorRef.current) {
          editorRef.current.commands.setContent(parsedJson)
        }
        
        // Update the content state
        setContent(parsedJson)
      } catch (error) {
        toast({
          title: "JSON Parse Error",
          description: "Unable to parse the JSON content.",
          variant: "destructive",
        })
        return
      }
    }

    if (!currentContent) {
      toast({
        title: "No Content",
        description: "Please add some content to your form before saving.",
        variant: "destructive",
      })
      return
    }

    if (!currentWorkspace && !isEditingExistingForm) {
      toast({
        title: "Workspace Error",
        description: "Unable to find the current workspace.",
        variant: "destructive",
      })
      return
    }

    // Validate form content
    if (!validateFormContent(currentContent)) {
      toast({
        title: "Invalid Content",
        description: "The form content structure is invalid.",
        variant: "destructive",
      })
      return
    }

    // Process content with appropriate mode
    const processedContent = isEditingExistingForm
      ? currentContent // Already processed in handleContentChange
      : processFormWithUniqueIds(currentContent, false) // Generate new IDs for create mode

    try {
      if (isEditingExistingForm && formId) {
        // Update existing form
        const updateData = {
          formDefinition: processedContent,
          formHtml: currentHtml,
          isActive: false // Keep as draft when saving
        }

        const result = await updateForm(formId, updateData)

        if (result.success) {
          toast({
            title: "Form Saved",
            description: `${decodedFormName} has been saved successfully.`,
          })

          // Update local content with the processed version (with IDs)
          setContent(processedContent)
          setExistingForm((prev: any) => ({ ...prev, ...updateData }))
          
          // Update JSON textarea with the processed content
          updateJsonFromContent(processedContent)
        } else {
          throw new Error(result.message || 'Failed to save form')
        }
      } else {
        // Create new form (fallback for old flow)
        const formData: FormData = {
          name: decodedFormName,
          description: `Form created in ${decodedWorkspaceName} workspace`,
          formType: 'Assessment',
          formDefinition: processedContent,
          formHtml: currentHtml,
          workspaceId: currentWorkspace.id,
          isActive: false
        }

        const result = await saveForm(formData)

        if (result.success) {
          toast({
            title: "Form Saved",
            description: `${decodedFormName} has been saved successfully.`,
          })

          // Update local content with the processed version (with IDs)
          setContent(processedContent)
          
          // Update JSON textarea with the processed content
          updateJsonFromContent(processedContent)
        } else {
          throw new Error(result.message || 'Failed to save form')
        }
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred while saving the form.",
        variant: "destructive",
      })
    }
  }, [isEditingExistingForm, toast, saveForm, updateForm, formId, decodedFormName, decodedWorkspaceName, currentWorkspace, htmlRef, hasJsonChanges, jsonText, jsonError, updateJsonFromContent])

  // In FormBuilder.tsx, update the handleContentChange function with better logging:

  // Add this debugging function to FormBuilder.tsx in the handleContentChange:

  const handleContentChange = useCallback((jsonContent: any, htmlContent: any) => {

    if (isEditingExistingForm && originalContentWithIds && formId) {


      // Log original IDs

      if (originalContentWithIds?.content) {

        originalContentWithIds.content.forEach((item: any) => {
          if (item.type === 'shortAnswer') {

          }
        })
      } else {

      }

      // Log new content (before processing) - RAW JSON from editor
      console.log('🔍 RAW JSON from editor.getJSON():', JSON.stringify(jsonContent, null, 2))

      if (jsonContent?.content) {
        console.log('New content (before processing):')
        jsonContent.content.forEach((item: any) => {
          if (item.type === 'shortAnswer') {


          }
        })
      }

      // In edit mode: Use intelligent merging to preserve existing IDs
      // In edit mode, preserve existing IDs from the original content
      const mergedContent = mergeContentWithExistingIds(jsonContent, originalContentWithIds, true)
      // STORE ONLY IN REFS (no setState → no re-render)
      contentRef.current = mergedContent
      htmlRef.current = htmlContent

      // Log merged content (after processing)
      if (mergedContent?.content) {
        console.log('Merged content (after processing):')
        mergedContent.content.forEach((item: any) => {
          if (item.type === 'shortAnswer') {

          }
        })
      }


    } else {
      // In create mode: Preserve IDs within the current session to prevent regeneration
      const mergedContent = mergeContentWithExistingIds(jsonContent, contentRef.current, false)
      contentRef.current = mergedContent
      htmlRef.current = htmlContent
    }

    // removed setState calls to keep focus intact
  }, [isEditingExistingForm, originalContentWithIds])

  const handlePublish = useCallback(async () => {
    const currentContent = contentRef.current
    const currentHtml = htmlRef.current

    if (!currentContent) {
      toast({
        title: "No Content",
        description: "Please add some content to your form before publishing.",
        variant: "destructive",
      })
      return
    }

    if (!currentWorkspace && !isEditingExistingForm) {
      toast({
        title: "Workspace Error",
        description: "Unable to find the current workspace.",
        variant: "destructive",
      })
      return
    }

    // Validate form content
    if (!validateFormContent(currentContent)) {
      toast({
        title: "Invalid Content",
        description: "The form content structure is invalid.",
        variant: "destructive",
      })
      return
    }

    setIsPublishing(true)

    const processedContent = isEditingExistingForm
      ? currentContent // Already processed
      : processFormWithUniqueIds(currentContent, false)

    try {
      if (isEditingExistingForm && formId) {
        // Update existing form and publish it
        const updateData = {
          formDefinition: processedContent,
          formHtml: currentHtml,
          isActive: true // Publish the form
        }

        const result = await updateForm(formId, updateData)

        if (result.success) {
          toast({
            title: "Form Published",
            description: `${decodedFormName} has been published successfully.`,
          })
        } else {
          throw new Error(result.message || 'Failed to publish form')
        }
      } else {
        // Create new form and publish it (fallback for old flow)
        const formData: FormData = {
          name: decodedFormName,
          description: `Form created in ${decodedWorkspaceName} workspace`,
          formType: 'Assessment',
          formDefinition: processedContent,
          formHtml: currentHtml,
          workspaceId: currentWorkspace.id,
          isActive: true
        }

        const result = await saveForm(formData)

        if (result.success) {
          toast({
            title: "Form Published",
            description: `${decodedFormName} has been published successfully.`,
          })
        } else {
          throw new Error(result.message || 'Failed to publish form')
        }
      }
    } catch (error) {
      toast({
        title: "Publish Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred while publishing the form.",
        variant: "destructive",
      })
    }

    setIsPublishing(false)
  }, [isEditingExistingForm, toast, saveForm, updateForm, navigate, formId, decodedFormName, decodedWorkspaceName, currentWorkspace, existingForm, htmlRef, workspaceName])

  const handlePreview = useCallback(async () => {
    // Trigger a save before showing preview so DB is up-to-date
    await handleSave()
    setIsPreviewOpen(true)
    // Reset preview form data when opening preview
    setPreviewFormData({})
    setPreviewErrors({})
  }, [handleSave])

  const handlePreviewFieldChange = useCallback((fieldId: string, value: any, meta: { label: string; type: string }) => {
    setPreviewFormData(prev => ({
      ...prev,
      [fieldId]: {
        value,
        meta
      }
    }))

    // Clear error for this field if it exists
    if (previewErrors[fieldId]) {
      setPreviewErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldId]
        return newErrors
      })
    }
  }, [previewErrors])

  if (loadingForm) {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin mb-4" />
        <p className="text-muted-foreground">Loading form...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Form Builder Area */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <Card className="p-6 space-y-6">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{decodedFormName}</h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-start">
                <Button
                  onClick={handleAddElement}
                  className="gap-2"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Element
                </Button>

                {/* Action buttons moved here for better hierarchy */}
                <Button variant="outline" onClick={handlePreview} className="gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
                <Button variant="outline" onClick={handleSave} disabled={isSaving} className="gap-2">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
                <Button onClick={handlePublish} disabled={isPublishing || isSaving} className="gap-2">
                  {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {isPublishing ? 'Publishing...' : (existingForm?.isActive ? 'Re-publish' : 'Publish')}
                </Button>
              </div>

              {/* Horizontal separator below controls */}
              <Separator className="my-2" />
            </div>

            {/* Form Building Area - Editor with Block Controls */}
            <div className="space-y-2">
              <div className="rounded-lg pt-0 px-0 pb-6 bg-background relative">
                <Editor
                  ref={editorRef}
                  initialValue={content}
                  onChange={handleContentChange}
                  isEditable={true}
                // onAddElement={handleAddElement}
                />
              </div>

              {/* JSON Editor Textarea */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="json-editor" className="text-sm font-medium">
                    Form JSON Structure
                  </Label>
                  {hasJsonChanges && (
                    <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Unsaved changes
                    </span>
                  )}
                  {jsonError && (
                    <span className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      JSON Error
                    </span>
                  )}
                </div>
                <Textarea
                  id="json-editor"
                  value={jsonText}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  placeholder="Form JSON will appear here after saving..."
                  className="min-h-[200px] font-mono text-sm"
                  style={{ fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace' }}
                />
                {jsonError && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {jsonError}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  You can edit the JSON directly. Changes will be applied to the visual editor when you save.
                </p>
              </div>

              {/* Additional form fields can be added here */}
              {formFields.slice(1).map((fieldId) => (
                <FormField
                  key={fieldId}
                  id={fieldId}
                  onAddElement={handleAddElement}
                  onDelete={() => handleDeleteField(fieldId)}
                // onDragStart={(e) => handleDragStart(e, fieldId)}
                >
                  <div className="border rounded-lg p-4 min-h-[100px] bg-background">
                    <p className="text-muted-foreground">Additional form field</p>
                  </div>
                </FormField>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Form Element Modal */}
      <FormElementModal
        open={isElementModalOpen}
        onOpenChange={setIsElementModalOpen}
        onInsertElement={handleInsertElement}
      />

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="!fixed !inset-0 !w-screen !h-screen !max-w-none !max-h-none !m-0 !p-0 !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0 flex flex-col">
          <DialogHeader className="p-4 border-b shrink-0">
            <DialogTitle>Form Preview - {decodedFormName}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 p-6 overflow-auto bg-background">
            <div className="max-w-4xl mx-auto">
              <div className="bg-background rounded-lg shadow-sm border p-6">
                {contentRef.current && contentRef.current.content && contentRef.current.content.length > 0 ? (
                  <FormRenderer
                    formDefinition={contentRef.current}
                    formData={previewFormData}
                    errors={previewErrors}
                    onChange={handlePreviewFieldChange}
                  />
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg mb-2">No content to preview</p>
                    <p className="text-sm">Start building your form to see the preview here.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
