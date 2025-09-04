# Unified Answer Field Extension

A unified Tiptap extension that combines the functionality of both Short Answer and Long Answer field types into a single, flexible component.

## Features

- **Unified Interface**: Single extension for both short and long answer fields
- **Type Switching**: Dynamic switching between short answer (input) and long answer (textarea)
- **Backward Compatibility**: Maintains compatibility with existing short-answer and long-answer extensions
- **Same Behavior**: Identical keyboard interactions, focus management, and user experience as original extensions

## Usage

### Basic Usage

```typescript
import { UnifiedAnswerField } from '@/extensions/unified-answer-field';

// Insert a short answer field
editor.commands.insertUnifiedAnswerField('shortAnswer');

// Insert a long answer field
editor.commands.insertUnifiedAnswerField('longAnswer');
```

### Attributes

The unified answer field supports all attributes from both original extensions:

- `id`: Unique identifier for the field
- `type`: Field type ('shortAnswer' or 'longAnswer')
- `label`: Question label text
- `placeholder`: Placeholder text for the answer input
- `value`: Current value of the answer
- `required`: Whether the field is required
- `hasDefaultAnswer`: Whether the field has a default answer
- `defaultAnswer`: Default answer text
- `hasMinCharacters`: Whether minimum character limit is enabled
- `minCharacters`: Minimum character limit
- `hasMaxCharacters`: Whether maximum character limit is enabled
- `maxCharacters`: Maximum character limit
- `hidden`: Whether the field is hidden

## Commands

### `insertUnifiedAnswerField(type)`

Inserts a new unified answer field with the specified type.

**Parameters:**
- `type` (string): Either 'shortAnswer' or 'longAnswer'

**Returns:** Command result

## Components

### UnifiedAnswerFieldComponent

The main React component that renders the unified answer field. It automatically switches between input (short answer) and textarea (long answer) based on the `type` attribute.

### UnifiedAnswerFieldMenu

The menu component for configuring the unified answer field properties.

## Migration from Original Extensions

The unified extension maintains full backward compatibility. Existing forms created with the original `shortAnswer` and `longAnswer` extensions will continue to work without any changes.

### For New Forms

Use the unified extension commands instead of the individual ones:

```typescript
// Instead of:
// editor.commands.insertShortAnswer();
// editor.commands.insertLongAnswer();

// Use:
editor.commands.insertUnifiedAnswerField('shortAnswer');
editor.commands.insertUnifiedAnswerField('longAnswer');
```

## Integration

The unified answer field extension is automatically included in the default extensions and works with:

- Form Builder
- Form Renderer
- Public Form Fill
- Slash Commands

## Behavior

The unified extension follows the exact same behavior patterns as the original extensions:

- **Keyboard Navigation**: Enter/Tab to move between fields
- **Focus Management**: Automatic focus on label input when inserted
- **Value Persistence**: Values are persisted on blur and keyboard events
- **Drag Handle**: Full drag handle menu support
- **Validation**: Character limits and required field validation

## Type Safety

The extension includes full TypeScript support with proper type definitions for all attributes and commands. 