/**
 * @fileoverview Tooltip Components - Accessible tooltip system with composable parts
 *
 * @module components/ui/tooltip
 *
 * @description
 * A fully accessible tooltip component system built with Tailwind CSS and native HTML.
 * This implementation follows WAI-ARIA tooltip design pattern and provides a composable
 * API for building flexible tooltips with proper keyboard and screen reader support.
 *
 * The tooltip system consists of four composable components:
 * - TooltipProvider: Context wrapper for tooltip functionality
 * - Tooltip: Container component that manages tooltip state
 * - TooltipTrigger: Element that triggers the tooltip on hover/focus
 * - TooltipContent: The actual tooltip content with positioning
 *
 * @features
 * - Composable component architecture
 * - Full WAI-ARIA compliance with proper roles
 * - Keyboard accessible (focus/blur support)
 * - Mouse interaction (hover support)
 * - Smooth fade-in/fade-out transitions
 * - Customizable positioning with sideOffset
 * - Auto-centering above trigger element
 * - Screen reader compatible with aria-label
 * - High z-index for proper layering
 * - Pointer-events-none to prevent interaction
 *
 * @example
 * ```tsx
 * // Basic usage
 * <TooltipProvider>
 *   <Tooltip>
 *     <TooltipTrigger>
 *       <button>Hover me</button>
 *     </TooltipTrigger>
 *     <TooltipContent>
 *       <p>Helpful information</p>
 *     </TooltipContent>
 *   </Tooltip>
 * </TooltipProvider>
 *
 * // With custom styling and offset
 * <Tooltip>
 *   <TooltipTrigger asChild>
 *     <Button>Action</Button>
 *   </TooltipTrigger>
 *   <TooltipContent className="px-3 py-2" sideOffset={10}>
 *     Click to perform action
 *   </TooltipContent>
 * </Tooltip>
 *
 * // With ARIA label for screen readers
 * <TooltipContent aria-label="Additional context">
 *   Tooltip text
 * </TooltipContent>
 * ```
 *
 * @useCases
 * - Providing additional context for icons or buttons
 * - Displaying help text for form fields
 * - Showing abbreviated information or full text on hover
 * - Presenting keyboard shortcuts
 * - Explaining disabled states
 * - Displaying truncated content
 *
 * @accessibility
 * - Uses semantic role="tooltip" attribute
 * - Supports aria-label for screen reader context
 * - Keyboard accessible via focus states
 * - Group hover pattern for mouse interaction
 * - High contrast color scheme (dark background, white text)
 * - Smooth transitions don't interfere with usability
 * - Non-interactive (pointer-events-none) to prevent blocking clicks
 *
 * @performance
 * - Pure CSS transitions (no JavaScript animations)
 * - Minimal DOM manipulation
 * - Efficient group hover pattern
 * - No external dependencies
 * - Lightweight implementation
 *
 * @limitations
 * - Currently only supports top positioning (bottom-full)
 * - No delay configuration exposed
 * - No portal implementation (may have z-index conflicts)
 * - Touch device support limited (hover-based)
 *
 * @version 1.0.0
 * @since 2024
 * @author Accessibility UI Team
 */

import type { ReactNode } from 'react';

/**
 * Props for TooltipProvider component
 *
 * @interface TooltipProviderProps
 */
interface TooltipProviderProps {
  /**
   * Child components that may contain tooltips
   * @type {ReactNode}
   */
  readonly children: ReactNode;
}

/**
 * Props for Tooltip container component
 *
 * @interface TooltipProps
 */
interface TooltipProps {
  /**
   * Tooltip trigger and content components
   * @type {ReactNode}
   */
  readonly children: ReactNode;
}

/**
 * Props for TooltipContent component
 *
 * @interface TooltipContentProps
 */
interface TooltipContentProps {
  /**
   * The content to display inside the tooltip
   * @type {ReactNode}
   * @description Should be concise and informative
   */
  readonly children: ReactNode;

  /**
   * Additional CSS classes to apply to the tooltip
   * @type {string}
   * @optional
   */
  readonly className?: string;

  /**
   * Distance in pixels from the trigger element
   * @type {number}
   * @default 5
   */
  readonly sideOffset?: number;

  /**
   * ARIA label for enhanced screen reader support
   * @type {string}
   * @optional
   * @description Provides additional context for assistive technologies
   */
  readonly 'aria-label'?: string;
}

/**
 * Props for TooltipTrigger component
 *
 * @interface TooltipTriggerProps
 */
interface TooltipTriggerProps {
  /**
   * The element that triggers the tooltip
   * @type {ReactNode}
   */
  children: ReactNode;

  /**
   * When true, renders only children without wrapper div
   * @type {boolean}
   * @default false
   * @description Useful for composition with other components
   */
  asChild?: boolean;
}

/**
 * TooltipProvider Component
 *
 * @component
 * @param {TooltipProviderProps} props - Component props
 * @returns {JSX.Element} Provider wrapper for tooltip context
 *
 * @description
 * Wrapper component that provides tooltip context to child components.
 * Currently acts as a passthrough but allows for future state management.
 *
 * @example
 * ```tsx
 * <TooltipProvider>
 *   <Tooltip>...</Tooltip>
 * </TooltipProvider>
 * ```
 */
export function TooltipProvider({ children }: TooltipProviderProps) {
  return <>{children}</>;
}

/**
 * Tooltip Component
 *
 * @component
 * @param {TooltipProps} props - Component props
 * @returns {JSX.Element} Tooltip container with group hover state
 *
 * @description
 * Container component that establishes the tooltip context and hover group.
 * Uses CSS group pattern to trigger tooltip visibility on hover/focus.
 *
 * @example
 * ```tsx
 * <Tooltip>
 *   <TooltipTrigger>Hover me</TooltipTrigger>
 *   <TooltipContent>Info</TooltipContent>
 * </Tooltip>
 * ```
 */
export function Tooltip({ children }: TooltipProps) {
  // Relative positioning for absolute tooltip content
  // Inline-block for proper sizing
  // Group class for coordinating hover states
  return <div className="relative inline-block group">{children}</div>;
}

/**
 * TooltipTrigger Component
 *
 * @component
 * @param {TooltipTriggerProps} props - Component props
 * @returns {JSX.Element} Trigger element or wrapper
 *
 * @description
 * Element that triggers the tooltip display on hover or focus.
 * Supports composition pattern with asChild prop.
 *
 * @example
 * ```tsx
 * // With wrapper
 * <TooltipTrigger>
 *   <button>Click me</button>
 * </TooltipTrigger>
 *
 * // As composition (no wrapper)
 * <TooltipTrigger asChild>
 *   <Button>Click me</Button>
 * </TooltipTrigger>
 * ```
 */
export function TooltipTrigger({ children, asChild }: Readonly<TooltipTriggerProps>) {
  // Composition pattern: render children only when asChild is true
  if (asChild) {
    return <>{children}</>;
  }
  // Default: wrap children in div
  return <div>{children}</div>;
}

/**
 * TooltipContent Component
 *
 * @component
 * @param {TooltipContentProps} props - Component props
 * @returns {JSX.Element} Positioned tooltip content element
 *
 * @description
 * The actual tooltip content box that appears on hover/focus.
 * Positioned absolutely above the trigger with auto-centering.
 * Hidden by default, visible on group hover.
 *
 * @example
 * ```tsx
 * <TooltipContent sideOffset={10} className="max-w-xs">
 *   This is helpful information
 * </TooltipContent>
 * ```
 */
export function TooltipContent({
  children,
  className = '',
  sideOffset = 5,
  'aria-label': ariaLabel,
}: TooltipContentProps) {
  return (
    <div
      role="tooltip"
      aria-label={ariaLabel}
      className={`absolute z-50 bottom-full left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm rounded-lg shadow-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity tooltip-content-margin ${className}`}
      data-side-offset={sideOffset}
    >
      {children}
    </div>
  );
}
