// Assessment modal window logic moved from assesments-client-profile-departments.tsx
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useForms, useFormSubmissions } from '@/editor/apiHooks';
import { FormRenderer } from '@/editor/components/Forms/FormRenderer';
import { Loader2 } from 'lucide-react';
import { RichTextEditorCard } from '@/components/sessions/rich-text-editor-card';
import { SignatureCard } from "@/components/ui/signature-card";
import { useAuth } from "@/contexts/AuthContext";
import { useConfirmation } from "@/hooks/use-confirmation";

export function AssessmentModal({ 
  open,
  onOpenChange,
  formId, 
  submissionId, 
  additionalData = {}, 
  onSuccess 
}: { 
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formId: string
  submissionId?: string
  additionalData?: Record<string, any>
  onSuccess?: (result: any) => void
}) {
  // Add translation hook
  const { t } = useTranslation();
  
  // Get current user from auth context
  const { user: currentUser } = useAuth();
  
  // Form-related state
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isEditing, setIsEditing] = useState(false);
  
  // Report-related state
  const [reportText, setReportText] = useState("");
  
  // Add state for report generation loading
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  
  // Signature state
  const [isSigned, setIsSigned] = useState(false);
  const [wasSignedPreviously, setWasSignedPreviously] = useState(false);

  // API hooks
  const { getFormById } = useForms();
  const { submitForm, getSubmissionById, updateSubmission } = useFormSubmissions();

  // Add state reset function
  const resetFormState = () => {
    setForm(null);
    setLoading(false);
    setSubmitting(false);
    setFormData({});
    setErrors({});
    setIsEditing(false);
    setReportText("");
    setIsGeneratingReport(false);
    setIsSigned(false);
  };

  // Add immediate state reset when modal opens
  useEffect(() => {
    if (open) {
      // IMMEDIATELY reset all form state to prevent showing old data
      resetFormState();
      
      // Then load form and submission data if formId is provided
      if (formId) {
        loadFormAndSubmission();
      }
    }
  }, [open, formId]);

  // Add state cleanup when modal closes
  useEffect(() => {
    if (!open) {
      // Clean up state when modal closes
      resetFormState();
    }
  }, [open]);

  // Load form and submission data when formId or submissionId changes
  useEffect(() => {
    if (open && formId) {
      loadFormAndSubmission();
    }
  }, [formId, submissionId]);

  const loadFormAndSubmission = async () => {
    if (!formId) return;

    setLoading(true);
    try {
      // Load form details
      const formResult = await getFormById(formId);
      if (formResult.success && formResult.data) {
        setForm(formResult.data);
      } else {
        toast.error("Form Not Found", {
          description: "The requested form could not be found or is no longer available.",
        });
        onOpenChange(false);
        return;
      }

      // If editing, load existing submission
      if (submissionId) {
        setIsEditing(true);
        const submissionResult = await getSubmissionById(submissionId);

        if (submissionResult.success && submissionResult.data) {
          // Pre-populate form data from existing submission
          const prefilledData: Record<string, any> = {};
          
          // Based on the API response structure: data.responseData
          const responseData = (submissionResult.data as any).responseData;
          
          if (responseData) {
            Object.entries(responseData).forEach(([fieldId, fieldData]: [string, any]) => {
              if (fieldData && typeof fieldData === 'object' && fieldData.value !== undefined) {
                // New format with value and meta
                prefilledData[fieldId] = {
                  value: fieldData.value,
                  meta: {
                    label: fieldData.meta?.label || fieldId,
                    type: fieldData.meta?.type || 'text'
                  }
                };
              } else if (fieldData !== undefined) {
                // Legacy format - direct value
                prefilledData[fieldId] = {
                  value: fieldData,
                  meta: {
                    label: fieldId,
                    type: 'text'
                  }
                };
              }
            });
          }
          
          setFormData(prefilledData);
          
          // Also load report text if available
          if (responseData && responseData.reportText) {
            setReportText(responseData.reportText);
          }
          
          // Check if already signed from responseData.signature
          if (responseData && responseData.signature && responseData.signature.isSigned) {
            setIsSigned(true);
            setWasSignedPreviously(true);
          }
        } else {
          toast.error("Submission Not Found", {
            description: "The requested submission could not be found or is no longer available.",
          });
          onOpenChange(false);
          return;
        }
      }
    } catch (error) {
      console.error('Error loading form or submission:', error);
      toast.error("Loading Error", {
        description: "An error occurred while loading the form. Please try again.",
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  // Form field change handler
  const handleFieldChange = (fieldId: string, value: any, meta: { label: string; type: string }) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: {
        value,
        meta
      }
    }));

    // Clear error for this field if it exists
    if (errors[fieldId]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  // Get form fields for validation
  const getFormFields = () => {
    if (!form?.formDefinition?.content) return [];

    const fields: any[] = [];

    const extractFields = (content: any[]) => {
      content.forEach(element => {
        if (element.type && ['unifiedFormField', 'unifiedAnswerField', 'taskList'].includes(element.type)) {
          fields.push(element);
        }
        if (element.content) {
          extractFields(element.content);
        }
      });
    };

    extractFields(form.formDefinition.content);
    return fields;
  };

  // Form validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    const formFields = getFormFields();

    formFields.forEach(field => {
      const fieldId = field.id;
      const attrs = field.attrs || {};
      const isRequired = attrs.required;
      const fieldData = formData[fieldId];

      if (isRequired) {
        if (!fieldData || !fieldData.value) {
          newErrors[fieldId] = `${attrs.label || 'This field'} is required`;
        } else {
          // Handle unified form field types
          if (field.type === 'unifiedFormField') {
            const fieldType = attrs.type;
            const normalizedType = fieldType?.replace('-', '') === 'multiSelect' ? 'multiSelect' :
              fieldType?.replace('-', '') === 'multipleChoice' ? 'multipleChoice' :
                fieldType;

            // Check for empty arrays (checkboxes, multiSelect)
            if ((normalizedType === 'checkboxes' || normalizedType === 'multiSelect') && Array.isArray(fieldData.value) && fieldData.value.length === 0) {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`;
            }
            // Check for empty strings (dropdown, multipleChoice)
            else if ((normalizedType === 'dropdown' || normalizedType === 'multipleChoice') && typeof fieldData.value === 'string' && fieldData.value.trim() === '') {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`;
            }
          } else {
            // Handle unified answer field types
            // Check for empty strings
            if (typeof fieldData.value === 'string' && fieldData.value.trim() === '') {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`;
            }
          }
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission handler
  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Validation Error", {
        description: "Please fill in all required fields.",
      });
      return;
    }

    if (!formId) {
      toast.error("Error", {
        description: "Form ID is missing.",
      });
      return;
    }

    setSubmitting(true);

    try {
      // Transform formData to the expected response format
      const responseData: Record<string, any> = {};

      Object.entries(formData).forEach(([fieldId, fieldData]) => {
        responseData[fieldId] = {
          value: fieldData.value,
          meta: fieldData.meta
        };
      });

      // Include report text in the response data only for existing assessments
      if (submissionId && reportText.trim()) {
        responseData.reportText = reportText;
      }
      
      // Include signature data in the response data only for existing assessments
      if (submissionId) {
        responseData.signature = {
          isSigned: isSigned
        };
      }

      const submissionData = {
        formId: formId,
        responses: responseData,
        submitterInfo: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        },
        // Include additional data (e.g., clientId, departmentId)
        ...additionalData,
        // Map clientId to patientId for API compatibility
        ...(additionalData.clientId && { patientId: additionalData.clientId })
      };

      let result;
      if (isEditing && submissionId) {
        // Update existing submission
        result = await updateSubmission(submissionId, submissionData);
      } else {
        // Create new submission
        result = await submitForm(submissionData);
      }

      if (result.success) {
        toast.success("Success", {
          description: `Form ${isEditing ? 'updated' : 'submitted'} successfully!`,
        });
        
        // Call onSuccess callback if provided
        if (onSuccess) {
          onSuccess(result);
        }
        
        onOpenChange(false);
      } else {
        throw new Error(result.message || `Failed to ${isEditing ? 'update' : 'submit'} form`);
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error(`${isEditing ? 'Update' : 'Submission'} Failed`, {
        description: error instanceof Error ? error.message : `An error occurred while ${isEditing ? 'updating' : 'submitting'} the form. Please try again.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle generate report directly without confirmation
  const handleGenerateReport = async () => {
    // Only allow report generation for existing assessments
    if (!submissionId) {
      toast.error("Report generation is only available for existing assessments.");
      return;
    }
    
    // Parse formData into question-response pairs, excluding signature and reportText
    const questionResponsePairs = Object.entries(formData)
      .filter(([fieldId]) => fieldId !== 'signature' && fieldId !== 'reportText') // Exclude signature and reportText
      .map(([fieldId, fieldData]) => {
        const question = fieldData.meta?.label || fieldId;
        let response = '';
        
        // Handle different response value types
        if (Array.isArray(fieldData.value)) {
          // For arrays (checkboxes, multi-select), join with commas
          response = fieldData.value.join(', ');
        } else if (typeof fieldData.value === 'object' && fieldData.value !== null) {
          // For objects, stringify or extract meaningful data
          response = JSON.stringify(fieldData.value);
        } else {
          // For strings, numbers, booleans
          response = String(fieldData.value || '');
        }
        
        return {
          question,
          response
        };
      }).filter(pair => pair.response.trim() !== ''); // Filter out empty responses
  
    // Parsed question-response pairs ready
    
    setIsGeneratingReport(true);
    
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      
      // Call the API to generate assessment report
      const response = await fetch(`${baseUrl}/report/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          formData: questionResponsePairs
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to generate report: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Update the report text with the generated report from API
        setReportText(result.data.report);
        
        // Show success toast
        toast.success("Assessment report generated successfully!", {
          description: "The AI has analyzed the assessment data and generated a comprehensive report.",
        });
      } else {
        throw new Error(result.message || 'Failed to generate report');
      }
      
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error("Failed to generate report", {
        description: "An error occurred while generating the assessment report. Please try again.",
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Cleanup function to reset form state
  const handleClose = () => {
    // Close the modal - state cleanup is handled by useEffect
    onOpenChange(false);
  };

  // Confirmation dialog for signing assessment
  const { confirm, ConfirmationDialog } = useConfirmation({
    title: "Sign Assessment?",
    description: "Once signed, assessments will not be editable.",
    confirmButtonText: "Sign & Save",
    cancelButtonText: "Cancel",
    onConfirm: (close) => {
      // Ensure signature is marked as signed before submitting
      setIsSigned(true);
      handleSubmit();
      close();
    }
  });

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="w-[95vw] max-w-[1000px] max-h-[85vh] sm:max-h-[90vh] flex flex-col">
          {/* Fixed Header */}
          <DialogHeader className="flex-shrink-0 px-3 sm:px-4 lg:px-6">
            <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
              {loading ? 'Loading Form...' : 'Assessment'}
            </DialogTitle>
            {form?.description && (
              <div className="text-sm text-muted-foreground mt-1">{form.description}</div>
            )}
          </DialogHeader>
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
            <div className="px-3 sm:px-4 lg:px-6 space-y-4 sm:space-y-6 [&>*]:min-w-0 [&>*]:overflow-wrap-break-word">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center space-y-4">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                    <p className="text-muted-foreground">Loading form...</p>
                  </div>
                </div>
              ) : form ? (
                <>
                  {/* Assessment report section using RichTextEditorCard - only for existing assessments */}
                  {submissionId && (
                    <>
                      <RichTextEditorCard
                        title={t("assessments.report_title")}
                        value={reportText}
                        onChange={setReportText}
                        placeholder={t("assessments.report_notes_placeholder")}
                        aiButtonLabel={t("assessments.generate_report")}
                        onAiClick={handleGenerateReport}
                        aiButtonDisabled={wasSignedPreviously}
                        aiButtonLoading={isGeneratingReport}
                        disabled={wasSignedPreviously}
                      />
                      
                      {/* Signature section - only show when report exists */}
                      {reportText.trim() && (
                        <SignatureCard
                          userName={currentUser?.name || 'User'}
                          isSigned={isSigned}
                          onSignedChange={setIsSigned}
                          className="mt-3"
                          readOnly={wasSignedPreviously}
                        />
                      )}
                    </>
                  )}
                  
                  {/* Assessment form area */}
                  <div className="space-y-6">
                    {submissionId && (
                      <div className="w-full h-px bg-border"></div>
                    )}
                    <h1 className="text-2xl font-bold text-foreground">
                      {form.name}
                    </h1>
                    <FormRenderer
                      formDefinition={form.formDefinition}
                      formData={formData}
                      errors={errors}
                      onChange={handleFieldChange}
                      readOnly={wasSignedPreviously}
                    />
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No form content available</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Fixed Footer */}
          <DialogFooter className="flex-shrink-0 px-3 sm:px-4 lg:px-6">
            <div className="flex items-center gap-3 w-full justify-end">
              <Button
                variant="ghost"
                onClick={handleClose}
                disabled={submitting}
              >
                Close
              </Button>
              {form && !wasSignedPreviously && (
                <Button
                  onClick={() => {
                    if (isSigned) {
                      confirm();
                    } else {
                      handleSubmit();
                    }
                  }}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>Save</>
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmationDialog />
    </>
  );
}