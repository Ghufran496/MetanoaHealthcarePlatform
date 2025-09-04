import React from 'react';
import type { FormFieldType } from './unified-form-field';

export interface UnifiedFormFieldMenuProps {
  node: any;
  updateAttributes: (attrs: any) => void;
}

export const UnifiedFormFieldMenu: React.FC<UnifiedFormFieldMenuProps> = ({
  node,
  updateAttributes
}) => {
  const fieldType = node.attrs.type as FormFieldType;

  const toggleRequired = () => {
    updateAttributes({ required: !node.attrs.required });
  };

  const toggleAllowOther = () => {
    const newValue = !node.attrs.allowOther;
    updateAttributes({ allowOther: newValue });
    if (!newValue) {
      updateAttributes({ otherValue: '' });
    }
  };

  const Switch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  );

  const getFieldIcon = () => {
    switch (fieldType) {
      case "checkboxes":
        return "☑";
      case "dropdown":
        return "▼";
      case "multi-select":
        return "⚏";
      case "multiple-choice":
        return "○";
      default:
        return "?";
    }
  };

  const getFieldTitle = () => {
    switch (fieldType) {
      case "checkboxes":
        return "Untitled checkboxes field";
      case "dropdown":
        return "Untitled dropdown field";
      case "multi-select":
        return "Untitled multi-select field";
      case "multiple-choice":
        return "Untitled multiple choice field";
      default:
        return "Untitled form field";
    }
  };

  const getPlaceholderText = () => {
    switch (fieldType) {
      case "dropdown":
        return "Select an option";
      case "multi-select":
        return "Select options";
      default:
        return "";
    }
  };

  return (
    <div className="px-3 py-2 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
            <span className="text-xs">{getFieldIcon()}</span>
          </div>
          <input
            type="text"
            value={node.attrs.label || getFieldTitle()}
            onChange={(e) => updateAttributes({ label: e.target.value })}
            className="text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-0 text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700 dark:text-gray-300">Required</span>
        <Switch checked={node.attrs.required || false} onChange={toggleRequired} />
      </div>

      {(fieldType === "checkboxes" || fieldType === "multiple-choice") && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700 dark:text-gray-300">Allow "Other" option</span>
          <Switch checked={node.attrs.allowOther || false} onChange={toggleAllowOther} />
        </div>
      )}

      {(fieldType === "dropdown" || fieldType === "multi-select") && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Placeholder</span>
          <input
            type="text"
            value={node.attrs.placeholder || ''}
            onChange={(e) => updateAttributes({ placeholder: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
            placeholder={getPlaceholderText()}
          />
        </div>
      )}

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Options ({(node.attrs.options || []).length})</span>
        <div className="max-h-32 overflow-y-auto space-y-1">
          {(node.attrs.options || []).map((option: string, index: number) => (
            <div key={index} className="text-xs text-gray-600 dark:text-gray-400 px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded">
              {option || `Option ${index + 1}`}
            </div>
          ))}
        </div>
      </div>

      {(fieldType === "multi-select" || fieldType === "checkboxes") && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Selected ({(node.attrs.selectedValues || []).length})</span>
          {(node.attrs.selectedValues || []).length > 0 && (
            <div className="max-h-20 overflow-y-auto space-y-1">
              {(node.attrs.selectedValues || []).map((value: string, index: number) => (
                <div key={index} className="text-xs text-blue-600 dark:text-blue-400 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 rounded">
                  {value}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(fieldType === "dropdown" || fieldType === "multiple-choice") && node.attrs.selectedValue && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Selected</span>
          <div className="text-xs text-blue-600 dark:text-blue-400 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 rounded">
            {node.attrs.selectedValue}
          </div>
        </div>
      )}

      {(fieldType === "checkboxes" || fieldType === "multiple-choice") && node.attrs.allowOther && node.attrs.otherValue && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Other Value</span>
          <div className="text-xs text-green-600 dark:text-green-400 px-2 py-1 bg-green-50 dark:bg-green-900/20 rounded">
            {node.attrs.otherValue}
          </div>
        </div>
      )}
    </div>
  );
}; 