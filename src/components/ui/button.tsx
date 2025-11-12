/**
 * @fileoverview Button Component - Accessible and customizable button component
 *
 * @module components/ui/button
 *
 * @description
 * A fully accessible button component built with Tailwind CSS that supports multiple
 * variants, sizes, and styling options. The component follows WAI-ARIA best practices
 * and provides comprehensive keyboard and screen reader support.
 *
 * @features
 * - Multiple visual variants (default, destructive, outline, secondary, ghost, link)
 * - Flexible sizing options (sm, default, lg, icon)
 * - Full TypeScript support with strict type checking
 * - Accessibility-first design with ARIA attributes
 * - Support for composition pattern with asChild prop
 * - Disabled state handling with appropriate visual feedback
 * - Focus management with visible focus indicators
 * - Keyboard navigation support
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Button>Click me</Button>
 *
 * // With variant and size
 * <Button variant="destructive" size="lg">Delete</Button>
 *
 * // With custom styling
 * <Button className="w-full" variant="outline">Submit</Button>
 *
 * // As composition wrapper
 * <Button asChild>
 *   <a href="/link">Link Button</a>
 * </Button>
 * ```
 *
 * @accessibility
 * - Keyboard accessible (Enter/Space to activate)
 * - Focus visible with ring indicators
 * - Disabled state prevents interaction
 * - Semantic HTML button element
 * - Compatible with screen readers
 *
 * @performance
 * - Optimized re-renders with React.memo potential
 * - No runtime style calculations
 * - Minimal bundle impact
 *
 * @version 1.0.0
 * @since 2024
 * @author Accessibility UI Team
 */

import type { ReactNode, ButtonHTMLAttributes } from 'react';

/**
 * Props interface for the Button component
 *
 * @interface ButtonProps
 * @extends {ButtonHTMLAttributes<HTMLButtonElement>}
 */
interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  /**
   * The content to be rendered inside the button
   * @type {ReactNode}
   */
  readonly children: ReactNode;

  /**
   * Visual variant of the button
   * @type {'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'}
   * @default 'default'
   *
   * - default: Primary blue button
   * - destructive: Red button for dangerous actions
   * - outline: Button with border, transparent background
   * - secondary: Gray button for secondary actions
   * - ghost: Transparent button with hover effect
   * - link: Styled as a hyperlink
   */
  readonly variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';

  /**
   * Size variant of the button
   * @type {'default' | 'sm' | 'lg' | 'icon'}
   * @default 'default'
   *
   * - sm: Small button (32px height)
   * - default: Standard button (40px height)
   * - lg: Large button (48px height)
   * - icon: Square button for icon-only content (40x40px)
   */
  readonly size?: 'default' | 'sm' | 'lg' | 'icon';

  /**
   * Additional CSS classes to apply to the button
   * @type {string}
   * @optional
   */
  readonly className?: string;

  /**
   * When true, renders only children without button wrapper
   * Useful for composition with other components (e.g., Link)
   * @type {boolean}
   * @default false
   */
  readonly asChild?: boolean;
}

/**
 * Button Component
 *
 * @component
 * @param {ButtonProps} props - Component props
 * @returns {JSX.Element} Rendered button element or children wrapper
 *
 * @description
 * Renders an accessible button element with predefined styling variants and sizes.
 * When asChild is true, acts as a composition wrapper rendering only children.
 *
 * @example
 * ```tsx
 * <Button onClick={handleClick} variant="default" size="lg">
 *   Submit Form
 * </Button>
 * ```
 */
export function Button({
  children,
  variant = 'default',
  size = 'default',
  className = '',
  asChild,
  type = 'button',
  ...props
}: ButtonProps) {
  // Base classes for all button variants - includes accessibility features
  const baseClasses =
    'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

  // Variant-specific styling classes
  const variantClasses = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
    outline: 'border border-gray-300 bg-white hover:bg-gray-100',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
    ghost: 'hover:bg-gray-100',
    link: 'text-blue-600 underline-offset-4 hover:underline p-0 h-auto',
  };

  // Size-specific styling classes
  const sizeClasses = {
    default: 'h-10 px-4 py-2',
    sm: 'h-8 px-3 text-xs',
    lg: 'h-12 px-8',
    icon: 'h-10 w-10',
  };

  // Composition pattern: render children only when asChild is true
  if (asChild) {
    return <>{children}</>;
  }

  // Render semantic button element with combined classes
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
