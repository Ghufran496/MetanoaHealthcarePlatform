// Validation utilities

class Validator {
  // Email validation
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Phone validation (basic)
  static isValidPhone(phone) {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }

  // Password strength validation
  static isStrongPassword(password) {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  }

  // Required field validation
  static isRequired(value) {
    return value !== null && value !== undefined && value !== '';
  }

  // String length validation
  static isValidLength(str, min = 0, max = Infinity) {
    if (typeof str !== 'string') return false;
    return str.length >= min && str.length <= max;
  }

  // Number range validation
  static isInRange(num, min = -Infinity, max = Infinity) {
    return typeof num === 'number' && num >= min && num <= max;
  }

  // Date validation
  static isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  // URL validation
  static isValidURL(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Sanitize string (remove HTML tags)
  static sanitizeString(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/<[^>]*>/g, '').trim();
  }

  // Validate object against schema
  static validateSchema(data, schema) {
    const errors = {};

    for (const field in schema) {
      const rules = schema[field];
      const value = data[field];

      // Required validation
      if (rules.required && !this.isRequired(value)) {
        errors[field] = `${field} is required`;
        continue;
      }

      // Skip other validations if field is not required and empty
      if (!rules.required && !this.isRequired(value)) {
        continue;
      }

      // Type validation
      if (rules.type && typeof value !== rules.type) {
        errors[field] = `${field} must be of type ${rules.type}`;
        continue;
      }

      // String length validation
      if (rules.minLength && !this.isValidLength(value, rules.minLength)) {
        errors[field] = `${field} must be at least ${rules.minLength} characters`;
        continue;
      }

      if (rules.maxLength && !this.isValidLength(value, 0, rules.maxLength)) {
        errors[field] = `${field} must not exceed ${rules.maxLength} characters`;
        continue;
      }

      // Email validation
      if (rules.email && !this.isValidEmail(value)) {
        errors[field] = `${field} must be a valid email address`;
        continue;
      }

      // Custom validation function
      if (rules.custom && typeof rules.custom === 'function') {
        const customResult = rules.custom(value);
        if (customResult !== true) {
          errors[field] = customResult || `${field} is invalid`;
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

module.exports = Validator;