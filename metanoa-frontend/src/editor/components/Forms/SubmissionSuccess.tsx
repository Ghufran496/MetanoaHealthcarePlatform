import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface SubmissionSuccessProps {
  formName: string
  isUpdate?: boolean
}

export function SubmissionSuccess({ formName, isUpdate = false }: SubmissionSuccessProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-green-600">
            {isUpdate ? 'Submission Updated!' : 'Form Submitted!'}
          </CardTitle>
          <CardDescription>
            {isUpdate
              ? `Your submission for "${formName}" has been updated successfully.`
              : `Thank you for submitting "${formName}". Your response has been recorded.`
            }
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
