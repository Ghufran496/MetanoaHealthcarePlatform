/**
 * Supported languages configuration
 * This matches the available locale files in src/locales/
 */
export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
] as const

/**
 * Common timezone options
 */
export const SUPPORTED_TIMEZONES = [
  { value: "UTC-12:00", label: "(UTC-12:00) Baker Island" },
  { value: "UTC-11:00", label: "(UTC-11:00) Honolulu" },
  { value: "UTC-10:00", label: "(UTC-10:00) Adak" },
  { value: "UTC-09:00", label: "(UTC-09:00) Anchorage" },
  { value: "UTC-08:00", label: "(UTC-08:00) Los Angeles" },
  { value: "UTC-07:00", label: "(UTC-07:00) Denver" },
  { value: "UTC-06:00", label: "(UTC-06:00) Chicago" },
  { value: "UTC-05:00", label: "(UTC-05:00) New York" },
  { value: "UTC-04:00", label: "(UTC-04:00) Halifax" },
  { value: "UTC-03:30", label: "(UTC-03:30) St. Johns" },
  { value: "UTC-03:00", label: "(UTC-03:00) Buenos Aires" },
  { value: "UTC-02:00", label: "(UTC-02:00) South Georgia" },
  { value: "UTC-01:00", label: "(UTC-01:00) Azores" },
  { value: "UTC+00:00", label: "(UTC+00:00) London" },
  { value: "UTC+01:00", label: "(UTC+01:00) Paris" },
  { value: "UTC+02:00", label: "(UTC+02:00) Cairo" },
  { value: "UTC+03:00", label: "(UTC+03:00) Moscow" },
  { value: "UTC+03:30", label: "(UTC+03:30) Tehran" },
  { value: "UTC+04:00", label: "(UTC+04:00) Dubai" },
  { value: "UTC+04:30", label: "(UTC+04:30) Kabul" },
  { value: "UTC+05:00", label: "(UTC+05:00) Karachi" },
  { value: "UTC+05:30", label: "(UTC+05:30) Mumbai" },
  { value: "UTC+05:45", label: "(UTC+05:45) Kathmandu" },
  { value: "UTC+06:00", label: "(UTC+06:00) Dhaka" },
  { value: "UTC+06:30", label: "(UTC+06:30) Yangon" },
  { value: "UTC+07:00", label: "(UTC+07:00) Bangkok" },
  { value: "UTC+08:00", label: "(UTC+08:00) Singapore" },
  { value: "UTC+09:00", label: "(UTC+09:00) Tokyo" },
  { value: "UTC+09:30", label: "(UTC+09:30) Adelaide" },
  { value: "UTC+10:00", label: "(UTC+10:00) Sydney" },
  { value: "UTC+10:30", label: "(UTC+10:30) Lord Howe Island" },
  { value: "UTC+11:00", label: "(UTC+11:00) Honiara" },
  { value: "UTC+12:00", label: "(UTC+12:00) Auckland" },
  { value: "UTC+12:45", label: "(UTC+12:45) Chatham Islands" },
  { value: "UTC+13:00", label: "(UTC+13:00) Nuku'alofa" },
  { value: "UTC+14:00", label: "(UTC+14:00) Kiritimati" },
] as const

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code']
export type TimezoneValue = typeof SUPPORTED_TIMEZONES[number]['value']
