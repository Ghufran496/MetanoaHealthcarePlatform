import { toast } from "sonner"

export const showToast = {
  success: (message: string, description?: string) => {
    toast.success(message, {
      description,
    })
  },

  error: (message: string, description?: string) => {
    toast.error(message, {
      description,
    })
  },

  warning: (message: string, description?: string) => {
    toast.warning(message, {
      description,
    })
  },

  info: (message: string, description?: string) => {
    toast.info(message, {
      description,
    })
  },

  loading: (message: string) => {
    return toast.loading(message)
  },

  promise: <T,>(
    promise: Promise<T>,
    {
      loading,
      success,
      error,
    }: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((error: any) => string)
    }
  ) => {
    return toast.promise(promise, {
      loading,
      success,
      error,
    })
  },

  // Common workspace-related toasts
  workspace: {
    created: (name: string) => showToast.success("Workspace created", `"${name}" has been created successfully`),
    updated: (name: string) => showToast.success("Workspace updated", `"${name}" has been updated successfully`),
    deleted: (name: string) => showToast.success("Workspace deleted", `"${name}" has been deleted successfully`),
    createError: (error: string) => showToast.error("Failed to create workspace", error),
    updateError: (error: string) => showToast.error("Failed to update workspace", error),
    deleteError: (error: string) => showToast.error("Failed to delete workspace", error),
    loadError: (error: string) => showToast.error("Failed to load workspaces", error),
  },

  // Common form-related toasts
  form: {
    created: (name: string) => showToast.success("Form created", `"${name}" has been created successfully`),
    updated: (name: string) => showToast.success("Form updated", `"${name}" has been updated successfully`),
    deleted: (name: string) => showToast.success("Form deleted", `"${name}" has been deleted successfully`),
    duplicated: (name: string) => showToast.success("Form duplicated", `"${name}" has been duplicated successfully`),
    createError: (error: string) => showToast.error("Failed to create form", error),
    updateError: (error: string) => showToast.error("Failed to update form", error),
    deleteError: (error: string) => showToast.error("Failed to delete form", error),
    duplicateError: (error: string) => showToast.error("Failed to duplicate form", error),
  },

  // Common API-related toasts
  api: {
    connectionError: () => showToast.error("Connection failed", "Unable to connect to the server. Please check your connection."),
    serverError: () => showToast.error("Server error", "Something went wrong on our end. Please try again later."),
    unauthorized: () => showToast.error("Unauthorized", "You don't have permission to perform this action."),
    notFound: () => showToast.error("Not found", "The requested resource could not be found."),
  }
}
