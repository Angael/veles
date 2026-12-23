import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { FoodDraftNotice } from '@/pages/calories/foods/FoodDraftNotice';
import { getSafeRedirectPath } from '@/lib/auth/getSafeRedirectPath';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      // oxlint-disable-next-line typescript/only-throw-error -- Router control flow intentionally throws this object.
      throw redirect({
        to: '/login',
        search: { redirect: getSafeRedirectPath(location.href) },
      });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext();
  return (
    <>
      <Outlet />
      {user ? <FoodDraftNotice userId={user.id} /> : null}
    </>
  );
}
