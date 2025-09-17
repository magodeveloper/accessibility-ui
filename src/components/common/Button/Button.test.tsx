import { describe, it, expect } from 'vitest';

import { render, screen } from '../../../__tests__/utils/testUtilsReact';

import { Button } from './Button';

describe('Button Component', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);

    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('MuiButton-contained');
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole('button')).toHaveClass('MuiButton-contained');

    rerender(<Button variant="outlined">Outlined</Button>);
    expect(screen.getByRole('button')).toHaveClass('MuiButton-outlined');

    rerender(<Button variant="text">Text</Button>);
    expect(screen.getByRole('button')).toHaveClass('MuiButton-text');
  });

  it('shows loading state', () => {
    render(<Button loading>Submit</Button>);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Loading...');
  });

  it('is disabled when loading', () => {
    render(<Button loading>Submit</Button>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Submit</Button>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('includes testId when provided', () => {
    render(<Button testId="submit-button">Submit</Button>);

    expect(screen.getByTestId('submit-button')).toBeInTheDocument();
  });

  it('passes through other props', () => {
    const handleClick = vi.fn();
    render(
      <Button onClick={handleClick} data-custom="test">
        Click
      </Button>,
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-custom', 'test');

    button.click();
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
