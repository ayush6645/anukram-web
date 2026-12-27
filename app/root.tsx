import { useEffect, useRef } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigation } from "react-router";
import { TopLine } from "./components/common/PageLoading";
import { hideToast } from "./components/common/toast";
import { Toasts } from "./components/common/Toasts";

/** On a new page the last message goes away, and the keyboard and the screen reader begin at the content. */
function useNewPage() {
  const { pathname } = useLocation();
  const before = useRef(pathname);
  useEffect(() => {
    if (before.current === pathname) return;
    before.current = pathname;
    hideToast();
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [pathname]);
}

/** What every page has around it. */
export default function Root() {
  const isPageOnItsWay = useNavigation().state === "loading";
  useNewPage();
  return (
    <>
      {isPageOnItsWay && <TopLine />}
      <Outlet />
      <Toasts />
      <ScrollRestoration />
    </>
  );
}
