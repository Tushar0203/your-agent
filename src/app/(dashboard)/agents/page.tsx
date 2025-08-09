
import { LoadingState } from "@/components/loading-state";
import { AgentsView } from "@/modules/agents/ui/views/agents-view"
import { getQueryClient, trpc } from "@/trpc/server"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Suspense } from "react";
import { ErrorState } from "@/components/error-state";
import { AgentsListHeader } from "@/modules/agents/ui/components/agents-list-header";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useAgentsFilter } from "@/modules/agents/hooks/use-agents-filters";
import type { SearchParams } from "nuqs";
import { loadSeachParamns } from "@/modules/agents/params";

interface Props{
  searchParams: Promise<SearchParams>
}
const page=async ({searchParams}: Props)=>{
    const session=await auth.api.getSession({
        headers:await headers()
      })
      if(!session){
        redirect("/sign-in")
      }
    const filters=await loadSeachParamns(searchParams)
    const queryClient=getQueryClient();
    void queryClient.prefetchQuery(trpc.agents.getMany.queryOptions({...filters}))
    return(
        <>
        <AgentsListHeader/>
        <HydrationBoundary state={dehydrate(queryClient)}>
            <Suspense fallback={ <LoadingState title="Loading Agents" description="This may take a few seconds"/>}>
            <ErrorBoundary fallback={ <ErrorState title="Error loading agents" description="Something went wrong"/>}>
        <AgentsView/>
        </ErrorBoundary>
        </Suspense>
        </HydrationBoundary>
        </>
    )
}
export default page