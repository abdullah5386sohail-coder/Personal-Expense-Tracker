import { LoaderCircle } from 'lucide-react';

export function LoadingState() {
  return (
    <p role="status" className="flex items-center justify-center gap-2 px-4 py-12 text-muted">
      <LoaderCircle aria-hidden className="size-5 motion-safe:animate-spin" />
      Loading...
    </p>
  );
}
