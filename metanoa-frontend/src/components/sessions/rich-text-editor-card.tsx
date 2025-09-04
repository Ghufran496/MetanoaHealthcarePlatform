import React from "react";
import { AIButton } from "@/components/ui/ai-button";
import { TipTapEditor } from "@/components/tip-tap/tiptap-editor";
import { loadTemplate, TemplateType } from "@/components/tip-tap/tiptap-templates/template-loader";

interface RichTextEditorCardProps {
  title: string;
  subtitle?: string; // New optional prop for subtitle
  value: string; // HTML content from TipTap editor
  onChange: (value: string) => void; // Receives HTML content
  placeholder: string;
  aiButtonLabel: string;
  onAiClick: () => void;
  aiButtonDisabled?: boolean;
  aiButtonLoading?: boolean; // New prop for loading state
  disabled?: boolean;
  templateType?: TemplateType; // Optional template to load
}

export function RichTextEditorCard({ 
  title,
  subtitle, // Add subtitle to destructuring
  value, 
  onChange, 
  placeholder,
  aiButtonLabel,
  onAiClick,
  aiButtonDisabled = false,
  aiButtonLoading = false, // Add loading prop to destructuring
  disabled = false,
  templateType
}: RichTextEditorCardProps) {
  
  const templateValue = React.useMemo(() => {
    if (templateType && !value) {
      return loadTemplate(templateType)
    }
    return value
  }, [templateType, value])

  return (
    <div className="bg-muted p-4 rounded-lg min-w-0">
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
          <AIButton 
            onClick={onAiClick}
            disabled={aiButtonDisabled || disabled}
            loading={aiButtonLoading}
            fallbackStyle="normal"
          >
            {aiButtonLabel}
          </AIButton>
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <TipTapEditor
        value={templateValue}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full"
        readOnly={disabled}
      />
    </div>
  );
} 