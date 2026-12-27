import { lazy, Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { Header } from "~/components/layout/Header";
import { MainMenu } from "~/components/layout/MainMenu";
import { useUser } from "~/hooks/useUser";
import { isSignedOut } from "~/services/apiClient";
import { isDemo } from "~/services/demo/demoMode";
import { signInPage } from "~/utils/addresses";

const DemoGuide = lazy(() => import("~/features/demo/DemoGuide"));

/** Around the pages for people who are signed in, or in the demo. */
export default function AppFrame() {
  const user = useUser();
  const { pathname, search } = useLocation();
  if (isSignedOut(user.error)) return <Navigate to={signInPage(pathname + search)} replace />;

  return (
    <div className="app">
      <Header home="/home">
        <MainMenu user={user.data} />
      </Header>
      {isDemo() && (
        <Suspense>
          <DemoGuide />
        </Suspense>
      )}
      <Outlet />
    </div>
  );
}
