import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowLeft, Copy, Check, Loader2, Calendar, Package } from "lucide-react";
import { normalizeTag } from "@shared/tags";
import type { ProposalPack, CustomerRequest, FabricProposalOutput } from "@shared/schema";

export default function PackDetailPage() {
  const [, params] = useRoute("/packs/:id");
  const packId = params?.id;

  const { data: pack, isLoading, error } = useQuery<ProposalPack>({
    queryKey: ["/api/packs", packId],
    enabled: !!packId,
  });

  const [copiedSections, setCopiedSections] = useState<Record<string, boolean>>({});

  const handleCopy = useCallback(async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedSections(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedSections(prev => ({ ...prev, [key]: false }));
    }, 2000);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !pack) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <h1 className="text-xl font-semibold">Pack not found</h1>
            </div>
          </div>
        </header>
        <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-12">
          <Card className="p-12 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
            <p className="text-muted-foreground">This proposal pack could not be found.</p>
            <Link href="/">
              <Button className="mt-6">Back to Dashboard</Button>
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const customerRequest = pack.customerRequest as CustomerRequest;
  const structuredOutput = pack.structuredOutput as FabricProposalOutput;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-dashboard">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Pack #{pack.id}</h1>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(pack.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6">
        <Card className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            {customerRequest?.item_use && (
              <Badge variant="secondary">Use: {customerRequest.item_use}</Badge>
            )}
            {customerRequest?.budget_range && (
              <Badge variant="secondary">Budget: {customerRequest.budget_range}</Badge>
            )}
            {customerRequest?.lead_time_need && (
              <Badge variant="secondary">Lead Time: {customerRequest.lead_time_need}</Badge>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b bg-card flex items-center justify-between">
            <h2 className="font-medium">Candidate Selection</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy("candidates", formatCandidates(structuredOutput))}
              data-testid="button-copy-candidates"
            >
              {copiedSections["candidates"] ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="p-4 space-y-3">
            {structuredOutput.selected_candidates.map((candidate, i) => (
              <div key={i} className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">
                    {candidate.set_role}
                  </Badge>
                  <span className="font-mono text-sm">
                    {candidate.candidate.supplier} / {candidate.candidate.supplier_sku}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{candidate.one_liner}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b bg-card flex items-center justify-between">
            <h2 className="font-medium">Comparison Table</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy("comparison", formatComparison(structuredOutput))}
              data-testid="button-copy-comparison"
            >
              {copiedSections["comparison"] ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Candidate</th>
                  <th className="text-left px-4 py-3 font-medium">Use Match</th>
                  <th className="text-left px-4 py-3 font-medium">Differentiation</th>
                  <th className="text-left px-4 py-3 font-medium">Price Position</th>
                  <th className="text-left px-4 py-3 font-medium">Cautions</th>
                </tr>
              </thead>
              <tbody>
                {structuredOutput.comparison_table.map((row, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-3 font-mono text-xs">
                      {row.candidate.supplier} / {row.candidate.supplier_sku}
                    </td>
                    <td className="px-4 py-3">{row.use_match}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 mb-1">
                        {row.differentiation.tags && row.differentiation.tags.length > 0 ? (
                          row.differentiation.tags.map((tag, j) => (
                            <Badge key={j} variant="secondary" className="text-xs">{normalizeTag(tag)}</Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">タグなし（要追記）</span>
                        )}
                      </div>
                      {row.differentiation.note && (
                        <span className="text-xs text-muted-foreground">{row.differentiation.note}</span>
                      )}
                      {!row.differentiation.note && row.differentiation.tags && row.differentiation.tags.length === 0 && (
                        <span className="text-xs text-muted-foreground">要確認</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{row.price_position}</td>
                    <td className="px-4 py-3">{row.cautions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b bg-card flex items-center justify-between">
            <h2 className="font-medium">Proposal Reasons</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy("reasons", formatReasons(structuredOutput))}
              data-testid="button-copy-reasons"
            >
              {copiedSections["reasons"] ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="p-4 space-y-4">
            {structuredOutput.proposal_reasons.map((reason, i) => (
              <div key={i} className="p-3 border rounded-lg">
                <div className="font-mono text-sm mb-2">
                  {reason.candidate.supplier} / {reason.candidate.supplier_sku}
                </div>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>{reason.use_match_line}</li>
                  <li>{reason.differentiation_line}</li>
                  <li>{reason.price_and_caution_line}</li>
                </ul>
                {reason.needs_sample_check && reason.needs_sample_check.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {reason.needs_sample_check.map((item, j) => (
                      <Badge key={j} variant="outline" className="text-xs">Check: {item}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b bg-card flex items-center justify-between">
            <h2 className="font-medium">Chat Proposal</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy("chat", structuredOutput.chat_proposal.lines.join("\n"))}
              data-testid="button-copy-chat"
            >
              {copiedSections["chat"] ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="p-4">
            <div className="space-y-1">
              {structuredOutput.chat_proposal.lines.map((line, i) => (
                <p key={i} className="text-sm">{line}</p>
              ))}
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b bg-card flex items-center justify-between">
            <h2 className="font-medium">Proposal Email</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy("email", formatEmail(structuredOutput))}
              data-testid="button-copy-email"
            >
              {copiedSections["email"] ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <div className="p-4 space-y-4">
            {structuredOutput.proposal_email && (
              <>
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Subject Candidates</h4>
                  <div className="space-y-1">
                    {structuredOutput.proposal_email.email_subject_candidates.map((subject, i) => (
                      <div key={i} className="p-2 bg-muted/30 rounded text-sm">{subject}</div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Email Body</h4>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed p-3 bg-muted/30 rounded" data-testid="text-email-body">
                    {structuredOutput.proposal_email.email_body}
                  </pre>
                </div>
                {structuredOutput.proposal_email.email_next_actions && structuredOutput.proposal_email.email_next_actions.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">Next Actions</h4>
                    <ul className="space-y-1">
                      {structuredOutput.proposal_email.email_next_actions.map((action, i) => (
                        <li key={i} className="text-sm flex items-center gap-2">
                          <span className="text-primary">-</span> {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}

function formatCandidates(output: FabricProposalOutput): string {
  return output.selected_candidates.map(c => 
    `[${c.set_role}] ${c.candidate.supplier}/${c.candidate.supplier_sku}: ${c.one_liner}`
  ).join("\n");
}

function formatComparison(output: FabricProposalOutput): string {
  return output.comparison_table.map(r => 
    `${r.candidate.supplier}/${r.candidate.supplier_sku} | ${r.use_match} | ${r.differentiation.tags.join(",")} | ${r.price_position} | ${r.cautions}`
  ).join("\n");
}

function formatReasons(output: FabricProposalOutput): string {
  return output.proposal_reasons.map(r => 
    `${r.candidate.supplier}/${r.candidate.supplier_sku}:\n- ${r.use_match_line}\n- ${r.differentiation_line}\n- ${r.price_and_caution_line}`
  ).join("\n\n");
}

function formatEmail(output: FabricProposalOutput): string {
  if (!output.proposal_email) return "";
  const lines: string[] = [];
  lines.push("件名候補:");
  for (const subject of output.proposal_email.email_subject_candidates) {
    lines.push(`  - ${subject}`);
  }
  lines.push("");
  lines.push("本文:");
  lines.push(output.proposal_email.email_body);
  if (output.proposal_email.email_next_actions && output.proposal_email.email_next_actions.length > 0) {
    lines.push("");
    lines.push("次のアクション:");
    for (const action of output.proposal_email.email_next_actions) {
      lines.push(`  - ${action}`);
    }
  }
  return lines.join("\n");
}
