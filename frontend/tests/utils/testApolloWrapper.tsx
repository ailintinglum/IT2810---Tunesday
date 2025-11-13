import React from "react";
import { MockedProvider } from "@apollo/client/testing";
import { InMemoryCache } from "@apollo/client";
import { SidebarProvider } from "../../src/contexts/SidebarContext";

type Props = {
  children: React.ReactNode;
  mocks?: Array<any>;
};

// Lightweight test wrapper that provides a fresh InMemoryCache and MockedProvider
// so components using `useQuery` or other Apollo hooks can run in tests.
export function TestApolloWrapper({ children, mocks = [] }: Props) {
  return (
    <MockedProvider mocks={mocks} cache={new InMemoryCache()}>
      <SidebarProvider>{children}</SidebarProvider>
    </MockedProvider>
  );
}

export default TestApolloWrapper;
