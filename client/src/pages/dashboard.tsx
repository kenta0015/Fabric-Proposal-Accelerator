import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Plus, Package, Calendar, Tag, DollarSign, Loader2 } from "lucide-react";
import { clearFlowState } from "@/lib/flowStore";
import type { ProposalPack, CustomerRequest } from "@shared/schema";

export default function Dashboard() {
  const { data: packs, isLoading } = useQuery<ProposalPack[]>({
    queryKey: ["/api/packs"],
  });

  const handleNewProposal = () => {
    clearFlowState();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Fabric Proposal Assistant</h1>
                <p className="text-xs text-muted-foreground">Internal sales tool</p>
              </div>
            </div>
            <Link href="/new" onClick={handleNewProposal}>
              <Button data-testid="button-new-proposal">
                <Plus className="h-4 w-4 mr-2" />
                New Proposal
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h2 className="text-lg font-medium">Proposal Packs</h2>
          <p className="text-sm text-muted-foreground">Your saved fabric proposals</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : packs && packs.length > 0 ? (
          <div className="grid gap-4">
            {packs.map((pack) => {
              const customerRequest = pack.customerRequest as CustomerRequest;
              return (
                <Link key={pack.id} href={`/packs/${pack.id}`}>
                  <Card 
                    className="p-4 hover-elevate cursor-pointer transition-all"
                    data-testid={`card-pack-${pack.id}`}
                  >
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-muted">
                          <Package className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">Pack #{pack.id}</span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(pack.createdAt).toLocaleDateString()}</span>
                            </div>
                            {customerRequest?.item_use && (
                              <div className="flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                <span>{customerRequest.item_use}</span>
                              </div>
                            )}
                            {customerRequest?.budget_range && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                <span>{customerRequest.budget_range}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card className="p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <Package className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium mb-2">No proposal packs yet</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Create your first fabric proposal to get started
              </p>
              <Link href="/new" onClick={handleNewProposal}>
                <Button data-testid="button-new-proposal-empty">
                  <Plus className="h-4 w-4 mr-2" />
                  New Proposal
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
