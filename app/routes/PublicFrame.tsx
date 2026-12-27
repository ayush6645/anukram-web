import { useEffect } from "react";
import { Link, Outlet } from "react-router";
import { Footer } from "~/components/layout/Footer";
import { Header } from "~/components/layout/Header";
import { queryClient } from "~/hooks/queryClient";
import { endDemo } from "~/services/demo/demoMode";

function PublicHeader() {
  // A page that everyone may open ends the demo, and forgets what the app had loaded.
  useEffect(() => {
    endDemo();
    queryClient.clear();
  }, []);

  return (
    <Header home="/">
      <nav aria-label="Main">
        <Link to="/sign-in">Sign in</Link>
      </nav>
    </Header>
  );
}

/** Around the pages that everyone may open. */
export function PublicFrame() {
  return (
    <>
      <PublicHeader />
      <Outlet />
      <Footer />
    </>
  );
}

/** Around "Sign in" and "Create an account". */
export function SignInFrame() {
  return (
    <>
      <PublicHeader />
      <Outlet />
    </>
  );
}
