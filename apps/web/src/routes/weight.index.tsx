import { createFileRoute, redirect } from '@tanstack/react-router';

// Weight moved to Body; keeps old bookmarks and home-screen shortcuts working.
export const Route = createFileRoute('/weight/')({
  beforeLoad: () => {
    // oxlint-disable-next-line typescript/only-throw-error -- Router control flow intentionally throws this object.
    throw redirect({ statusCode: 301, to: '/body' });
  },
});
