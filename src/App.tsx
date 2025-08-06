import i18n from './i18n/config';
import { I18nextProvider } from 'react-i18next';
import { AppWithProviders } from './AppWithProviders';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AppWithProviders />
      </I18nextProvider>
    </QueryClientProvider>
  );
}