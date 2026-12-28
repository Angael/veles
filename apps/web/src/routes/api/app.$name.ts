import { createFileRoute } from '@tanstack/react-router';
import { handleAppRequest } from '@/pages/mobile-app/handleAppRequest.server';

export const Route = createFileRoute('/api/app/$name')({
  server: {
    handlers: {
      POST: ({ params, request }) => handleAppRequest(request, params.name),
    },
  },
});
