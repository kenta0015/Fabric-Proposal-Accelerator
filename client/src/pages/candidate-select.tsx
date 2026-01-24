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
import { formatValue } from "@/lib/formatUtils";
import type { CandidateRef, SearchResult, Fabric } from "@shared/schema";

const PRICE_RANGES = ["Budget", "Mid-range", "Premium", "Luxury"];
const LEAD_TIME_RANGES = ["2-3 weeks", "3-4 weeks", "4-6 weeks", "6-8 weeks", "8-12 weeks"];
const SUPPLIERS = ["Supplier A", "Supplier B", "Supplier C"];
const USE_CASES = [
  "Casual wear",
  "Business casual",
  "Sportswear",
  "Outerwear",
  "Formal wear",
  "Loungewear",
  "Workwear",
  "Kids wear",
  "Uniforms",
  "Home textiles",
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
        const matchingUseCase = USE_CASES.find(uc => 
          itemUse.includes(uc.toLowerCase().split(" ")[0])
        );
        if (matchingUseCase) {
          setUseCaseFilter(matchingUseCase);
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
          title: "Maximum selection reached",
          description: "You can select up to 5 candidates.",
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
          title: "Maximum selection reached",
          description: "You can select up to 5 candidates.",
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
          title: "Not enough candidates",
          description: "Please select at least 3 candidates.",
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
          title: "Not enough candidates",
          description: "Please select at least 3 candidates.",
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
                  <h1 className="text-xl font-semibold tracking-tight">Select Candidates</h1>
                  <p className="text-xs text-muted-foreground">
                    Step 2: Choose 3-5 fabrics {useOverrideJson ? "(from JSON)" : "(from catalog)"}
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
                        {selectedCount} / 5 selected
                      </Badge>
                      {selectedCount < 3 && (
                        <Info className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-sm">
                      {selectedCount < 3 
                        ? `Select at least 3 candidates (currently ${selectedCount}). Maximum 5 candidates can be selected.`
                        : `Maximum 5 candidates can be selected. ${selectedCount === 5 ? "Maximum reached." : `${5 - selectedCount} more can be selected.`}`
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
                    Select {3 - selectedCount} more to continue
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  <>
                    Go to Comparison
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
              <h2 className="text-sm font-semibold">Selected Candidates ({selectedCount})</h2>
              <span className="text-xs text-muted-foreground">Reorder by importance using ↑↓ arrows</span>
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
                            <p>Move up</p>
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
                            <p>Move down</p>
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
                Showing {overrideResults.length} results from your uploaded JSON. Select 3-5 candidates.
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
                          <Badge variant="outline">{result.supplier}</Badge>
                          <span className="font-medium">{result.supplier_sku}</span>
                          {isSelected && (
                            <Badge variant="default" className="bg-primary">
                              Selected #{selectionIndex}
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Composition:</span>{" "}
                            <span>{formatValue(result.composition)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Weight:</span>{" "}
                            <span>{formatValue(result.weight_gsm_range)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Width:</span>{" "}
                            <span>{formatValue(result.width_cm_range)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Price:</span>{" "}
                            <span>{formatValue(result.price_range)}</span>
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
                      placeholder="Search SKU, composition, finish..."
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
                      <SelectValue placeholder="Use Case">
                        {useCaseFilter || "Use Case"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Use Cases</SelectItem>
                      {USE_CASES.map((uc) => (
                        <SelectItem key={uc} value={uc}>{uc}</SelectItem>
                      ))}
                      {/* 初期フィルタのuseCaseがUSE_CASESにない場合、追加で表示 */}
                      {useCaseFilter && !USE_CASES.includes(useCaseFilter) && (
                        <SelectItem key={useCaseFilter} value={useCaseFilter}>{useCaseFilter}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  
                  <Select value={priceRangeFilter || "all"} onValueChange={(v) => { setPriceRangeFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-price-range">
                      <SelectValue placeholder="Price">
                        {priceRangeFilter || "Price"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Prices</SelectItem>
                      {PRICE_RANGES.map((pr) => (
                        <SelectItem key={pr} value={pr}>{pr}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={leadTimeRangeFilter || "all"} onValueChange={(v) => { setLeadTimeRangeFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-lead-time-range">
                      <SelectValue placeholder="Lead Time">
                        {leadTimeRangeFilter || "Lead Time"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Lead Times</SelectItem>
                      {LEAD_TIME_RANGES.map((lt) => (
                        <SelectItem key={lt} value={lt}>{lt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={supplierFilter} onValueChange={(v) => { setSupplierFilter(v === "all" ? "" : v); setOffset(0); }}>
                    <SelectTrigger className="w-[130px]" data-testid="select-supplier">
                      <SelectValue placeholder="Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Suppliers</SelectItem>
                      {SUPPLIERS.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {(searchFilter || useCaseFilter || priceRangeFilter || leadTimeRangeFilter || supplierFilter || selectedTags.size > 0) && (
                    <Button variant="ghost" size="sm" onClick={handleClearFilters} data-testid="button-clear-filters">
                      Clear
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
                    {isLoading ? "Loading..." : `${total} fabrics found`}
                  </span>
                  {!isLoading && total > 0 && (
                    <span className="text-xs">
                      Select 3-5 candidates to proceed (maximum 5)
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
                    <span>Page {currentPage} of {totalPages}</span>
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
                <p className="text-muted-foreground">No fabrics found matching your filters.</p>
                <Button variant="ghost" onClick={handleClearFilters} className="mt-2">
                  Clear all filters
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
                            <Badge variant="outline">{fabric.supplier}</Badge>
                            <span className="font-medium">{fabric.supplierSku}</span>
                            <Badge variant="secondary">{fabric.priceRange}</Badge>
                            {isSelected && (
                              <Badge variant="default" className="bg-primary">
                                Selected #{selectionIndex}
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Composition:</span>{" "}
                              <span>{formatValue(fabric.composition)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Weight:</span>{" "}
                              <span>{formatValue(fabric.weightGsmRange)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Width:</span>{" "}
                              <span>{formatValue(fabric.widthCmRange)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Use:</span>{" "}
                              <span>{formatValue(fabric.useCase)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Lead:</span>{" "}
                              <span>{formatValue(fabric.leadTimeRange)}</span>
                            </div>
                          </div>
                          <div className="mt-2 text-sm text-muted-foreground">
                            <span className="font-medium">Finish:</span> {formatValue(fabric.finishFunction)}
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
