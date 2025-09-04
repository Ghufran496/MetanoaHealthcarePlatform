/**
 * Generate a UUID v4
 * @returns {string} A UUID v4 string
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Generate a short UUID (8 characters) for simpler use cases
 * @returns {string} A short UUID string
 */
export function generateShortUUID(): string {
  return Math.random().toString(36).substring(2, 10);
}

/**
 * Generate multiple UUIDs at once - useful for AI-generated forms
 * @param count - Number of UUIDs to generate
 * @returns {string[]} Array of UUID strings
 */
export function generateMultipleUUIDs(count: number): string[] {
  return Array.from({ length: count }, () => generateUUID());
}

/**
 * Create a UUID mapping for form elements - useful for AI that needs to reference elements
 * @param elementTypes - Array of element type names
 * @returns {Record<string, string>} Object mapping element types to UUIDs
 */
export function createUUIDMapping(elementTypes: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  elementTypes.forEach(type => {
    mapping[type] = generateUUID();
  });
  return mapping;
}
