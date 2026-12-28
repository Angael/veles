import { isNotFound } from '@tanstack/react-router';
import { ClientSafeError } from '@/lib/errors/ClientSafeError';
import { auth } from '@/server/auth.server';
import { appFunctions } from './appFunctions';

type AppFunction = (options: { data: unknown }) => Promise<unknown>;

const functionsByName = new Map<string, AppFunction>(
  // Each function validates its own input, so the route can pass any JSON value.
  Object.entries(appFunctions).map(([name, fn]) => [name, fn as AppFunction]),
);

/**
 * Runs one listed server function for the Android app: JSON in, `{ data }` or `{ error }` out.
 * Browsers cannot send the `x-veles-app` header cross-site without a CORS preflight, which this
 * server never allows, so other websites cannot use a signed-in user's cookie here.
 */
export async function handleAppRequest(request: Request, name: string) {
  if (!request.headers.has('x-veles-app')) return errorResponse('Forbidden', 403);

  const fn = functionsByName.get(name);
  if (!fn) return errorResponse('Unknown function', 404);

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return errorResponse('Not signed in', 401);

  try {
    const body: unknown = await request.json();
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : undefined;
    return Response.json({ data: (await fn({ data })) ?? null });
  } catch (error) {
    if (isNotFound(error)) return errorResponse('Not found', 404);
    // The server functions already log their own failures.
    if (error instanceof ClientSafeError) return errorResponse(error.message, 400);
    return errorResponse('The request could not be completed.', 500);
  }
}

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status });
}
