import { type ReactNode, useEffect } from "react";

interface PageProps {
  title: string; // in the tab of the browser
  top?: ReactNode; // a part above the rest that is as wide as the window
  narrow?: boolean;
  className?: string;
  children: ReactNode;
}

/** The content of one page. */
export function Page({ title, top, narrow = false, className = "", children }: Readonly<PageProps>) {
  useEffect(() => {
    document.title = `${title} | anukram`;
  }, [title]);

  return (
    <main id="content" tabIndex={-1}>
      {top}
      <div className={`page ${narrow ? "narrow" : ""} ${className}`}>{children}</div>
    </main>
  );
}
