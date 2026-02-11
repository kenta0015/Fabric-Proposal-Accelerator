import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, ArrowLeft, ArrowRight, Search, Filter, Loader2, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Info, GripVertical } from "lucide-react";
import { saveFlowState, loadFlowState } from "@/lib/flowStore";
import { formatValue, formatForDisplay, normalizeWeightGsmRange, normalizeWidthCmRange, normalizeComposition } from "@/lib/formatUtils";
import {
  USE_CASE_LABELS,
  PRICE_RANGE_LABELS,
  LEAD_TIME_LABELS,
  SUPPLIER_LABELS,
} from "@shared/displayLabels";
import type { CandidateRef, SearchResult, Fabric } from "@shared/schema";

/** 用途（内部値=英語、表示=日本語） */
const USE_CASES: { value: string; label: string }[] = [
  { value: "Casual wear", label: USE_CASE_LABELS["Casual wear"] ?? "Casual wear" },
  { value: "Business casual", label: USE_CASE_LABELS["Business casual"] ?? "Business casual" },
  { value: "Sportswear", label: USE_CASE_LABELS["Sportswear"] ?? "Sportswear" },
  { value: "Outerwear", label: USE_CASE_LABELS["Outerwear"] ?? "Outerwear" },
  { value: "Formal wear", label: USE_CASE_LABELS["Formal wear"] ?? "Formal wear" },
  { value: "Loungewear", label: USE_CASE_LABELS["Loungewear"] ?? "Loungewear" },
  { value: "Workwear", label: USE_CASE_LABELS["Workwear"] ?? "Workwear" },
  { value: "Kids wear", label: USE_CASE_LABELS["Kids wear"] ?? "Kids wear" },
  { value: "Uniforms", label: USE_CASE_LABELS["Uniforms"] ?? "Uniforms" },
  { value: "Home textiles", label: USE_CASE_LABELS["Home textiles"] ?? "Home textiles" },
];

/** 価格帯（内部値=英語、表示=日本語） */
const PRICE_RANGES: { value: string; label: string }[] = [
  { value: "Budget", label: PRICE_RANGE_LABELS["Budget"] ?? "Budget" },
  { value: "Mid-range", label: PRICE_RANGE_LABELS["Mid-range"] ?? "Mid-range" },
  { value: "Premium", label: PRICE_RANGE_LABELS["Premium"] ?? "Premium" },
  { value: "Luxury", label: PRICE_RANGE_LABELS["Luxury"] ?? "Luxury" },
];

/** 納期（内部値=英語、表示=日本語） */
const LEAD_TIME_RANGES: { value: string; label: string }[] = [
  { value: "2-3 weeks", label: LEAD_TIME_LABELS["2-3 weeks"] ?? "2-3 weeks" },
  { value: "3-4 weeks", label: LEAD_TIME_LABELS["3-4 weeks"] ?? "3-4 weeks" },
  { value: "4-6 weeks", label: LEAD_TIME_LABELS["4-6 weeks"] ?? "4-6 weeks" },
  { value: "6-8 weeks", label: LEAD_TIME_LABELS["6-8 weeks"] ?? "6-8 weeks" },
  { value: "8-12 weeks", label: LEAD_TIME_LABELS["8-12 weeks"] ?? "8-12 weeks" },
];

/** サプライヤー（内部値=英語、表示=日本語） */
const SUPPLIERS: { value: string; label: string }[] = [
  { value: "Supplier A", label: SUPPLIER_LABELS["Supplier A"] ?? "Supplier A" },
  { value: "Supplier B", label: SUPPLIER_LABELS["Supplier B"] ?? "Supplier B" },
  { value: "Supplier C", label: SUPPLIER_LABELS["Supplier C"] ?? "Supplier C" },
];

const PAGE_SIZE = 15;
import { MAX_TAGS_PER_FABRIC, normalizeTag, TAG_DEFINITIONS, TAGS_BY_CATEGORY, type TagCategory } from "@shared/tags";

export default function CandidateSelectPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [searchFilter, setSearchFilter] = useState("");
  const [useCaseFilter, setUseCaseFilter] = useState("");
  const [priceRangeFilter, setPriceRangeFilter] = useState("");
  const [leadTimeRangeFilter, setLeadTimeRangeFilter] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set()); // P1-3a: 選択されたタグ（内部値）
  const [offset, setOffset] = useState(0);
  const [initialFiltersApplied, setInitialFiltersApplied] = useState(false);
  
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectedIdsOrder, setSelectedIdsOrder] = useState<number[]>([]); // 選択順序を保持
  const [useOverrideJson, setUseOverrideJson] = useState(false);
  const [overrideResults, setOverrideResults] = useState<SearchResult[]>([]);
  const [selectedOverrideRefs, setSelectedOverrideRefs] = useState<Set<string>>(new Set());
  const [selectedOverrideRefsOrder, setSelectedOverrideRefsOrder] = useState<string[]>([]); // 選択順序を保持

  useEffect(() => {
    const state = loadFlowState();
    
    if (state.useOverrideJson && state.searchResults && state.searchResults.length > 0) {
      setUseOverrideJson(true);
      setOverrideResults(state.searchResults);
      if (state.selectedCandidateRefs && state.selectedCandidateRefs.length > 0) {
        const refs = state.selectedCandidateRefs.map(r => `${r.supplier}|${r.supplier_sku}`);
        setSelectedOverrideRefs(new Set(refs));
        setSelectedOverrideRefsOrder(refs); // 選択順序を復元
      }
    } else {
      if (state.selectedFabricIds && state.selectedFabricIds.length > 0) {
        setSelectedIds(new Set(state.selectedFabricIds));
        setSelectedIdsOrder([...state.selectedFabricIds]); // 選択順序を復元
      }
      
      // 初期フィルタを flowStore から読み込んで反映
      if (state.initialFilters && !initialFiltersApplied) {
        if (state.initialFilters.useCase) {
          setUseCaseFilter(state.initialFilters.useCase);
        }
        if (state.initialFilters.priceRange) {
          setPriceRangeFilter(state.initialFilters.priceRange);
        }
        if (state.initialFilters.leadTimeRange) {
          setLeadTimeRangeFilter(state.initialFilters.leadTimeRange);
        }
        // P1-3c: タグ絞り込みの状態を復元
        if (state.initialFilters.tags && Array.isArray(state.initialFilters.tags)) {
          setSelectedTags(new Set(state.initialFilters.tags));
        }
        setInitialFiltersApplied(true);
      } else if (state.customerRequest && !initialFiltersApplied) {
        // フォールバック: 初期フィルタがない場合は従来の方法で useCase を設定
        const itemUse = state.customerRequest.item_use?.toLowerCase() || "";
        const matchingUseCase = USE_CASES.find((uc) =>
          itemUse.includes(uc.value.toLowerCase().split(" ")[0]),
        );
        if (matchingUseCase) {
          setUseCaseFilter(matchingUseCase.value);
        }
        setInitialFiltersApplied(true);
      }
    }
  }, [initialFiltersApplied]);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (searchFilter) params.set("q", searchFilter);
    if (useCaseFilter) params.set("useCase", useCaseFilter);
    if (priceRangeFilter) params.set("priceRange", priceRangeFilter);
    if (leadTimeRangeFilter) params.set("leadTimeRange", leadTimeRangeFilter);
    if (supplierFilter) params.set("supplier", supplierFilter);
    // P1-3b: 選択タグを検索APIの tags パラメータに渡す
    if (selectedTags.size > 0) {
      params.set("tags", Array.from(selectedTags).join(","));
    }
    params.set("limit", String(PAGE_SIZE));
    params.set("offset", String(offset));
    return params.toString();
  };

  const { data: fabricsData, isLoading, isFetching } = useQuery<{ items: Fabric[]; total: number }>({
    queryKey: ["/api/fabrics", searchFilter, useCaseFilter, priceRangeFilter, leadTimeRangeFilter, supplierFilter, Array.from(selectedTags).sort().join(","), offset], // P1-3b: selectedTagsをクエリキーに追加
    queryFn: async () => {
      const response = await fetch(`/api/fabrics?${buildQueryString()}`);
      if (!response.ok) throw new Error("Failed to fetch fabrics");
      return response.json();
    },
    enabled: !useOverrideJson && initialFiltersApplied, // 初期フィルタが設定されるまで検索を無効化
  });

  const fabrics = fabricsData?.items || [];
  const total = fabricsData?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  const toggleFabricSelection = (id: number) => {
    const newSelected = new Set(selectedIds);
    let newOrder = [...selectedIdsOrder];
    
    if (newSelected.has(id)) {
      newSelected.delete(id);
      newOrder = newOrder.filter(selectedId => selectedId !== id);
    } else {
      if (newSelected.size >= 5) {
        toast({
          title: "最大選択数に達しました",
          description: "候補は最大5件まで選択できます。",
          variant: "destructive",
        });
        return;
      }
      newSelected.add(id);
      newOrder.push(id);
    }
    setSelectedIds(newSelected);
    setSelectedIdsOrder(newOrder);
  };

  const toggleOverrideSelection = (key: string) => {
    const newSelected = new Set(selectedOverrideRefs);
    let newOrder = [...selectedOverrideRefsOrder];
    
    if (newSelected.has(key)) {
      newSelected.delete(key);
      newOrder = newOrder.filter(selectedKey => selectedKey !== key);
    } else {
      if (newSelected.size >= 5) {
        toast({
          title: "最大選択数に達しました",
          description: "候補は最大5件まで選択できます。",
          variant: "destructive",
        });
        return;
      }
      newSelected.add(key);
      newOrder.push(key);
    }
    setSelectedOverrideRefs(newSelected);
    setSelectedOverrideRefsOrder(newOrder);
  };

  const handleContinue = () => {
    if (useOverrideJson) {
      if (selectedOverrideRefs.size < 3) {
        toast({
          title: "候補が不足しています",
          description: "3件以上選択してください。",
          variant: "destructive",
        });
        return;
      }

      // 並び替え順序を保持してCandidateRefを作成
      const candidateRefs: CandidateRef[] = selectedOverrideRefsOrder.map(key => {
        const [supplier, supplier_sku] = key.split("|");
        return { supplier, supplier_sku };
      });

      // 並び替え順序を保持して保存
      saveFlowState({ 
        selectedCandidateRefs: candidateRefs,
        selectedFabricIds: [],
      });
    } else {
      if (selectedIds.size < 3) {
        toast({
          title: "候補が不足しています",
          description: "3件以上選択してください。",
          variant: "destructive",
        });
        return;
      }

      // selectedIdsOrderとselectedIdsの整合性を確認
      // selectedIdsOrderに含まれるIDのみを保存（並び替え順序を保持）
      const validOrderedIds = selectedIdsOrder.filter(id => selectedIds.has(id));
      
      // もしselectedIdsOrderに含まれていないIDがあれば追加（念のため）
      const missingIds = Array.from(selectedIds).filter(id => !selectedIdsOrder.includes(id));
      const finalOrderedIds = [...validOrderedIds, ...missingIds];

      // 並び替え順序を保持して保存
      saveFlowState({
        selectedFabricIds: finalOrderedIds, // 並び替え順序を保持
        selectedCandidateRefs: [],
      });
    }
    
    setLocation("/generate");
  };

  const handlePrevPage = () => {
    if (offset > 0) {
      setOffset(Math.max(0, offset - PAGE_SIZE));
    }
  };

  const handleNextPage = () => {
    if (offset + PAGE_SIZE < total) {
      setOffset(offset + PAGE_SIZE);
    }
  };

  const handleClearFilters = () => {
    setSearchFilter("");
    setUseCaseFilter("");
    setPriceRangeFilter("");
    setLeadTimeRangeFilter("");
    setSupplierFilter("");
    setSelectedTags(new Set()); // P1-3a: タグフィルタもクリア
    setOffset(0);
  };

  // P1-3a: タグの選択/解除
  const toggleTag = (tagValue: string) => {
    const newSelected = new Set(selectedTags);
    if (newSelected.has(tagValue)) {
      newSelected.delete(tagValue);
    } else {
      newSelected.add(tagValue);
    }
    setSelectedTags(newSelected);
    setOffset(0); // ページをリセット
    
    // P1-3c: タグ絞り込みの状態をflowStoreに保存
    const currentState = loadFlowState();
    saveFlowState({
      initialFilters: {
        ...currentState.initialFilters,
        tags: Array.from(newSelected),
      },
    });
  };

  // P1-3c: タグ以外のフィルタ変更時もflowStoreに保存
  useEffect(() => {
    if (initialFiltersApplied) {
      const currentState = loadFlowState();
      saveFlowState({
        initialFilters: {
          ...currentState.initialFilters,
          useCase: useCaseFilter || undefined,
          priceRange: priceRangeFilter || undefined,
          leadTimeRange: leadTimeRangeFilter || undefined,
          tags: selectedTags.size > 0 ? Array.from(selectedTags) : undefined,
        },
      });
    }
  }, [useCaseFilter, priceRangeFilter, leadTimeRangeFilter, selectedTags, initialFiltersApplied]);

  // 選択済み候補の並び替え関数
  const moveSelectedUp = (index: number) => {
    if (index === 0) return;
    
    if (useOverrideJson) {
      const newOrder = [...selectedOverrideRefsOrder];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      setSelectedOverrideRefsOrder(newOrder);
    } else {
      const newOrder = [...selectedIdsOrder];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      setSelectedIdsOrder(newOrder);
    }
  };

  const moveSelectedDown = (index: number) => {
    if (useOverrideJson) {
      if (index === selectedOverrideRefsOrder.length - 1) return;
      const newOrder = [...selectedOverrideRefsOrder];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      setSelectedOverrideRefsOrder(newOrder);
    } else {
      if (index === selectedIdsOrder.length - 1) return;
      const newOrder = [...selectedIdsOrder];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      setSelectedIdsOrder(newOrder);
    }
  };

  // 選択済み候補のデータを取得（並び替え順で）
  const getSelectedFabrics = () => {
    if (useOverrideJson) {
      return selectedOverrideRefsOrder.map(key => {
        const [supplier, supplier_sku] = key.split("|");
        return overrideResults.find(r => r.supplier === supplier && r.supplier_sku === supplier_sku);
      }).filter(Boolean) as SearchResult[];
    } else {
      const fabricsList = fabricsData?.items || [];
      return selectedIdsOrder.map(id => fabricsList.find(f => f.id === id)).filter(Boolean) as Fabric[];
    }
  };

  const selectedCount = useOverrideJson ? selectedOverrideRefs.size : selectedIds.size;
  const selectedItems = selectedCount > 0 ? getSelectedFabrics() : [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Link href="/new">
                <Button variant="ghost" size="icon" data-testid="button-back-request">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">候補を選択</h1>
                  <p className="text-xs text-muted-foreground">
                    Step 2: 3〜5点の生地を選択 {useOverrideJson ? "（JSONから）" : "（カタログから）"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={selectedCount >= 3 ? "default" : "secondary"} 
                        className={selectedCount >= 3 ? "bg-primary text-primary-foreground" : ""}
                        data-testid="badge-selected-count"
                      >
                        {selectedCount} / 5 選択中
                      </Badge>
                      {selectedCount < 3 && (
                        <Info className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-sm">
                      {selectedCount < 3 
                        ? `3件以上選択してください（現在${selectedCount}件）。最大5件まで選択できます。`
                        : `最大5件まで選択できます。${selectedCount === 5 ? "上限に達しています。" : `あと${5 - selectedCount}件選べます。`}`
                      }
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button 
                onClick={handleContinue} 
                disabled={selectedCount < 3}
                size="lg"
                className={selectedCount >= 3 ? "bg-primary hover:bg-primary/90" : ""}
                data-testid="button-go-to-comparison"
              >
                {selectedCount < 3 ? (
                  <>
                    あと{3 - selectedCount}件選択して続ける
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  <>
                    比較へ進む
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 選択済み候補の並び替えセクション */}
      {selectedCount > 0 && (
        <div className="border-b bg-muted/30 sticky top-[73px] z-40">
          <div className="max-w-[1400px] mx-auto px-4 md:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-2 mb-3">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">選択済み候補 ({selectedCount})</h2>
              <span className="text-xs text-muted-foreground">↑↓で優先順を変更</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedItems.map((item, index) => {
                const isFabric = !useOverrideJson;
                const supplier = isFabric ? (item as Fabric).supplier : (item as SearchResult).supplier;
                const sku = isFabric ? (item as Fabric).supplierSku : (item as SearchResult).supplier_sku;
                const priceRange = isFabric ? (item as Fabric).priceRange : (item as SearchResult).price_range;
                
                return (
                  <Card
                    key={isFabric ? (item as Fabric).id : `${supplier}|${sku}`}
                    className="p-3 flex items-center gap-2 bg-card border-2 border-primary/20 hover:border-primary/40 transition-colors"
                  >
                    <Badge variant="default" className="text-xs bg-primary text-primary-foreground min-w-[2rem] text-center">
                      #{index + 1}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">{supplier}</span>
                        <span className="text-sm text-muted-foreground">{sku}</span>
                        {priceRange && (
                          <Badge variant="secondary" className="text-xs">{priceRange}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSelectedUp(index);
                              }}
                              disabled={index === 0}
                              data-testid={`button-move-up-${index}`}
                            >
                              <ChevronUp className="h-3 w-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>上へ</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSelectedDown(index);
                              }}
                              disabled={index === selectedItems.length - 1}
                              data-testid={`button-move-down-${index}`}
                            >
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>下へ</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1400px] mx-auto px-4 md:px-6 lg:px-8 py-6">
        {useOverrideJson ? (
          <div className="space-y-4">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">
                アップロードしたJSONから{overrideResults.length}件表示中。3〜5件選択してください。
              </p>
            </Card>
            <div className="grid grid-cols-1 gap-3">
              {overrideResults.map((result) => {
                const key = `${result.supplier}|${result.supplier_sku}`;
                const isSelected = selectedOverrideRefs.has(key);
                const selectionIndex = isSelected ? selectedOverrideRefsOrder.indexOf(key) + 1 : null;
                
                return (
                  <Card
                    key={key}
                    className={`p-4 cursor-pointer transition-all ${
                      isSelected ? "ring-2 ring-primary bg-primary/5" : "hover-elevate"
                    }`}
                    onClick={() => toggleOverrideSelection(key)}
                    data-testid={`card-candidate-${result.supplier_sku}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <Checkbox
                          checked={isSelected}
                          className="mt-1"
                          data-testid={`checkbox-${result.supplier_sku}`}
                        />
                        {isSelected && selectionIndex && (
                          <Badge 
                            variant="default" 
                            className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary"
                          >
                            {selectionIndex}
                          </Badge>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge variant="outline">{formatForDisplay(result.supplier, "supplier")}</Badge>
                          <span className="font-medium">{result.supplier_sku}</span>
                          {isSelected && (
                            <Badge variant="default" className="bg-primary">
                              選択 #{selectionIndex}
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">素材:</span>{" "}
                            <span>{normalizeComposition(result.composition)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">平米重量:</span>{" "}
                            <span>{normalizeWeightGsmRange(result.weight_gsm_range)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">幅:</span>{" "}
                            <span>{normalizeWidthCmRange(result.width_cm_range)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">価格帯:</span>{" "}
                            <span>{formatForDisplay(result.price_range, "price_range")}</span>
                          </div>
                        </div>
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {result.tags.slice(0, MAX_TAGS_PER_FABRIC).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {normalizeTag(tag)}
                            </Badge>
                          ))}
                          {result.tags.length > MAX_TAGS_PER_FABRIC && (
                            <Badge variant="secondary" className="text-xs">
                              +{result.tags.length - MAX_TAGS_PER_FABRIC}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="SKU・素材・仕上げで検索..."
                      value={searchFilter}
                      onChange={(e) => {
                        setSearchFilter(e.target.value);
                        setOffset(0);
                      }}
                      className="pl-10"
                      data-testid="input-search"
                    />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Select value={useCaseFilter || "all"} onValueChange={(v) => { setUseCaseFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[140px]" data-testid="select-use-case">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="用途">
                        {useCaseFilter ? (USE_CASES.find((uc) => uc.value === useCaseFilter)?.label ?? useCaseFilter) : "用途"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {USE_CASES.map((uc) => (
                        <SelectItem key={uc.value} value={uc.value}>{uc.label}</SelectItem>
                      ))}
                      {/* 初期フィルタのuseCaseがUSE_CASESにない場合、追加で表示 */}
                      {useCaseFilter && !USE_CASES.some((uc) => uc.value === useCaseFilter) && (
                        <SelectItem key={useCaseFilter} value={useCaseFilter}>{useCaseFilter}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  
                  <Select value={priceRangeFilter || "all"} onValueChange={(v) => { setPriceRangeFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-price-range">
                      <SelectValue placeholder="価格帯">
                        {priceRangeFilter ? (PRICE_RANGES.find((pr) => pr.value === priceRangeFilter)?.label ?? priceRangeFilter) : "価格帯"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {PRICE_RANGES.map((pr) => (
                        <SelectItem key={pr.value} value={pr.value}>{pr.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={leadTimeRangeFilter || "all"} onValueChange={(v) => { setLeadTimeRangeFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-lead-time-range">
                      <SelectValue placeholder="納期">
                        {leadTimeRangeFilter ? (LEAD_TIME_RANGES.find((lt) => lt.value === leadTimeRangeFilter)?.label ?? leadTimeRangeFilter) : "納期"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {LEAD_TIME_RANGES.map((lt) => (
                        <SelectItem key={lt.value} value={lt.value}>{lt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={supplierFilter} onValueChange={(v) => { setSupplierFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-supplier">
                      <SelectValue placeholder="サプライヤー">
                        {supplierFilter ? (SUPPLIERS.find((s) => s.value === supplierFilter)?.label ?? supplierFilter) : "サプライヤー"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {SUPPLIERS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {(searchFilter || useCaseFilter || priceRangeFilter || leadTimeRangeFilter || supplierFilter || selectedTags.size > 0) && (
                    <Button variant="ghost" size="sm" onClick={handleClearFilters} data-testid="button-clear-filters">
                      クリア
                    </Button>
                  )}
                </div>
              </div>
              
              {/* P1-3a: タグ絞り込みUI */}
              <div className="mt-4 border-t pt-4">
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        <Filter className="h-4 w-4" />
                        <span>タグで絞り込み</span>
                        {selectedTags.size > 0 && (
                          <Badge variant="secondary" className="ml-2">
                            {selectedTags.size}
                          </Badge>
                        )}
                      </span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3">
                    <div className="space-y-4">
                      {(Object.keys(TAGS_BY_CATEGORY) as TagCategory[]).map((category) => {
                        const categoryTags = TAGS_BY_CATEGORY[category];
                        if (categoryTags.length === 0) return null;
                        
                        return (
                          <div key={category} className="space-y-2">
                            <div className="text-sm font-medium text-muted-foreground">{category}</div>
                            <div className="flex flex-wrap gap-2">
                              {categoryTags.map((tag) => {
                                const isSelected = selectedTags.has(tag.value);
                                return (
                                  <div
                                    key={tag.value}
                                    className="flex items-center space-x-2 cursor-pointer"
                                    onClick={() => toggleTag(tag.value)}
                                  >
                                    <Checkbox
                                      checked={isSelected}
                                      onCheckedChange={() => toggleTag(tag.value)}
                                      id={`tag-${tag.value}`}
                                    />
                                    <label
                                      htmlFor={`tag-${tag.value}`}
                                      className="text-sm cursor-pointer select-none"
                                    >
                                      {tag.label}
                                    </label>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                {selectedTags.size > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs">選択中のタグ:</span>
                    {Array.from(selectedTags).map((tagValue) => {
                      const tag = TAG_DEFINITIONS.find(t => t.value === tagValue);
                      return tag ? (
                        <Badge
                          key={tagValue}
                          variant="secondary"
                          className="text-xs cursor-pointer"
                          onClick={() => toggleTag(tagValue)}
                        >
                          {tag.label} ×
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span data-testid="text-result-count">
                    {isLoading ? "読み込み中..." : `${total}件の生地が見つかりました`}
                  </span>
                  {!isLoading && total > 0 && (
                    <span className="text-xs">
                      3〜5件を選択して次へ（最大5件）
                    </span>
                  )}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handlePrevPage}
                      disabled={offset === 0 || isFetching}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span>ページ {currentPage} / {totalPages}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleNextPage}
                      disabled={offset + PAGE_SIZE >= total || isFetching}
                      data-testid="button-next-page"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : fabrics.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">条件に一致する生地が見つかりませんでした。</p>
                <Button variant="ghost" onClick={handleClearFilters} className="mt-2">
                  フィルタをクリア
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {fabrics.map((fabric) => {
                  const isSelected = selectedIds.has(fabric.id);
                  const selectionIndex = isSelected ? selectedIdsOrder.indexOf(fabric.id) + 1 : null;
                  
                  return (
                    <Card
                      key={fabric.id}
                      className={`p-4 cursor-pointer transition-all ${
                        isSelected ? "ring-2 ring-primary bg-primary/5" : "hover-elevate"
                      }`}
                      onClick={() => toggleFabricSelection(fabric.id)}
                      data-testid={`card-fabric-${fabric.id}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <Checkbox
                            checked={isSelected}
                            className="mt-1"
                            data-testid={`checkbox-fabric-${fabric.id}`}
                          />
                          {isSelected && selectionIndex && (
                            <Badge 
                              variant="default" 
                              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary"
                            >
                              {selectionIndex}
                            </Badge>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge variant="outline">{formatForDisplay(fabric.supplier, "supplier")}</Badge>
                            <span className="font-medium">{fabric.supplierSku}</span>
                            <Badge variant="secondary">{formatForDisplay(fabric.priceRange, "price_range")}</Badge>
                            {isSelected && (
                              <Badge variant="default" className="bg-primary">
                                選択 #{selectionIndex}
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">素材:</span>{" "}
                              <span>{normalizeComposition(fabric.composition)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">平米重量:</span>{" "}
                              <span>{normalizeWeightGsmRange(fabric.weightGsmRange)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">幅:</span>{" "}
                              <span>{normalizeWidthCmRange(fabric.widthCmRange)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">用途:</span>{" "}
                              <span>{formatForDisplay(fabric.useCase, "use_case")}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">納期:</span>{" "}
                              <span>{formatForDisplay(fabric.leadTimeRange, "lead_time_range")}</span>
                            </div>
                          </div>
                          <div className="mt-2 text-sm text-muted-foreground">
                            <span className="font-medium">仕上げ:</span> {formatValue(fabric.finishFunction)}
                          </div>
                          {fabric.tags && fabric.tags.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {fabric.tags.slice(0, MAX_TAGS_PER_FABRIC).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {normalizeTag(tag)}
                                </Badge>
                              ))}
                              {fabric.tags.length > MAX_TAGS_PER_FABRIC && (
                                <Badge variant="secondary" className="text-xs">
                                  +{fabric.tags.length - MAX_TAGS_PER_FABRIC}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
