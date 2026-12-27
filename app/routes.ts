import type { ComponentType } from "react";
import { createBrowserRouter, redirect, type RouteObject } from "react-router";
import { TopLine } from "./components/common/PageLoading";
import Root from "./root";
import AppFrame from "./routes/AppFrame";
import Landing from "./routes/Landing";
import PageError from "./routes/PageError";
import { PublicFrame, SignInFrame } from "./routes/PublicFrame";

/** The code of a page is loaded when someone opens it. Only the front page is there at once: most visitors begin with it. */
const page = (path: string, load: () => Promise<{ default: ComponentType }>): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default })
});

/** When a page breaks, the frame around it stays. */
const inside = (Component: ComponentType, pages: RouteObject[]): RouteObject => ({
  Component,
  children: [{ ErrorBoundary: PageError, children: pages }]
});

async function openDemo() {
  const { startDemo } = await import("./services/demo/demoState");
  startDemo();
  return redirect("/create");
}

/** Every address of the website. */
export const router = createBrowserRouter([
  {
    Component: Root,
    ErrorBoundary: PageError,
    HydrateFallback: TopLine,
    children: [
      { path: "/demo", loader: openDemo },
      inside(PublicFrame, [
        { path: "/", Component: Landing },
        page("/sample", () => import("./routes/SamplePlan")),
        page("/help", () => import("./routes/Help")),
        page("/about", () => import("./routes/About")),
        page("/privacy", () => import("./routes/Privacy")),
        page("*", () => import("./routes/NotFound"))
      ]),
      inside(SignInFrame, [
        page("/sign-in", () => import("./routes/SignIn")),
        page("/sign-up", () => import("./routes/SignUp"))
      ]),
      inside(AppFrame, [
        page("/home", () => import("./routes/Home")),
        page("/create", () => import("./routes/CreatePlan")),
        page("/building", () => import("./routes/MakingPlan")),
        page("/review", () => import("./routes/ReviewPlan")),
        page("/plans", () => import("./routes/Plans")),
        page("/plans/:planId", () => import("./routes/Plan")),
        page("/plans/:planId/lessons/:lessonId", () => import("./routes/Lesson")),
        page("/plans/:planId/lessons/:lessonId/quiz", () => import("./routes/LessonQuiz")),
        page("/quizzes", () => import("./routes/Quizzes")),
        page("/notes", () => import("./routes/Notes")),
        page("/calendar", () => import("./routes/Calendar")),
        page("/settings", () => import("./routes/Settings")),
        page("/settings/help", () => import("./routes/Help")),
        page("/settings/privacy", () => import("./routes/Privacy"))
      ])
    ]
  }
]);
