import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorMessage } from './components/common/ErrorMessage';
import './styles/index.css';
import { missingConfig } from './utils/config';

const root = createRoot(document.getElementById('root')!);

if (missingConfig.length > 0) {
  root.render(
    <main className="mx-auto max-w-lg p-6">
      <ErrorMessage message={`The app is not configured. Set ${missingConfig.join(', ')} in frontend/.env (see README.md).`} />
    </main>,
  );
} else {
  // Loaded only now because the Supabase client cannot be created without its settings.
  const { default: App } = await import('./App');
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
