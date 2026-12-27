import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { isSignedOut } from "~/services/apiClient";
import { Button } from "./Button";
import { Notice } from "./Notice";
import { PageLoading } from "./PageLoading";

interface LoadedProps<Data> {
  query: UseQueryResult<Data>;
  children: (data: Data) => ReactNode;
}

/** Shows the page when its data is there. Until then grey blocks, and a message if it fails. */
export function Loaded<Data>({ query, children }: Readonly<LoadedProps<Data>>) {
  if (query.data !== undefined) return children(query.data);
  const isLeaving = isSignedOut(query.error); // the app frame goes to "Sign in"
  if (query.isFetching || isLeaving || !query.error) return <PageLoading />;
  return (
    <Notice bad text={query.error.message}>
      <Button look="plain" onClick={() => query.refetch()}>
        Try again
      </Button>
    </Notice>
  );
}
