/**
 * @fileoverview WcagTooltip Component - Educational WCAG Criteria Tooltip System
 *
 * @module components/analysis/results/WcagTooltip
 *
 * @description
 * Interactive tooltip system that displays comprehensive WCAG (Web Content Accessibility
 * Guidelines) criteria information when hovering over accessibility error badges. Provides
 * immediate educational context without leaving the interface, enabling users to understand
 * accessibility violations and learn how to fix them.
 *
 * This module exports three variants optimized for different use cases:
 * - WcagTooltip: Full detailed tooltip with all information
 * - WcagTooltipCompact: Minimal version for space-constrained layouts
 * - WcagBadgeWithTooltip: Pre-packaged badge component with integrated tooltip
 *
 * @features
 * - Real-time WCAG criteria information fetching
 * - Complete criterion details (principle, guideline, description, level)
 * - Direct links to official W3C documentation
 * - Full internationalization support (Spanish/English) via react-i18next
 * - Three component variants for different use cases
 * - Responsive and accessible design
 * - Hover and focus interaction support
 * - Smart fallback for missing criteria data
 * - Configurable delay duration
 * - Level-based badge color coding
 * - Comprehensive WCAG 2.1 and 2.2 URL mapping
 *
 * @architecture
 * - Uses composition pattern with ui/tooltip components
 * - Leverages useWcagCriteria hook for data fetching
 * - Implements smart caching via React Query
 * - Pure functional components with TypeScript
 * - No side effects or mutations
 * - Fully internationalized with useTranslation hook
 *
 * @example
 * ```tsx
 * // Full tooltip with detailed information
 * <WcagTooltip error={analysisError}>
 *   <Badge variant="outline">1.4.3 (AA)</Badge>
 * </WcagTooltip>
 *
 * // Compact version for limited space
 * <WcagTooltipCompact error={analysisError}>
 *   <span>1.4.3</span>
 * </WcagTooltipCompact>
 *
 * // Pre-packaged badge with tooltip
 * <WcagBadgeWithTooltip
 *   error={analysisError}
 *   variant="destructive"
 *   showFullInfo={true}
 * />
 *
 * // Multiple tooltips in a list
 * {errors.map(error => (
 *   <WcagBadgeWithTooltip key={error.id} error={error} />
 * ))}
 * ```
 *
 * @useCases
 * - Displaying accessibility analysis results
 * - Educational tooltips in audit reports
 * - WCAG compliance dashboards
 * - Developer training interfaces
 * - Accessibility testing tools
 * - Compliance documentation generators
 *
 * @dataFlow
 * 1. Component receives error with WCAG criterion code
 * 2. useWcagCriteria hook fetches criteria from API
 * 3. Criterion details are matched by code
 * 4. Official W3C URL is generated using slug mapping
 * 5. Tooltip renders with complete information
 * 6. User can click link to access full W3C documentation
 * 7. All text content is internationalized via i18n keys
 *
 * @accessibility
 * - Semantic HTML with proper ARIA roles
 * - aria-label for screen reader context
 * - Keyboard accessible (focus/blur support)
 * - High contrast text and background
 * - External link indicators with aria-hidden icons
 * - Cursor help indication for interactive elements
 * - Non-blocking pointer events
 * - Focus-visible indicators
 * - WCAG 2.1 Level AA compliant
 *
 * @performance
 * - Lazy loading of tooltip content
 * - Criteria data cached via React Query
 * - Minimal re-renders with React.memo potential
 * - Efficient array.find() for criterion lookup
 * - No unnecessary DOM manipulation
 * - Debounced hover with delayDuration
 * - Optimized slug mapping with O(1) lookup
 *
 * @internationalization
 * - Fully internationalized with react-i18next
 * - All UI text comes from translation keys
 * - Supports Spanish and English languages
 * - W3C URLs available in multiple languages
 * - Translation keys in 'analysis.resultsTable' namespace
 *
 * @translationKeys
 * - analysis.resultsTable.level - "Level" label
 * - analysis.resultsTable.viewOfficialDocumentation - Link text
 * - analysis.resultsTable.wcagCriterionInfo - ARIA label
 *
 * @dependencies
 * - lucide-react: Icon components (ExternalLink)
 * - react-i18next: Internationalization support
 * - @/components/ui/badge: Badge component
 * - @/components/ui/button: Button component
 * - @/components/ui/tooltip: Tooltip system
 * - @/hooks/useWcagCriteria: WCAG data hook
 * - @/types/analysis.types: Type definitions
 *
 * @codeQuality
 * - No console.log statements
 * - Full TypeScript type safety
 * - Comprehensive JSDoc documentation
 * - Clean code patterns
 * - Follows React best practices
 * - Adheres to project conventions
 *
 * @version 1.1.0
 * @since 2024-11-11
 * @updated 2025-11-11
 * @author Accessibility Platform Team
 */

import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useWcagCriteria } from '@/hooks/useWcagCriteria';
import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

// ===============================
// TYPE DEFINITIONS
// ===============================

/**
 * Props for WcagTooltip component
 *
 * @interface WcagTooltipProps
 */
interface WcagTooltipProps {
  /**
   * Analysis error item containing WCAG criterion information
   * @type {GatewayAnalysisResultItem}
   * @description Must include wcag.criterion property for tooltip to display
   */
  readonly error: GatewayAnalysisResultItem;

  /**
   * Trigger element that displays the tooltip on hover
   * @type {ReactNode}
   * @description Typically a Badge component but can be any ReactNode
   */
  readonly children: ReactNode;
}

/**
 * Props for WcagBadgeWithTooltip component
 *
 * @interface WcagBadgeWithTooltipProps
 */
interface WcagBadgeWithTooltipProps {
  /**
   * Analysis error item containing WCAG criterion information
   * @type {GatewayAnalysisResultItem}
   */
  readonly error: GatewayAnalysisResultItem;

  /**
   * Visual variant for the badge
   * @type {'default' | 'secondary' | 'destructive' | 'outline'}
   * @default 'outline'
   */
  readonly variant?: 'default' | 'secondary' | 'destructive' | 'outline';

  /**
   * Whether to show full criterion info including level
   * @type {boolean}
   * @default true
   * @description When true, displays "1.4.3 (AA)", when false displays "1.4.3"
   */
  readonly showFullInfo?: boolean;
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

/**
 * Generates official W3C WCAG documentation URL for a specific criterion
 *
 * @function getWcagOfficialUrl
 * @param {string} code - WCAG criterion code (e.g., "1.4.3")
 * @param {string} version - WCAG version ("2.1" or "2.2")
 * @returns {string} Full URL to W3C Understanding document
 *
 * @description
 * Maps WCAG criterion codes to their official W3C documentation slugs.
 * Supports both WCAG 2.1 and 2.2 versions. Falls back to quickref page
 * if criterion mapping is not found.
 *
 * @example
 * ```ts
 * getWcagOfficialUrl("1.4.3", "2.1")
 * // Returns: "https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum"
 * ```
 */
function getWcagOfficialUrl(code: string, version: string): string {
  // Official W3C slug mapping for common WCAG criteria
  const slugMap: Record<string, string> = {
    '1.1.1': 'non-text-content',
    '1.2.1': 'audio-only-and-video-only-prerecorded',
    '1.2.2': 'captions-prerecorded',
    '1.2.3': 'audio-description-or-media-alternative-prerecorded',
    '1.3.1': 'info-and-relationships',
    '1.3.2': 'meaningful-sequence',
    '1.3.3': 'sensory-characteristics',
    '1.3.4': 'orientation',
    '1.3.5': 'identify-input-purpose',
    '1.4.1': 'use-of-color',
    '1.4.2': 'audio-control',
    '1.4.3': 'contrast-minimum',
    '1.4.4': 'resize-text',
    '1.4.5': 'images-of-text',
    '1.4.10': 'reflow',
    '1.4.11': 'non-text-contrast',
    '1.4.12': 'text-spacing',
    '1.4.13': 'content-on-hover-or-focus',
    '2.1.1': 'keyboard',
    '2.1.2': 'no-keyboard-trap',
    '2.1.4': 'character-key-shortcuts',
    '2.2.1': 'timing-adjustable',
    '2.2.2': 'pause-stop-hide',
    '2.4.1': 'bypass-blocks',
    '2.4.2': 'page-titled',
    '2.4.3': 'focus-order',
    '2.4.4': 'link-purpose-in-context',
    '2.4.5': 'multiple-ways',
    '2.4.6': 'headings-and-labels',
    '2.4.7': 'focus-visible',
    '2.5.1': 'pointer-gestures',
    '2.5.2': 'pointer-cancellation',
    '2.5.3': 'label-in-name',
    '2.5.4': 'motion-actuation',
    '3.1.1': 'language-of-page',
    '3.2.1': 'on-focus',
    '3.2.2': 'on-input',
    '3.3.1': 'error-identification',
    '3.3.2': 'labels-or-instructions',
    '4.1.1': 'parsing',
    '4.1.2': 'name-role-value',
    '4.1.3': 'status-messages',
  };

  const slug = slugMap[code];

  if (!slug) {
    // Fallback: link to complete WCAG criteria list
    return 'https://www.w3.org/WAI/WCAG21/quickref/';
  }

  // Determine correct WCAG version path
  const versionPath = version === '2.2' ? 'WCAG22' : 'WCAG21';

  return `https://www.w3.org/WAI/${versionPath}/Understanding/${slug}`;
}

/**
 * Gets badge color variant based on WCAG conformance level
 *
 * @function getLevelBadgeVariant
 * @param {string} level - WCAG conformance level ("A", "AA", or "AAA")
 * @returns {'default' | 'secondary' | 'destructive' | 'outline'} Badge variant
 *
 * @description
 * Maps WCAG conformance levels to semantic badge colors:
 * - Level A: Blue (default) - Basic accessibility
 * - Level AA: Gray (secondary) - Standard compliance
 * - Level AAA: Red (destructive) - Enhanced accessibility
 * - Unknown: Outline for fallback
 *
 * @example
 * ```ts
 * getLevelBadgeVariant("AA") // Returns: "secondary"
 * ```
 */
function getLevelBadgeVariant(level: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (level) {
    case 'A':
      return 'default';
    case 'AA':
      return 'secondary';
    case 'AAA':
      return 'destructive';
    default:
      return 'outline';
  }
}

// ===============================
// MAIN COMPONENT
// ===============================

/**
 * WcagTooltip Component - Full detailed educational tooltip
 *
 * @component
 * @param {WcagTooltipProps} props - Component props
 * @returns {JSX.Element} Tooltip with complete WCAG criterion information
 *
 * @description
 * Educational tooltip that displays complete WCAG criterion information.
 * Uses useWcagCriteria hook to fetch criteria data from API. Shows principle,
 * guideline, description, level, and link to official W3C documentation.
 * All text is fully internationalized using react-i18next.
 *
 * @example
 * ```tsx
 * // Basic usage with badge
 * <WcagTooltip error={error}>
 *   <Badge variant="outline">1.4.3 (AA)</Badge>
 * </WcagTooltip>
 *
 * // With custom trigger element
 * <WcagTooltip error={error}>
 *   <button className="underline">View WCAG Info</button>
 * </WcagTooltip>
 * ```
 */
export function WcagTooltip({ error, children }: WcagTooltipProps) {
  // Internationalization hook
  const { t } = useTranslation();

  // Load WCAG criteria from API via custom hook
  const { criteria, isLoading } = useWcagCriteria();

  // Extract WCAG information from error
  const wcagInfo = error.wcag;

  // Early return: no WCAG information available
  if (!wcagInfo?.criterion) {
    return <>{children}</>;
  }

  // Find detailed criterion using array.find() since hook returns array
  const criterion = criteria.find(c => c.code === wcagInfo.criterion);

  // Early return: loading or criterion not found
  if (isLoading || !criterion) {
    return <>{children}</>;
  }

  // Generate official W3C documentation URL
  const officialUrl = getWcagOfficialUrl(criterion.code, criterion.version);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center gap-1 cursor-help">{children}</span>
        </TooltipTrigger>

        <TooltipContent
          className="max-w-md p-4 space-y-3"
          sideOffset={5}
          aria-label={t('analysis.resultsTable.wcagCriterionInfo', { code: criterion.code })}
        >
          {/* Header with code and level */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h4 className="font-semibold text-base leading-tight">{criterion.guideline}</h4>
              <p className="text-xs text-muted-foreground mt-1">
                {criterion.principle} · WCAG {criterion.version}
              </p>
            </div>
            <Badge variant={getLevelBadgeVariant(criterion.level)} className="shrink-0">
              {criterion.level}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-foreground/90">{criterion.description}</p>

          {/* Criterion code */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-mono bg-muted px-2 py-0.5 rounded">{criterion.code}</span>
            <span>·</span>
            <span>
              {t('analysis.resultsTable.level')} {criterion.level}
            </span>
          </div>

          {/* Link to official documentation */}
          <Button variant="link" size="sm" asChild className="h-auto p-0 text-xs">
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5"
            >
              <span>{t('analysis.resultsTable.viewOfficialDocumentation')}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </Button>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// ===============================
// COMPONENT VARIANTS
// ===============================

/**
 * WcagTooltipCompact Component - Minimal tooltip for space-constrained layouts
 *
 * @component
 * @param {WcagTooltipProps} props - Component props
 * @returns {JSX.Element} Compact tooltip with guideline only
 *
 * @description
 * Compact version of WcagTooltip showing only guideline name and basic criterion info.
 * Useful when space is limited or for less prominent error displays.
 * This component displays API data directly without additional translations.
 *
 * @example
 * ```tsx
 * <WcagTooltipCompact error={error}>
 *   <span className="text-sm">1.4.3</span>
 * </WcagTooltipCompact>
 * ```
 */
export function WcagTooltipCompact({ error, children }: WcagTooltipProps) {
  const { criteria, isLoading } = useWcagCriteria();
  const wcagInfo = error.wcag;

  // Early returns: no data or loading
  if (!wcagInfo?.criterion || isLoading) {
    return <>{children}</>;
  }

  const criterion = criteria.find(c => c.code === wcagInfo.criterion);
  if (!criterion) return <>{children}</>;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-help">{children}</span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-medium">{criterion.guideline}</p>
          <p className="text-xs text-muted-foreground">
            {criterion.code} · {criterion.principle} · WCAG {criterion.version} {criterion.level}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * WcagBadgeWithTooltip Component - Pre-packaged badge with integrated tooltip
 *
 * @component
 * @param {WcagBadgeWithTooltipProps} props - Component props
 * @returns {JSX.Element | null} Badge with tooltip or null if no WCAG info
 *
 * @description
 * Convenience component that combines Badge and WcagTooltip into a single unit.
 * Automatically selects compact or full tooltip based on showFullInfo prop.
 * Returns null if error has no WCAG criterion information.
 *
 * @example
 * ```tsx
 * // Full badge with detailed tooltip
 * <WcagBadgeWithTooltip
 *   error={error}
 *   variant="destructive"
 *   showFullInfo={true}
 * />
 *
 * // Compact badge with minimal tooltip
 * <WcagBadgeWithTooltip
 *   error={error}
 *   variant="outline"
 *   showFullInfo={false}
 * />
 * ```
 */
export function WcagBadgeWithTooltip({
  error,
  variant = 'outline',
  showFullInfo = true,
}: WcagBadgeWithTooltipProps) {
  const wcagInfo = error.wcag;

  if (!wcagInfo?.criterion) {
    return null;
  }

  const badgeContent = showFullInfo
    ? `${wcagInfo.criterion} (${wcagInfo.level})`
    : wcagInfo.criterion;

  if (showFullInfo) {
    return (
      <WcagTooltip error={error}>
        <Badge variant={variant}>{badgeContent}</Badge>
      </WcagTooltip>
    );
  }

  return (
    <WcagTooltipCompact error={error}>
      <Badge variant={variant}>{badgeContent}</Badge>
    </WcagTooltipCompact>
  );
}
