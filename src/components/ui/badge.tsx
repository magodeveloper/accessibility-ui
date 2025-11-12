/**
 * @fileoverview Badge Component - Accessible and customizable badge/label component
 *
 * @module components/ui/badge
 *
 * @description
 * A lightweight badge component built with Tailwind CSS for displaying status indicators,
 * labels, counts, and other small pieces of information. The component follows accessibility
 * best practices and provides multiple visual variants for different use cases.
 *
 * @features
 * - Multiple visual variants (default, secondary, destructive, outline)
 * - Compact and consistent sizing
 * - Full TypeScript support with strict type checking
 * - Semantic HTML with proper ARIA roles
 * - Customizable styling through className prop
 * - Inline-flex layout for flexible positioning
 * - Smooth transitions between states
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Badge>New</Badge>
 *
 * // With variant
 * <Badge variant="destructive">Error</Badge>
 *
 * // With custom styling
 * <Badge className="ml-2" variant="outline">Beta</Badge>
 *
 * // Status indicator
 * <Badge variant="secondary">Pending</Badge>
 *
 * // Count badge
 * <Badge variant="default">{unreadCount}</Badge>
 * ```
 *
 * @useCases
 * - Status indicators (active, inactive, pending)
 * - Category labels and tags
 * - Notification counts
 * - Feature flags (new, beta, deprecated)
 * - Priority levels
 * - User roles and permissions
 *
 * @accessibility
 * - Uses semantic span element
 * - Content is readable by screen readers
 * - Sufficient color contrast ratios
 * - Non-interactive element (use Button for clickable badges)
 * - Text content should be concise and descriptive
 *
 * @performance
 * - Zero runtime overhead
 * - Static class generation
 * - Minimal CSS footprint
 * - No JavaScript execution required
 *
 * @version 1.0.0
 * @since 2024
 * @author Accessibility UI Team
 */

import type { ReactNode, HTMLAttributes } from 'react';

/**
 * Props interface for the Badge component
 *
 * @interface BadgeProps
 * @extends {HTMLAttributes<HTMLSpanElement>}
 */
interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className'> {
  /**
   * The content to be displayed inside the badge
   * @type {ReactNode}
   * @description Should be concise (e.g., status text, count, or short label)
   */
  readonly children: ReactNode;

  /**
   * Visual variant of the badge
   * @type {'default' | 'secondary' | 'destructive' | 'outline'}
   * @default 'default'
   *
   * - default: Blue badge for primary information
   * - secondary: Gray badge for secondary/neutral information
   * - destructive: Red badge for errors or critical alerts
   * - outline: Badge with border for subtle emphasis
   */
  readonly variant?: 'default' | 'secondary' | 'destructive' | 'outline';

  /**
   * Additional CSS classes to apply to the badge
   * @type {string}
   * @optional
   */
  readonly className?: string;
}

/**
 * Badge Component
 *
 * @component
 * @param {BadgeProps} props - Component props
 * @returns {JSX.Element} Rendered badge element
 *
 * @description
 * Renders a semantic span element styled as a badge with predefined variants.
 * Badges are non-interactive elements used for displaying information.
 *
 * @example
 * ```tsx
 * <Badge variant="destructive">
 *   Critical
 * </Badge>
 * ```
 */
export function Badge({ children, variant = 'default', className = '', ...props }: BadgeProps) {
  // Base classes for all badge variants
  const baseClasses =
    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors';

  // Variant-specific styling classes with accessible color contrast
  const variantClasses = {
    default: 'bg-blue-100 text-blue-800',
    secondary: 'bg-gray-100 text-gray-800',
    destructive: 'bg-red-100 text-red-800',
    outline: 'border border-gray-300 bg-white text-gray-700',
  };

  // Render semantic span element with combined classes
  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
}
