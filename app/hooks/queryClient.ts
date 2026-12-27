import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "~/components/common/toast";
import { isSignedOut } from "~/services/apiClient";

/** The names under which answers of the backend are kept. */
export const USER = ["user"];
export const PLANS = ["plans"];
export const NOTES = ["notes"];
export const QUIZZES = ["quizzes"];

/** When the sign-in has ended, we ask again who this is. Then the app frame leads to "Sign in". */
function checkSignIn(error: Error) {
  if (isSignedOut(error)) queryClient.invalidateQueries({ queryKey: USER });
}

/** Keeps the answers of the backend, so that a page which was open before is there at once. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, networkMode: "always" },
    mutations: { networkMode: "always" } // without internet we say so, and do not wait
  },
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.queryKey[0] !== USER[0]) checkSignIn(error);
    }
  }),
  mutationCache: new MutationCache({
    onError: (error, _values, _context, mutation) => {
      checkSignIn(error);
      if (!mutation.options.onError) toast(error.message); // or the form says it itself
    }
  })
});
