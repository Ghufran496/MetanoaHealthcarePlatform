# Unified Form Field Extension

This extension combines the functionality of four separate form field extensions into a single, unified extension:

- **Checkboxes** - Multiple selection with checkboxes
- **Dropdown** - Single selection dropdown
- **Multi-select** - Multiple selection dropdown
- **Multiple Choice** - Single selection with radio buttons

## Features

### Unified Architecture
- Single extension that handles all four form field types
- Type-specific behavior controlled by the `type` attribute
- Maintains backward compatibility with existing commands

### Supported Field Types

1. **checkboxes**
   - Multiple selection with checkboxes
   - Supports "Other" option with text input
   - Uses `selectedValues` array for multiple selections

2. **dropdown**
   - Single selection dropdown
   - Customizable placeholder text
   - Uses `selectedValue` string for single selection

3. **multi-select**
   - Multiple selection dropdown
   - Customizable placeholder text
   - Uses `selectedValues` array for multiple selections

4. **multiple-choice**
   - Single selection with radio buttons
   - Supports "Other" option with text input
   - Uses `selectedValue` string for single selection

## Usage

### Commands
The extension provides the same commands as the individual extensions:

```typescript
// Unified approach
editor.chain().focus().insertUnifiedFormField('checkboxes').run()
editor.chain().focus().insertUnifiedFormField('dropdown').run()
editor.chain().focus().insertUnifiedFormField('multi-select').run()
editor.chain().focus().insertUnifiedFormField('multiple-choice').run()

// Backward compatible commands
editor.chain().focus().insertCheckboxes().run()
editor.chain().focus().insertDropdown().run()
editor.chain().focus().insertMultiSelect().run()
editor.chain().focus().insertMultipleChoice().run()
```

### Attributes
All form field types share common attributes:

- `id` - Unique identifier
- `type` - Field type ('checkboxes', 'dropdown', 'multi-select', 'multiple-choice')
- `label` - Field label/question
- `options` - Array of option strings
- `required` - Boolean for required field
- `hidden` - Boolean for hidden field

Type-specific attributes:

- `selectedValue` - Single selection value (dropdown, multiple-choice)
- `selectedValues` - Multiple selection values (checkboxes, multi-select)
- `placeholder` - Placeholder text (dropdown, multi-select)
- `allowOther` - Boolean for "Other" option (checkboxes, multiple-choice)
- `otherValue` - Text value for "Other" option

## Benefits

1. **Reduced Code Duplication** - Single extension instead of four separate ones
2. **Consistent API** - Unified interface for all form field types
3. **Easier Maintenance** - Changes only need to be made in one place
4. **Backward Compatibility** - Existing commands still work
5. **Type Safety** - TypeScript support with proper type definitions

## Migration

The unified extension is designed to work alongside the existing individual extensions. You can:

1. Use the unified extension for new forms
2. Gradually migrate existing forms
3. Keep both extensions active during transition
4. Remove individual extensions once migration is complete

## Form Rendering

The `FormRenderer` component has been updated to handle the unified form field type. It automatically renders the appropriate UI based on the `type` attribute.

## Future Enhancements

- Add more form field types to the unified extension
- Implement field validation rules
- Add conditional logic between fields
- Support for field dependencies 