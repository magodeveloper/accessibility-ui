// Test IDs constants for consistent element selection
export const TEST_IDS = {
  // Authentication
  EMAIL_INPUT: 'email-input',
  PASSWORD_INPUT: 'password-input',
  LOGIN_BUTTON: 'login-button',
  LOGOUT_BUTTON: 'logout-button',
  REGISTER_BUTTON: 'register-button',

  // Navigation
  NAV_HOME: 'nav-home',
  NAV_ANALYSIS: 'nav-analysis',
  NAV_REPORTS: 'nav-reports',
  NAV_DASHBOARD: 'nav-dashboard',
  NAV_PROFILE: 'nav-profile',

  // Analysis
  URL_INPUT: 'url-input',
  ANALYZE_BUTTON: 'analyze-button',
  ANALYSIS_RESULTS: 'analysis-results',
  WCAG_SCORE: 'wcag-score',
  ISSUES_LIST: 'issues-list',
  RECOMMENDATIONS_LIST: 'recommendations-list',

  // Reports
  EXPORT_PDF: 'export-pdf',
  EXPORT_HTML: 'export-html',
  EXPORT_JSON: 'export-json',
  EXPORT_EXCEL: 'export-excel',
  REPORT_TITLE: 'report-title',
  REPORT_STATUS: 'report-status',

  // UI Components
  LOADING_SPINNER: 'loading-spinner',
  ERROR_MESSAGE: 'error-message',
  SUCCESS_MESSAGE: 'success-message',
  MODAL_DIALOG: 'modal-dialog',
  CONFIRM_BUTTON: 'confirm-button',
  CANCEL_BUTTON: 'cancel-button',

  // Theme and Preferences
  THEME_TOGGLE: 'theme-toggle',
  LANGUAGE_SELECTOR: 'language-selector',
  FONT_SIZE_SELECTOR: 'font-size-selector',

  // Search and Filters
  SEARCH_INPUT: 'search-input',
  FILTER_BUTTON: 'filter-button',
  SORT_BUTTON: 'sort-button',
  CLEAR_FILTERS: 'clear-filters',

  // Pagination
  PAGINATION_PREV: 'pagination-prev',
  PAGINATION_NEXT: 'pagination-next',
  PAGINATION_PAGE: 'pagination-page',

  // Tables
  TABLE_ROW: 'table-row',
  TABLE_HEADER: 'table-header',
  TABLE_CELL: 'table-cell',

  // Forms
  FORM_FIELD: 'form-field',
  FORM_ERROR: 'form-error',
  FORM_SUBMIT: 'form-submit',
  FORM_RESET: 'form-reset',
} as const;

// Type for test IDs
export type TestId = (typeof TEST_IDS)[keyof typeof TEST_IDS];

// Helper function to get test ID selector
export const getTestId = (testId: TestId): string => `[data-testid="${testId}"]`;

// Helper function to get element by test ID
export const getByTestId = (testId: TestId) => {
  return document.querySelector(getTestId(testId));
};

// ARIA labels constants
export const ARIA_LABELS = {
  // Navigation
  MAIN_NAVIGATION: 'Main navigation',
  USER_MENU: 'User menu',
  BREADCRUMB: 'Breadcrumb navigation',

  // Content areas
  MAIN_CONTENT: 'Main content',
  SIDEBAR: 'Sidebar',
  FOOTER: 'Footer',

  // Interactive elements
  CLOSE_DIALOG: 'Close dialog',
  OPEN_MENU: 'Open menu',
  TOGGLE_THEME: 'Toggle theme',

  // Status messages
  LOADING: 'Loading content',
  ERROR: 'Error message',
  SUCCESS: 'Success message',
  WARNING: 'Warning message',

  // Analysis specific
  ANALYSIS_PROGRESS: 'Analysis progress',
  ANALYSIS_RESULTS: 'Analysis results',
  WCAG_CRITERIA: 'WCAG criteria',

  // Forms
  REQUIRED_FIELD: 'Required field',
  OPTIONAL_FIELD: 'Optional field',
  FIELD_ERROR: 'Field error',
} as const;

// Screen reader text constants
export const SR_TEXT = {
  SKIP_TO_CONTENT: 'Skip to main content',
  CURRENT_PAGE: 'Current page',
  EXTERNAL_LINK: 'Opens in new window',
  REQUIRED: 'Required',
  OPTIONAL: 'Optional',
  LOADING: 'Loading',
  ERROR: 'Error',
  SUCCESS: 'Success',
  WARNING: 'Warning',
} as const;
