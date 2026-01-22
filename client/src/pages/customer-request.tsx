import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, ArrowRight, ArrowLeft, Upload, ChevronDown, ChevronUp, FileJson } from "lucide-react";
import { saveFlowState, loadFlowState, type InitialFilters } from "@/lib/flowStore";
import { SearchResultSchema, type SearchResult, type CustomerRequest } from "@shared/schema";
import { Link } from "wouter";

const formSchema = z.object({
  brand_image: z.string().min(1, "Brand image is required"),
  item_use: z.string().min(1, "Item use is required"),
  budget_range: z.string().min(1, "Budget range is required"),
  priorities: z.string().min(1, "At least one priority is required"),
  ng_conditions: z.string(),
  lead_time_need: z.string().min(1, "Lead time need is required"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// マッピング関数：Customer Request の入力値を検索フィルタに変換
function mapToInitialFilters(values: FormValues): InitialFilters {
  const filters: InitialFilters = {};

  // 用途 → useCase（データベースの値にマッピング）
  // データベースの値: "Casual wear", "Business casual", "Sportswear", "Outerwear", 
  // "Formal wear", "Loungewear", "Workwear", "Kids wear", "Uniforms", "Home textiles"
  if (values.item_use) {
    const itemUseLower = values.item_use.toLowerCase();
    // 一般的な用途名をデータベースの値にマッピング
    if (itemUseLower.includes("jacket") || itemUseLower.includes("coat") || itemUseLower.includes("アウター") || itemUseLower.includes("outer")) {
      filters.useCase = "Outerwear";
    } else if (itemUseLower.includes("shirt") || itemUseLower.includes("シャツ") || itemUseLower.includes("blouse")) {
      filters.useCase = "Casual wear";
    } else if (itemUseLower.includes("dress") || itemUseLower.includes("ドレス")) {
      filters.useCase = "Formal wear";
    } else if (itemUseLower.includes("sport") || itemUseLower.includes("スポーツ") || itemUseLower.includes("active")) {
      filters.useCase = "Sportswear";
    } else if (itemUseLower.includes("pajama") || itemUseLower.includes("パジャマ") || itemUseLower.includes("lounge")) {
      filters.useCase = "Loungewear";
    } else if (itemUseLower.includes("work") || itemUseLower.includes("作業") || itemUseLower.includes("uniform")) {
      filters.useCase = "Workwear";
    } else if (itemUseLower.includes("kid") || itemUseLower.includes("子供") || itemUseLower.includes("child")) {
      filters.useCase = "Kids wear";
    } else if (itemUseLower.includes("home") || itemUseLower.includes("ホーム") || itemUseLower.includes("textile")) {
      filters.useCase = "Home textiles";
    } else {
      // マッピングできない場合は、そのまま使用（部分一致検索で探す）
      filters.useCase = values.item_use;
    }
  }

  // 予算 → priceRange（ざっくりマッピング）
  if (values.budget_range) {
    const budgetLower = values.budget_range.toLowerCase();
    // 数値や範囲をざっくり判定
    if (budgetLower.includes("budget") || budgetLower.includes("low") || budgetLower.includes("安") || budgetLower.includes("500") || budgetLower.includes("600")) {
      filters.priceRange = "Budget";
    } else if (budgetLower.includes("mid") || budgetLower.includes("中") || budgetLower.includes("700") || budgetLower.includes("800") || budgetLower.includes("900")) {
      filters.priceRange = "Mid-range";
    } else if (budgetLower.includes("premium") || budgetLower.includes("高") || budgetLower.includes("1000") || budgetLower.includes("1200") || budgetLower.includes("1500")) {
      filters.priceRange = "Premium";
    } else if (budgetLower.includes("luxury") || budgetLower.includes("最高") || budgetLower.includes("2000") || budgetLower.includes("3000")) {
      filters.priceRange = "Luxury";
    }
  }

  // 納期 → leadTimeRange（データベースの値に合わせてマッピング）
  // データベースの値: "2-3 weeks", "3-4 weeks", "4-6 weeks", "6-8 weeks", "8-12 weeks"
  if (values.lead_time_need) {
    const leadTimeLower = values.lead_time_need.toLowerCase();
    // 週数や期間をざっくり判定してデータベースの値にマッピング
    // より具体的な条件を先にチェック（"4 weeks" は "4-6 weeks" にマッピング）
    if (leadTimeLower.includes("1") || leadTimeLower.includes("2") || leadTimeLower.includes("短") || leadTimeLower.includes("short") || leadTimeLower.includes("急") || leadTimeLower.includes("2-3")) {
      filters.leadTimeRange = "2-3 weeks";
    } else if (leadTimeLower.includes("3") && !leadTimeLower.includes("4") && !leadTimeLower.includes("5") && !leadTimeLower.includes("6") || leadTimeLower.includes("3-4")) {
      // "3" のみ、または "3-4" を含む場合
      filters.leadTimeRange = "3-4 weeks";
    } else if (leadTimeLower.includes("4") || leadTimeLower.includes("5") || leadTimeLower.includes("6") || leadTimeLower.includes("中") || leadTimeLower.includes("medium") || leadTimeLower.includes("4-6")) {
      // "4 weeks" は "4-6 weeks" にマッピング
      filters.leadTimeRange = "4-6 weeks";
    } else if (leadTimeLower.includes("7") || leadTimeLower.includes("8") || leadTimeLower.includes("6-8")) {
      filters.leadTimeRange = "6-8 weeks";
    } else if (leadTimeLower.includes("9") || leadTimeLower.includes("10") || leadTimeLower.includes("12") || leadTimeLower.includes("長") || leadTimeLower.includes("long") || leadTimeLower.includes("8-12")) {
      filters.leadTimeRange = "8-12 weeks";
    }
    }

    return filters;
  }

export default function CustomerRequestPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchResultsJson, setSearchResultsJson] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [useOverrideJson, setUseOverrideJson] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brand_image: "",
      item_use: "",
      budget_range: "",
      priorities: "",
      ng_conditions: "",
      lead_time_need: "",
      notes: "",
    },
  });

  useEffect(() => {
    const state = loadFlowState();
    if (state.customerRequest) {
      form.reset({
        brand_image: state.customerRequest.brand_image || "",
        item_use: state.customerRequest.item_use || "",
        budget_range: state.customerRequest.budget_range || "",
        priorities: state.customerRequest.priorities?.join(", ") || "",
        ng_conditions: state.customerRequest.ng_conditions?.join(", ") || "",
        lead_time_need: state.customerRequest.lead_time_need || "",
        notes: state.customerRequest.notes || "",
      });
    }
    if (state.useOverrideJson && state.searchResults && state.searchResults.length > 0) {
      setSearchResultsJson(JSON.stringify(state.searchResults, null, 2));
      setAdvancedOpen(true);
      setUseOverrideJson(true);
    }
  }, [form]);

  const parseSearchResults = (json: string): SearchResult[] | null => {
    try {
      const parsed = JSON.parse(json);
      const results = Array.isArray(parsed) ? parsed : parsed.search_results;
      if (!Array.isArray(results)) {
        setJsonError("JSON must be an array of search results or contain a search_results array");
        return null;
      }
      const validated: SearchResult[] = [];
      for (let i = 0; i < results.length; i++) {
        const result = SearchResultSchema.safeParse(results[i]);
        if (!result.success) {
          setJsonError(`Invalid search result at index ${i}: ${result.error.message}`);
          return null;
        }
        validated.push(result.data);
      }
      setJsonError(null);
      return validated;
    } catch {
      setJsonError("Invalid JSON format");
      return null;
    }
  };

  const handleSubmit = (values: FormValues) => {
    let searchResults: SearchResult[] = [];
    
    if (useOverrideJson && searchResultsJson.trim()) {
      const parsed = parseSearchResults(searchResultsJson);
      if (!parsed || parsed.length === 0) {
        toast({
          title: "Invalid JSON",
          description: "Please fix the JSON errors or disable the override option.",
          variant: "destructive",
        });
        return;
      }
      searchResults = parsed;
    }

    const customerRequest: CustomerRequest = {
      brand_image: values.brand_image,
      item_use: values.item_use,
      budget_range: values.budget_range,
      priorities: values.priorities.split(",").map(s => s.trim()).filter(Boolean),
      ng_conditions: values.ng_conditions.split(",").map(s => s.trim()).filter(Boolean),
      lead_time_need: values.lead_time_need,
      notes: values.notes || undefined,
    };

    // 初期フィルタをマッピング
    const initialFilters = mapToInitialFilters(values);

    saveFlowState({
      customerRequest,
      searchResults,
      useOverrideJson: useOverrideJson && searchResults.length > 0,
      selectedFabricIds: [],
      selectedCandidateRefs: [],
      initialFilters: Object.keys(initialFilters).length > 0 ? initialFilters : null,
    });

    setLocation("/select");
  };

  const handleLoadSample = async () => {
    try {
      const response = await fetch("/api/sample");
      const data = await response.json();
      if (data.customer_request) {
        form.reset({
          brand_image: data.customer_request.brand_image || "",
          item_use: data.customer_request.item_use || "",
          budget_range: data.customer_request.budget_range || "",
          priorities: data.customer_request.priorities?.join(", ") || "",
          ng_conditions: data.customer_request.ng_conditions?.join(", ") || "",
          lead_time_need: data.customer_request.lead_time_need || "",
          notes: data.customer_request.notes || "",
        });
      }
      toast({
        title: "Sample loaded",
        description: "Sample customer request has been loaded. Proceed to search the fabric catalog.",
      });
    } catch {
      toast({
        title: "Failed to load sample",
        description: "Could not load sample data.",
        variant: "destructive",
      });
    }
  };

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
                  <h1 className="text-xl font-semibold tracking-tight">New Proposal</h1>
                  <p className="text-xs text-muted-foreground">Step 1: Customer Request</p>
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={handleLoadSample} data-testid="button-load-sample">
              <Upload className="h-4 w-4 mr-2" />
              Load Sample
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6">
        <Card className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="brand_image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Brand Image</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Casual, Premium, Streetwear" 
                          {...field}
                          data-testid="input-brand-image"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="item_use"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item Use</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., T-shirt, Jacket, Dress" 
                          {...field}
                          data-testid="input-item-use"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budget_range"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget Range</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., ¥500-800/m" 
                          {...field}
                          data-testid="input-budget-range"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lead_time_need"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lead Time Need</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., 3-4 weeks" 
                          {...field}
                          data-testid="input-lead-time"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="priorities"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priorities (comma-separated)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., softness, durability, eco-friendly" 
                        {...field}
                        data-testid="input-priorities"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ng_conditions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NG Conditions (comma-separated, optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., no polyester, no synthetic" 
                        {...field}
                        data-testid="input-ng-conditions"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any additional notes..." 
                        {...field}
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
                <CollapsibleTrigger asChild>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full justify-between"
                    data-testid="button-advanced-toggle"
                  >
                    <span className="flex items-center gap-2">
                      <FileJson className="h-4 w-4" />
                      Advanced: Override search results with JSON
                    </span>
                    {advancedOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 pt-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="useOverride"
                      checked={useOverrideJson}
                      onChange={(e) => setUseOverrideJson(e.target.checked)}
                      className="h-4 w-4"
                      data-testid="checkbox-use-override"
                    />
                    <label htmlFor="useOverride" className="text-sm">
                      Use custom JSON instead of searching the catalog
                    </label>
                  </div>
                  {useOverrideJson && (
                    <div className="space-y-2">
                      <Textarea
                        value={searchResultsJson}
                        onChange={(e) => {
                          setSearchResultsJson(e.target.value);
                          if (e.target.value.trim()) {
                            parseSearchResults(e.target.value);
                          } else {
                            setJsonError(null);
                          }
                        }}
                        placeholder='[{"supplier": "Supplier A", "supplier_sku": "A-001", ...}]'
                        className="min-h-[200px] font-mono text-sm"
                        data-testid="input-search-results-json"
                      />
                      {jsonError && (
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive" data-testid="text-json-error">
                          {jsonError}
                        </div>
                      )}
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>

              <div className="flex justify-end">
                <Button type="submit" data-testid="button-find-candidates">
                  {useOverrideJson ? "Review Candidates" : "Search Catalog"}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </main>
    </div>
  );
}
