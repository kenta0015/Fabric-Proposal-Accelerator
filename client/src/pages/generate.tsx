import { useState, useEffect, useCallback } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Copy,
  Check,
  Sparkles,
  ArrowLeft,
  Save,
  AlignLeft,
  FileJson,
  Edit3,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { saveFlowState, loadFlowState, clearFlowState } from "@/lib/flowStore";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatValue, formatForDisplay } from "@/lib/formatUtils";
import {
  formatCandidates,
  formatComparison,
  formatReasons,
  formatChat,
  formatEmail,
  formatProposalMemo,
} from "@/lib/copyFormats";
import { ProposalSpecNote } from "@/components/ProposalSpecNote";
import { normalizeTag } from "@shared/tags";
import type {
  FabricProposalOutput,
  GenerateResponse,
  CustomerRequest,
  SearchResult,
  CandidateRef,
  Fabric,
} from "@shared/schema";

async function copyToClipboard(text: string): Promise<boolean> {
  const value = (text ?? "").toString();
  if (!value) return false;

  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      // Many browsers require secure context (HTTPS or localhost) for Clipboard API.
      const isSecure =
        typeof window === "undefined" ? false : Boolean((window as any).isSecureContext);
      if (isSecure) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    }
  } catch {
    // Fall through to legacy copy method.
  }

  try {
    if (typeof document === "undefined") return false;

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    textarea.style.zIndex = "-1";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function fabricToSearchResult(fabric: Fabric): SearchResult {
  return {
    supplier: fabric.supplier,
    supplier_sku: fabric.supplierSku,
    composition: fabric.composition,
    weight_gsm_range: fabric.weightGsmRange,
    width_cm_range: fabric.widthCmRange,
    finish_function: fabric.finishFunction,
    use_case: fabric.useCase,
    price_range: fabric.priceRange,
    lead_time_range: fabric.leadTimeRange,
    notes: fabric.notes,
    tags: fabric.tags || [],
    tag_note: fabric.tagNote || undefined,
  };
}

export default function GeneratePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [customerRequest, setCustomerRequest] = useState<CustomerRequest | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedCandidateRefs, setSelectedCandidateRefs] = useState<CandidateRef[]>([]);
  const [selectedFabricIds, setSelectedFabricIds] = useState<number[]>([]);
  const [useOverrideJson, setUseOverrideJson] = useState(false);

  const [structuredOutput, setStructuredOutput] = useState<FabricProposalOutput | null>(null);
  const [renderedText, setRenderedText] = useState("");
  const [editedText, setEditedText] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [copiedText, setCopiedText] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedSections, setCopiedSections] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  useEffect(() => {
    const state = loadFlowState();

    const hasOverrideData =
      state.useOverrideJson &&
      state.searchResults &&
      state.searchResults.length > 0 &&
      state.selectedCandidateRefs &&
      state.selectedCandidateRefs.length > 0;

    const hasCatalogData =
      !state.useOverrideJson && state.selectedFabricIds && state.selectedFabricIds.length > 0;

    if (!state.customerRequest || (!hasOverrideData && !hasCatalogData)) {
      toast({
        title: "データがありません",
        description: "先のステップを完了してください。",
        variant: "destructive",
      });
      setLocation("/new");
      return;
    }

    setCustomerRequest(state.customerRequest);
    setUseOverrideJson(state.useOverrideJson);

    if (state.useOverrideJson) {
      setSearchResults(state.searchResults);
      setSelectedCandidateRefs(state.selectedCandidateRefs);
    } else {
      setSelectedFabricIds(state.selectedFabricIds);
    }

    if (state.structuredOutput) {
      setStructuredOutput(state.structuredOutput);
    }
    if (state.renderedTextFinal) {
      setRenderedText(state.renderedTextFinal);
      setEditedText(state.renderedTextFinal);
    }

    setIsInitialized(true);
  }, [setLocation, toast]);

  const updateStructuredOutput = useCallback((next: FabricProposalOutput) => {
    setStructuredOutput(next);
    saveFlowState({ structuredOutput: next });
  }, []);

  const { data: fetchedFabrics, isLoading: isFetchingFabrics } = useQuery<Fabric[]>({
    queryKey: ["/api/fabrics/by-ids", selectedFabricIds],
    queryFn: async () => {
      if (selectedFabricIds.length === 0) return [];
      const response = await apiRequest("POST", "/api/fabrics/by-ids", { ids: selectedFabricIds });
      const fabrics = (await response.json()) as Fabric[];
      return fabrics;
    },
    enabled: isInitialized && !useOverrideJson && selectedFabricIds.length > 0,
  });

  const getSearchResultsForGeneration = useCallback((): SearchResult[] => {
    if (useOverrideJson) {
      // selectedCandidateRefsの順序に従ってフィルタリング
      return selectedCandidateRefs
        .map((ref) =>
          searchResults.find(
            (sr) => sr.supplier === ref.supplier && sr.supplier_sku === ref.supplier_sku,
          ),
        )
        .filter((sr): sr is SearchResult => sr !== undefined);
    }
    // selectedFabricIdsの順序に従って並び替え
    if (!fetchedFabrics || fetchedFabrics.length === 0) return [];
    const fabricMap = new Map(fetchedFabrics.map((f) => [f.id, f]));
    const orderedResults = selectedFabricIds
      .map((id) => fabricMap.get(id))
      .filter((f): f is Fabric => f !== undefined)
      .map(fabricToSearchResult);
    return orderedResults;
  }, [useOverrideJson, searchResults, selectedCandidateRefs, fetchedFabrics, selectedFabricIds]);

  const generateMutation = useMutation({
    mutationFn: async ({ bypassCache }: { bypassCache: boolean }) => {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:mutationFn:entry',message:'Generate mutation called',data:{bypassCache},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      const resultsForGeneration = getSearchResultsForGeneration();
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:mutationFn:after-getResults',message:'Results for generation',data:{resultsCount:resultsForGeneration.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      if (resultsForGeneration.length === 0) {
        throw new Error("No fabrics selected for generation");
      }
      if (!customerRequest) {
        throw new Error("Missing customer request");
      }

      const input: any = {
        customer_request: customerRequest,
        search_results: resultsForGeneration,
      };

      // IMPORTANT: Regenerate must bypass server cache for verification.
      if (bypassCache) {
        input.bypass_cache = true;
      }

      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:mutationFn:before-apiRequest',message:'About to call API',data:{inputKeys:Object.keys(input),bypassCache},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      const response = await apiRequest("POST", "/api/generate", input);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:mutationFn:after-apiRequest',message:'API request completed',data:{status:response.status,ok:response.ok},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      const responseData = (await response.json()) as GenerateResponse;
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:mutationFn:success',message:'Response parsed successfully',data:{hasOutput:!!responseData.structured_output},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      return responseData;
    },
    onSuccess: (data) => {
      setStructuredOutput(data.structured_output);
      setRenderedText(data.rendered_text);
      setEditedText(data.rendered_text);
      setUsedFallback(data.used_fallback || false);
      setGenerateError(null);

      const resultsToSave = getSearchResultsForGeneration();
      const refsToSave = resultsToSave.map((sr) => ({
        supplier: sr.supplier,
        supplier_sku: sr.supplier_sku,
      }));

      saveFlowState({
        structuredOutput: data.structured_output,
        renderedTextFinal: data.rendered_text,
        searchResults: resultsToSave,
        selectedCandidateRefs: refsToSave,
      });

      setSearchResults(resultsToSave);
      setSelectedCandidateRefs(refsToSave);

      toast({
        title: data.cached ? "キャッシュから取得しました" : "提案を生成しました",
        description: data.cached
          ? "同じ入力のキャッシュ結果を使用しています。"
          : data.used_fallback
            ? "LLMが利用できないためフォールバックテンプレートで生成しました。"
            : "生地提案の生成が完了しました。",
        variant: data.used_fallback ? "default" : "default",
      });
    },
    onError: (error: Error) => {
      console.log("Generate mutation error:", error);
      console.log("Error message:", error.message);
      let message = error.message;
      try {
        // エラーメッセージが "500: {...}" の形式の場合、JSON部分を抽出
        const jsonMatch = error.message.match(/\{.*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.error) {
            message = parsed.error;
            if (parsed.details) {
              message += `: ${parsed.details}`;
            }
          } else if (parsed.message) {
            message = parsed.message;
          }
        } else {
          // JSON形式でない場合、直接パースを試みる
          const parsed = JSON.parse(error.message);
          if (parsed.error) {
            message = parsed.error;
            if (parsed.details) {
              message += `: ${parsed.details}`;
            }
          }
        }
      } catch (e) {
        console.log("Failed to parse error message as JSON:", e);
        // パースに失敗した場合は元のメッセージを使用
      }
      console.log("Final error message:", message);
      setGenerateError(message);
      setUsedFallback(false);
      toast({
        title: "生成に失敗しました",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = useCallback(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'generate.tsx:handleGenerate',message:'Generate button clicked',data:{hasStructuredOutput:!!structuredOutput},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    // If we already have output, this is a Regenerate action.
    const bypassCache = Boolean(structuredOutput);
    setGenerateError(null);
    generateMutation.mutate({ bypassCache });
  }, [generateMutation, structuredOutput]);

  const handleSavePack = async () => {
    if (!structuredOutput || !customerRequest) {
      toast({
        title: "保存できません",
        description: "先に提案を生成してください。",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const packData = {
        customerRequest,
        searchResults,
        selectedCandidateRefs,
        structuredOutput,
        renderedTextFinal: editedText || renderedText,
      };

      const response = await apiRequest("POST", "/api/packs", packData);
      const pack = await response.json();

      queryClient.invalidateQueries({ queryKey: ["/api/packs"] });
      clearFlowState();

      toast({
        title: "保存しました",
        description: "提案パックを保存しました。",
      });

      setLocation(`/packs/${pack.id}`);
    } catch (error) {
      toast({
        title: "保存に失敗しました",
        description: error instanceof Error ? error.message : "パックを保存できませんでした。",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyText = useCallback(async () => {
    const textToCopy = editedText || renderedText;
    if (!textToCopy) return;

    const ok = await copyToClipboard(textToCopy);
    if (!ok) {
      toast({
        title: "コピーに失敗しました",
        description: "クリップボードが使えません。手動でコピーしてください。",
        variant: "destructive",
      });
      return;
    }

    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  }, [editedText, renderedText, toast]);

  const handleCopyJson = useCallback(async () => {
    if (!structuredOutput) return;

    const ok = await copyToClipboard(JSON.stringify(structuredOutput, null, 2));
    if (!ok) {
      toast({
        title: "コピーに失敗しました",
        description: "クリップボードが使えません。手動でコピーしてください。",
        variant: "destructive",
      });
      return;
    }

    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  }, [structuredOutput, toast]);

  const handleCopySection = useCallback(
    async (key: string, text: string) => {
      const ok = await copyToClipboard(text);
      if (!ok) {
        toast({
          title: "コピーに失敗しました",
          description: "Clipboard is not available in this environment. Please copy manually.",
          variant: "destructive",
        });
        return;
      }

      setCopiedSections((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setCopiedSections((prev) => ({ ...prev, [key]: false }));
      }, 2000);
    },
    [toast],
  );

  const handleTextChange = (newText: string) => {
    setEditedText(newText);
    saveFlowState({ renderedTextFinal: newText });
  };

  const isLoading = generateMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Link href="/select">
                <Button variant="ghost" size="icon" data-testid="button-back-select">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">提案を生成</h1>
                  <p className="text-xs text-muted-foreground">Step 3: 確認して保存</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleGenerate}
                disabled={isLoading}
                data-testid="button-generate"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {structuredOutput ? "再生成" : "生成"}
                  </>
                )}
              </Button>
              <Button
                onClick={handleSavePack}
                disabled={!structuredOutput || isSaving}
                data-testid="button-save-pack"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    パックを保存
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1800px] mx-auto px-4 md:px-6 lg:px-8 py-6">
        {!structuredOutput && !isLoading && !isFetchingFabrics && (
          <Card className="p-12 mb-6">
            <div className="flex flex-col items-center justify-center text-center">
              <Sparkles className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium mb-2">生成の準備ができました</h3>
              <p className="text-sm text-muted-foreground mb-6">
                選択した
                {useOverrideJson
                  ? selectedCandidateRefs.length
                  : fetchedFabrics?.length || selectedFabricIds.length}{" "}
                件の候補で提案を生成します
              </p>
              <Button
                onClick={handleGenerate}
                disabled={!useOverrideJson && (!fetchedFabrics || fetchedFabrics.length === 0)}
                data-testid="button-generate-initial"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                提案を生成
              </Button>
            </div>
          </Card>
        )}

        {isFetchingFabrics && (
          <Card className="p-12 mb-6">
            <div className="flex flex-col items-center justify-center text-center">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">生地を読み込み中...</h3>
              <p className="text-sm text-muted-foreground">選択した生地をカタログから取得しています</p>
            </div>
          </Card>
        )}

        {isLoading && (
          <Card className="p-12 mb-6">
            <div className="flex flex-col items-center justify-center text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <h3 className="text-lg font-medium mb-2">提案を生成中...</h3>
              <p className="text-sm text-muted-foreground">30〜60秒ほどかかります</p>
            </div>
          </Card>
        )}

        {generateError && !isLoading && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>生成に失敗しました</AlertTitle>
            <AlertDescription className="mt-2">
              <p className="mb-3">{generateError}</p>
              <Button
                onClick={handleGenerate}
                variant="outline"
                size="sm"
                data-testid="button-retry-generate"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                再試行
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {usedFallback && structuredOutput && !isLoading && (
          <Alert className="mb-6 border-yellow-500/50 bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertTitle className="text-yellow-800 dark:text-yellow-200">
              フォールバックテンプレートが使用されました
            </AlertTitle>
            <AlertDescription className="text-yellow-700 dark:text-yellow-300">
              AIモデルが利用できないためフォールバックテンプレートで生成しました。内容を確認のうえ必要に応じて編集してください。
            </AlertDescription>
          </Alert>
        )}

        {structuredOutput && !isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              {/* P3-2a / P3-2c: 不明・要確認の仕様と編集可能の注記 */}
              <ProposalSpecNote />
              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-card flex items-center justify-between">
                  <h2 className="font-medium">候補一覧</h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopySection("candidates", formatCandidates(structuredOutput))}
                    data-testid="button-copy-candidates-generate"
                  >
                    {copiedSections["candidates"] ? (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        コピーしました
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        コピー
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
                          {formatForDisplay(candidate.candidate.supplier, "supplier")} / {candidate.candidate.supplier_sku}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{formatValue(candidate.one_liner, "説明なし")}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-card flex items-center justify-between">
                  <h2 className="font-medium">比較表</h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopySection("comparison", formatComparison(structuredOutput))}
                    data-testid="button-copy-comparison-generate"
                  >
                    {copiedSections["comparison"] ? (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        コピーしました
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        コピー
                      </>
                    )}
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">候補</th>
                        <th className="text-left px-4 py-3 font-medium">用途一致</th>
                        <th className="text-left px-4 py-3 font-medium">差別化</th>
                        <th className="text-left px-4 py-3 font-medium">価格ポジション</th>
                        <th className="text-left px-4 py-3 font-medium">注意点</th>
                      </tr>
                    </thead>
                    <tbody>
                      {structuredOutput.comparison_table.map((row, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-4 py-3 font-mono text-xs">
                            {formatForDisplay(row.candidate.supplier, "supplier")} / {row.candidate.supplier_sku}
                          </td>
                          <td className="px-4 py-3">{formatValue(row.use_match)}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1 mb-1">
                              {row.differentiation.tags && row.differentiation.tags.length > 0 ? (
                                row.differentiation.tags.map((tag, j) => (
                                  <Badge key={j} variant="secondary" className="text-xs">
                                    {normalizeTag(formatValue(tag))}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-xs text-muted-foreground">タグなし（要追記）</span>
                              )}
                            </div>
                            {row.differentiation.note && (
                              <span className="text-xs text-muted-foreground">
                                {formatValue(row.differentiation.note)}
                              </span>
                            )}
                            {!row.differentiation.note && row.differentiation.tags && row.differentiation.tags.length === 0 && (
                              <span className="text-xs text-muted-foreground">要確認</span>
                            )}
                          </td>
                          <td className="px-4 py-3">{formatValue(row.price_position)}</td>
                          <td className="px-4 py-3">{formatValue(row.cautions)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-card flex items-center justify-between">
                  <h2 className="font-medium">提案理由（プレビュー）</h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopySection("reasons", formatReasons(structuredOutput))}
                    data-testid="button-copy-reasons-generate"
                  >
                    {copiedSections["reasons"] ? (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        コピーしました
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        コピー
                      </>
                    )}
                  </Button>
                </div>
                <div className="p-4 space-y-4">
                  {structuredOutput.proposal_reasons.map((reason, i) => (
                    <div key={i} className="p-3 border rounded-lg">
                      <div className="font-mono text-sm mb-2">
                        {formatForDisplay(reason.candidate.supplier, "supplier")} / {reason.candidate.supplier_sku}
                      </div>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>{formatValue(reason.use_match_line)}</li>
                        <li>{formatValue(reason.differentiation_line)}</li>
                        <li>{formatValue(reason.price_and_caution_line)}</li>
                      </ul>
                      {reason.needs_sample_check && reason.needs_sample_check.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {reason.needs_sample_check.map((item, j) => (
                            <Badge key={j} variant="outline" className="text-xs">
                              要確認: {item}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              {(structuredOutput.proposal_memo?.length ?? 0) > 0 && (
                <Card className="overflow-hidden">
                  <div className="p-4 border-b bg-card flex items-center justify-between">
                    <h2 className="font-medium">提案メモ（添付用・箇条書き）</h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleCopySection("proposal_memo", formatProposalMemo(structuredOutput))
                      }
                      data-testid="button-copy-proposal-memo-generate"
                    >
                      {copiedSections["proposal_memo"] ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          コピーしました
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1" />
                          コピー
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="p-4">
                    <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                      {(structuredOutput.proposal_memo || []).map((line, i) => (
                        <li key={i}>{line.startsWith("・") ? line : `・${line}`}</li>
                      ))}
                    </ul>
                  </div>
                </Card>
              )}

              <Card className="overflow-hidden">
                <Tabs defaultValue="text" className="w-full">
                  <div className="border-b bg-card px-4">
                    <div className="flex items-center justify-between">
                      <TabsList className="h-12 bg-transparent border-0 p-0">
                        <TabsTrigger
                          value="text"
                          className="data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4"
                          data-testid="tab-text-output"
                        >
                          <AlignLeft className="h-4 w-4 mr-2" />
                          テキスト出力
                        </TabsTrigger>
                        <TabsTrigger
                          value="json"
                          className="data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4"
                          data-testid="tab-structured-json"
                        >
                          <FileJson className="h-4 w-4 mr-2" />
                          JSON
                        </TabsTrigger>
                      </TabsList>
                    </div>
                  </div>

                  <TabsContent value="text" className="m-0">
                    <div className="relative p-4">
                      <div className="flex items-center gap-2 mb-4 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyText}
                          data-testid="button-copy-text"
                        >
                          {copiedText ? (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              コピーしました
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-1" />
                              全文コピー
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleCopySection("chat", formatChat(structuredOutput))
                          }
                          data-testid="button-copy-chat-generate"
                        >
                          {copiedSections["chat"] ? (
                            <Check className="h-4 w-4 mr-1" />
                          ) : (
                            <Copy className="h-4 w-4 mr-1" />
                          )}
                          チャット
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleCopySection("email", formatEmail(structuredOutput))
                          }
                          data-testid="button-copy-email-generate"
                        >
                          {copiedSections["email"] ? (
                            <Check className="h-4 w-4 mr-1" />
                          ) : (
                            <Copy className="h-4 w-4 mr-1" />
                          )}
                          メール
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditing(!isEditing)}
                          data-testid="button-toggle-edit"
                        >
                          <Edit3 className="h-4 w-4 mr-1" />
                          {isEditing ? "プレビュー" : "編集"}
                        </Button>
                      </div>
                      {isEditing ? (
                        <Textarea
                          value={editedText}
                          onChange={(e) => handleTextChange(e.target.value)}
                          className="min-h-[500px] font-sans text-sm"
                          data-testid="input-edit-text"
                        />
                      ) : (
                        <div
                          className="prose prose-sm dark:prose-invert max-w-none"
                          data-testid="text-rendered-output"
                        >
                          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed bg-transparent p-0 m-0">
                            {editedText || renderedText}
                          </pre>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="json" className="m-0">
                    <div className="relative p-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyJson}
                        className="mb-4"
                        data-testid="button-copy-json"
                      >
                        {copiedJson ? (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            コピーしました
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" />
                            JSONをコピー
                          </>
                        )}
                      </Button>
                      <pre
                        className="font-mono text-xs bg-muted/30 p-4 rounded-lg overflow-auto max-h-[600px]"
                        data-testid="text-json-output"
                      >
                        {JSON.stringify(structuredOutput, null, 2)}
                      </pre>
                    </div>
                  </TabsContent>
                </Tabs>
              </Card>
            </div>

            <Card className="p-6 overflow-hidden">
              <h3 className="font-medium mb-4">構造化フィールドを編集</h3>
              <div className="space-y-6 max-h-[600px] overflow-y-auto">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">
                    選択した候補
                  </h4>
                  {structuredOutput.selected_candidates.map((candidate, i) => (
                    <div key={i} className="p-3 border rounded-lg mb-2">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium bg-primary/10 px-2 py-1 rounded">
                          {candidate.set_role}
                        </span>
                        <span className="text-sm font-mono">
                          {formatForDisplay(candidate.candidate.supplier, "supplier")} / {candidate.candidate.supplier_sku}
                        </span>
                      </div>
                      <Input
                        value={candidate.one_liner}
                        onChange={(e) => {
                          const newCandidates = [...structuredOutput.selected_candidates];
                          newCandidates[i] = { ...newCandidates[i], one_liner: e.target.value };
                          updateStructuredOutput({
                            ...structuredOutput,
                            selected_candidates: newCandidates,
                          });
                        }}
                        placeholder="一行説明"
                        className="text-sm"
                        data-testid={`input-one-liner-${i}`}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">
                    Edit Proposal Reasons
                  </h4>
                  {structuredOutput.proposal_reasons.map((reason, i) => (
                    <div key={i} className="p-3 border rounded-lg mb-2">
                      <div className="text-sm font-mono mb-2">
                        {formatForDisplay(reason.candidate.supplier, "supplier")} / {reason.candidate.supplier_sku}
                      </div>

                      <Input
                        value={reason.use_match_line}
                        onChange={(e) => {
                          const nextReasons = [...structuredOutput.proposal_reasons];
                          nextReasons[i] = { ...nextReasons[i], use_match_line: e.target.value };
                          updateStructuredOutput({ ...structuredOutput, proposal_reasons: nextReasons });
                        }}
                        placeholder="用途一致の説明"
                        className="text-sm mb-2"
                        data-testid={`input-reason-use-${i}`}
                      />

                      <Input
                        value={reason.differentiation_line}
                        onChange={(e) => {
                          const nextReasons = [...structuredOutput.proposal_reasons];
                          nextReasons[i] = {
                            ...nextReasons[i],
                            differentiation_line: e.target.value,
                          };
                          updateStructuredOutput({ ...structuredOutput, proposal_reasons: nextReasons });
                        }}
                        placeholder="差別化の説明"
                        className="text-sm mb-2"
                        data-testid={`input-reason-diff-${i}`}
                      />

                      <Input
                        value={reason.price_and_caution_line}
                        onChange={(e) => {
                          const nextReasons = [...structuredOutput.proposal_reasons];
                          nextReasons[i] = {
                            ...nextReasons[i],
                            price_and_caution_line: e.target.value,
                          };
                          updateStructuredOutput({ ...structuredOutput, proposal_reasons: nextReasons });
                        }}
                        placeholder="価格・注意点の説明"
                        className="text-sm"
                        data-testid={`input-reason-price-${i}`}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">
                    チャット提案文
                  </h4>
                  {structuredOutput.chat_proposal.lines.map((line, i) => (
                    <Input
                      key={i}
                      value={line}
                      onChange={(e) => {
                        const newLines = [...structuredOutput.chat_proposal.lines];
                        newLines[i] = e.target.value;
                        updateStructuredOutput({
                          ...structuredOutput,
                          chat_proposal: { lines: newLines },
                        });
                      }}
                      placeholder={`行 ${i + 1}`}
                      className="text-sm mb-2"
                      data-testid={`input-chat-line-${i}`}
                    />
                  ))}
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">
                    提案メール（日本語）
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">
                        件名候補
                      </label>
                      {structuredOutput.proposal_email?.email_subject_candidates?.map(
                        (subject, i) => (
                          <Input
                            key={i}
                            value={subject}
                            onChange={(e) => {
                              const newSubjects = [
                                ...(structuredOutput.proposal_email?.email_subject_candidates || []),
                              ];
                              newSubjects[i] = e.target.value;
                              updateStructuredOutput({
                                ...structuredOutput,
                                proposal_email: {
                                  ...structuredOutput.proposal_email!,
                                  email_subject_candidates: newSubjects,
                                },
                              });
                            }}
                            placeholder={`件名候補 ${i + 1}`}
                            className="text-sm mb-2"
                            data-testid={`input-email-subject-${i}`}
                          />
                        ),
                      )}
                    </div>

                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">本文</label>
                      <Textarea
                        value={structuredOutput.proposal_email?.email_body || ""}
                        onChange={(e) => {
                          updateStructuredOutput({
                            ...structuredOutput,
                            proposal_email: {
                              ...structuredOutput.proposal_email!,
                              email_body: e.target.value,
                            },
                          });
                        }}
                        placeholder="メール本文（日本語）"
                        className="text-sm min-h-[150px]"
                        data-testid="input-email-body"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">次のアクション</label>
                      {structuredOutput.proposal_email?.email_next_actions?.map((action, i) => (
                        <Input
                          key={i}
                          value={action}
                          onChange={(e) => {
                            const newActions = [
                              ...(structuredOutput.proposal_email?.email_next_actions || []),
                            ];
                            newActions[i] = e.target.value;
                            updateStructuredOutput({
                              ...structuredOutput,
                              proposal_email: {
                                ...structuredOutput.proposal_email!,
                                email_next_actions: newActions,
                              },
                            });
                          }}
                          placeholder={`次のアクション ${i + 1}`}
                          className="text-sm mb-2"
                          data-testid={`input-email-action-${i}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

