import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from 'date-fns';
import type { Locale } from 'date-fns';
import i18n from '@/i18n';
import userPrefs from '@/app/users/user-preferences.json';
import { enUS } from "date-fns/locale/en-US";
import { ar } from "date-fns/locale/ar";
import { de } from "date-fns/locale/de";
import { es } from "date-fns/locale/es";
import { fr } from "date-fns/locale/fr";

// Standard format constants for consistent usage across the app
export const DATE_FORMATS = {
  DATE_ONLY: 'MMM dd, yyyy',        // Aug 20, 2025
  TIME_ONLY: 'h:mm a',             // 2:30 PM
  DATE_TIME: 'MMM dd, yyyy h:mm a' // Aug 20, 2025 2:30 PM
} as const;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Standardized date/time formatting functions for consistent usage across the app
export function formatDateOnly(date: string | Date): string {
  if (!date) return '';
  return format(new Date(date), DATE_FORMATS.DATE_ONLY);
}

export function formatTimeOnly(date: string | Date): string {
  if (!date) return '';
  return format(new Date(date), DATE_FORMATS.TIME_ONLY);
}

export function formatDateTime(date: string | Date): string {
  if (!date) return '';
  return format(new Date(date), DATE_FORMATS.DATE_TIME);
}

/**
 * Smart date formatting function that detects whether the input contains time information
 * and formats accordingly. Uses date-only format for date-only inputs, date-time format for datetime inputs.
 * @param date - The date to format (string or Date object)
 * @returns Formatted date string
 */
export function formatDateSmart(date: string | Date): string {
  if (!date) return '';

  const dateStr = typeof date === 'string' ? date : date.toISOString();

  // Check if the date string contains time information (not just date)
  // This checks for patterns like T00:00:00 or actual time values
  const hasTimeInfo = /T\d{2}:\d{2}:\d{2}/.test(dateStr) &&
                     !/T00:00:00(\.000)?Z?$/.test(dateStr); // Exclude midnight times

  const dateObj = new Date(date);

  // If it's a date-only value (no time info or midnight), use date-only format
  if (!hasTimeInfo) {
    return formatDateOnly(dateObj);
  }

  // Otherwise use datetime format
  return formatDateTime(dateObj);
}

/**
 * Formats review dates to always show date and time, even if the backend sends date-only values.
 * For date-only values, it sets the time to 12:00 PM (noon) to avoid timezone-related display issues.
 * @param date - The date to format (string or Date object)
 * @returns Formatted date string with time
 */
export function formatReviewDate(date: string | Date): string {
  if (!date) return '';

  let dateObj = new Date(date);

  // Check if this is a date-only value (no time information)
  const dateStr = typeof date === 'string' ? date : date.toISOString();
  const isDateOnly = !/T\d{2}:\d{2}:\d{2}/.test(dateStr) ||
                     /T00:00:00(\.000)?Z?$/.test(dateStr);

  // If it's a date-only value, set it to 12:00 PM (noon) to avoid midnight timezone issues
  if (isDateOnly) {
    dateObj = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 12, 0, 0);
  }

  // Always use datetime format for review history
  return formatDateTime(dateObj);
}

/**
 * Formats a date using the user's preferred date format from user preferences.
 * Falls back to locale format, then default format if user preferences are not available.
 * @param date - The date to format (string or Date object)
 * @param options - Optional formatting options to override user preferences
 * @returns Formatted date string
 */
export function formatDate(date: string | Date, options: { formatStr?: string, localeCode?: string } = {}) {
  if (!date) return '';
  const userFormat = userPrefs.dateFormat;
  const localeFormat = i18n.t('dateFormats.long');
  const formatStr = options.formatStr || userFormat || localeFormat || 'MMMM do, yyyy';
  // Locale resolution: prefer explicit override, then i18n language, fallback to enUS
  const lang = (options.localeCode || i18n.language || 'en').split('-')[0];
  const localeMap: Record<string, Locale> = {
    en: enUS as unknown as Locale,
    ar: ar as unknown as Locale,
    de: de as unknown as Locale,
    es: es as unknown as Locale,
    fr: fr as unknown as Locale,
  };
  const locale = localeMap[lang] || enUS;
  return format(new Date(date), formatStr, { locale: locale as unknown as Locale });
}
