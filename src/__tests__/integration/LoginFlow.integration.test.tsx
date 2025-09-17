import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';

import { TEST_IDS } from '../../__tests__/constants/testIds';
import { render, screen, waitFor } from '../../__tests__/utils/testUtilsReact';

// Mock a simple login form component for integration testing
const LoginForm = () => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 100));
      // Simulate successful login
      console.log('Login successful');
    } catch (err) {
      setError('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid={TEST_IDS.LOGIN_FORM}>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" data-testid={TEST_IDS.EMAIL_INPUT} required />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" data-testid={TEST_IDS.PASSWORD_INPUT} required />
      </div>
      {error && (
        <div data-testid={TEST_IDS.ERROR_MESSAGE} role="alert">
          {error}
        </div>
      )}
      <button type="submit" disabled={isLoading} data-testid={TEST_IDS.SUBMIT_BUTTON}>
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};

describe('Login Flow Integration', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    render(<LoginForm />);
  });

  it('renders login form with all required fields', () => {
    expect(screen.getByTestId(TEST_IDS.LOGIN_FORM)).toBeInTheDocument();
    expect(screen.getByTestId(TEST_IDS.EMAIL_INPUT)).toBeInTheDocument();
    expect(screen.getByTestId(TEST_IDS.PASSWORD_INPUT)).toBeInTheDocument();
    expect(screen.getByTestId(TEST_IDS.SUBMIT_BUTTON)).toBeInTheDocument();
  });

  it('shows loading state during form submission', async () => {
    const emailInput = screen.getByTestId(TEST_IDS.EMAIL_INPUT);
    const passwordInput = screen.getByTestId(TEST_IDS.PASSWORD_INPUT);
    const submitButton = screen.getByTestId(TEST_IDS.SUBMIT_BUTTON);

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('Logging in...');

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
      expect(submitButton).toHaveTextContent('Login');
    });
  });

  it('validates required fields', async () => {
    const submitButton = screen.getByTestId(TEST_IDS.SUBMIT_BUTTON);

    await user.click(submitButton);

    // Browser validation should prevent submission
    expect(screen.getByTestId(TEST_IDS.EMAIL_INPUT)).toBeInvalid();
  });

  it('handles form interaction flow', async () => {
    const emailInput = screen.getByTestId(TEST_IDS.EMAIL_INPUT);
    const passwordInput = screen.getByTestId(TEST_IDS.PASSWORD_INPUT);

    // Test user interaction
    await user.type(emailInput, 'test@example.com');
    expect(emailInput).toHaveValue('test@example.com');

    await user.type(passwordInput, 'password123');
    expect(passwordInput).toHaveValue('password123');

    // Clear and retype
    await user.clear(emailInput);
    await user.type(emailInput, 'new@example.com');
    expect(emailInput).toHaveValue('new@example.com');
  });
});
