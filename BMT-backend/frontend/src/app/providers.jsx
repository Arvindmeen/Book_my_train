import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { useTheme } from '@/lib/theme';

const loadMotionFeatures = () => import('./motionFeatures').then((mod) => mod.default);

export function AppProviders({ children }) {
  const { theme } = useTheme();
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {/* `strict` makes a stray full-size `motion.*` component throw in development. */}
        <LazyMotion features={loadMotionFeatures} strict>
          {children}
        </LazyMotion>
        <Toaster
          theme={theme}
          position="top-center"
          offset={72}
          toastOptions={{
            classNames: {
              toast: 'rounded-xl border border-line bg-surface shadow-pop font-sans text-sm',
              title: 'font-medium text-ink',
              description: 'text-ink-muted',
            },
          }}
        />
      </MotionConfig>
    </QueryClientProvider>
  );
}
