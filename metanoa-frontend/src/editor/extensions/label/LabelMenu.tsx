import React from 'react';

export interface LabelMenuProps {
  node: any;
  updateAttributes: (attrs: any) => void;
}

export const LabelMenu: React.FC<LabelMenuProps> = ({
  node,
  updateAttributes
}) => {

  const sizeOptions = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
    { value: 'xlarge', label: 'Extra Large' }
  ];

  const colorOptions = [
    { value: 'default', label: 'Default' },
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
    { value: 'success', label: 'Success' },
    { value: 'warning', label: 'Warning' },
    { value: 'danger', label: 'Danger' }
  ];

  const alignmentOptions = [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' }
  ];

  return (
    <div className="px-3 py-2 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
            <span className="text-xs">T</span>
          </div>
          <input
            type="text"
            value={node.attrs.text}
            onChange={(e) => updateAttributes({ text: e.target.value })}
            className="text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-0 text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Size</span>
        <select
          value={node.attrs.size || 'medium'}
          onChange={(e) => updateAttributes({ size: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        >
          {sizeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Color</span>
        <select
          value={node.attrs.color || 'default'}
          onChange={(e) => updateAttributes({ color: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        >
          {colorOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Alignment</span>
        <select
          value={node.attrs.alignment || 'left'}
          onChange={(e) => updateAttributes({ alignment: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        >
          {alignmentOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}; 
