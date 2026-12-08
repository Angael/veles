import { createFileRoute, redirect } from '@tanstack/react-router';

// Weight moved to Body with the same subpaths, e.g. /weight/2026-01-31/edit.
export const Route = createFileRoute('/weight/$')({
  beforeLoad: ({ params }) => {
    // oxlint-disable-next-line typescript/only-throw-error -- Router control flow intentionally throws this object.
    throw redirect({ href: `/body/${params._splat ?? ''}`, statusCode: 301 });
  },
});
