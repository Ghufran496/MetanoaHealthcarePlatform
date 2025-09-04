import React from 'react';

export interface DatePickerMenuProps {
  node: any;
  updateAttributes: (attrs: any) => void;
}

export const DatePickerMenu: React.FC<DatePickerMenuProps> = ({
  node,
  updateAttributes
}) => {
  const toggleRequired = () => {
    updateAttributes({ required: !node.attrs.required });
  };

  const handlePlaceholderChange = (value: string) => {
    updateAttributes({ placeholder: value });
  };

  const handleDateFormatChange = (value: string) => {
    updateAttributes({ dateFormat: value });
  };

  const handleMinDateChange = (value: string) => {
    updateAttributes({ minDate: value || null });
  };

  const handleMaxDateChange = (value: string) => {
    updateAttributes({ maxDate: value || null });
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

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  return (
    <div className="px-3 py-2 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
            <span className="text-xs">📅</span>
          </div>
          <input
            type="text"
            value={node.attrs.label || "Untitled Date Picker"}
            onChange={(e) => updateAttributes({ label: e.target.value })}
            className="text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-0 text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700 dark:text-gray-300">Required</span>
        <Switch checked={node.attrs.required || false} onChange={toggleRequired} />
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Placeholder</span>
        <input
          type="text"
          value={node.attrs.placeholder || ''}
          onChange={(e) => handlePlaceholderChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
          placeholder="Select a date"
        />
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Date Format</span>
        <select
          value={node.attrs.dateFormat || 'MMM d, yyyy'}
          onChange={(e) => handleDateFormatChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        >
          <option value="MMM d, yyyy">Jan 15, 2024</option>
          <option value="MM/dd/yyyy">01/15/2024</option>
          <option value="dd/MM/yyyy">15/01/2024</option>
          <option value="yyyy-MM-dd">2024-01-15</option>
          <option value="MMMM d, yyyy">January 15, 2024</option>
          <option value="d MMM yyyy">15 Jan 2024</option>
        </select>
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Minimum Date</span>
        <input
          type="date"
          value={node.attrs.minDate || ''}
          onChange={(e) => handleMinDateChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        />
      </div>

      <div className="space-y-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">Maximum Date</span>
        <input
          type="date"
          value={node.attrs.maxDate || ''}
          onChange={(e) => handleMaxDateChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800"
        />
      </div>

      {node.attrs.value && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Selected Date</span>
          <div className="text-xs text-blue-600 dark:text-blue-400 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 rounded">
            {formatDate(node.attrs.value)}
          </div>
        </div>
      )}

      {(node.attrs.minDate || node.attrs.maxDate) && (
        <div className="space-y-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Date Constraints</span>
          <div className="space-y-1">
            {node.attrs.minDate && (
              <div className="text-xs text-green-600 dark:text-green-400 px-2 py-1 bg-green-50 dark:bg-green-900/20 rounded">
                Min: {formatDate(node.attrs.minDate)}
              </div>
            )}
            {node.attrs.maxDate && (
              <div className="text-xs text-red-600 dark:text-red-400 px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded">
                Max: {formatDate(node.attrs.maxDate)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
