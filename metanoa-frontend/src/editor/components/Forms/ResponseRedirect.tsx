import { Navigate, useParams } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'

/**
 * Redirects legacy/public form response URLs ("/forms/:formId/response")
 * into the dashboard shell route ("/dashboard/forms/:formId/response").
 * This keeps the header/sidebar visible in all cases without breaking
 * existing shared links.
 */
export function ResponseRedirect() {
  const { formId, submissionId } = useParams<{ formId: string; submissionId?: string }>()
  const [searchParams] = useSearchParams()

  // Support two patterns:
  // 1) /forms/:formId/response?edit=123   (query param style)
  // 2) /forms/:formId/response/edit/:submissionId  (path param style)
  const editIdFromQuery = searchParams.get('edit')
  const editId = submissionId ?? editIdFromQuery ?? undefined

  const target = editId
    ? `/dashboard/forms/${formId}/response?edit=${editId}`
    : `/dashboard/forms/${formId}/response`

  return <Navigate to={target} replace />
} 
