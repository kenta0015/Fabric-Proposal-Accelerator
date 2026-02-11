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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, ArrowRight, ArrowLeft, Upload, ChevronDown, ChevronUp, FileJson } from "lucide-react";
import { saveFlowState, loadFlowState, type InitialFilters } from "@/lib/flowStore";
import { SearchResultSchema, type SearchResult, type CustomerRequest } from "@shared/schema";
import { TagPicker } from "@/components/TagPicker";
import { TAG_LABEL_TO_VALUE } from "@shared/tags";
import {
  USE_CASE_LABELS,
  PRICE_RANGE_LABELS,
  LEAD_TIME_LABELS,
} from "@shared/displayLabels";
import { Link } from "wouter";

const formSchema = z.object({
  brand_image: z.string().min(1, "ブランドイメージを入力してください"),
  item_use: z.string(),
  budget_range: z.string(),
  lead_time_need: z.string(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

/** 用途オプション（内部値=英語、表示=日本語） */
const USE_CASE_OPTIONS: { value: string; label: string }[] = [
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

/** 価格帯オプション（内部値=英語、表示=日本語） */
const PRICE_RANGE_OPTIONS: { value: string; label: string }[] = [
  { value: "Budget", label: PRICE_RANGE_LABELS["Budget"] ?? "Budget" },
  { value: "Mid-range", label: PRICE_RANGE_LABELS["Mid-range"] ?? "Mid-range" },
  { value: "Premium", label: PRICE_RANGE_LABELS["Premium"] ?? "Premium" },
  { value: "Luxury", label: PRICE_RANGE_LABELS["Luxury"] ?? "Luxury" },
];

/** 納期オプション（内部値=英語、表示=日本語） */
const LEAD_TIME_RANGE_OPTIONS: { value: string; label: string }[] = [
  { value: "2-3 weeks", label: LEAD_TIME_LABELS["2-3 weeks"] ?? "2-3 weeks" },
  { value: "3-4 weeks", label: LEAD_TIME_LABELS["3-4 weeks"] ?? "3-4 weeks" },
  { value: "4-6 weeks", label: LEAD_TIME_LABELS["4-6 weeks"] ?? "4-6 weeks" },
  { value: "6-8 weeks", label: LEAD_TIME_LABELS["6-8 weeks"] ?? "6-8 weeks" },
  { value: "8-12 weeks", label: LEAD_TIME_LABELS["8-12 weeks"] ?? "8-12 weeks" },
];

// マッピング関数：Customer Request の入力値を検索フィルタに変換
function mapToInitialFilters(
  values: FormValues,
  opts?: {
    useCaseCategory?: string;
    priceRangeCategory?: string;
    leadTimeCategory?: string;
    prioritiesTags?: string[];
  },
): InitialFilters {
  const filters: InitialFilters = {};

  // まずはドロップダウンで選ばれたカテゴリをそのまま使う（内部値=英語）
  if (opts?.useCaseCategory && USE_CASE_OPTIONS.some((o) => o.value === opts.useCaseCategory)) {
    filters.useCase = opts.useCaseCategory;
  }

  if (opts?.priceRangeCategory && PRICE_RANGE_OPTIONS.some((o) => o.value === opts.priceRangeCategory)) {
    filters.priceRange = opts.priceRangeCategory;
  }

  if (opts?.leadTimeCategory && LEAD_TIME_RANGE_OPTIONS.some((o) => o.value === opts.leadTimeCategory)) {
    filters.leadTimeRange = opts.leadTimeCategory;
  }

  // Priorities（ラベル）→ 内部値に変換して initialFilters.tags に渡す（候補絞り込み用）
  if (opts?.prioritiesTags && opts.prioritiesTags.length > 0) {
    const internalValues = opts.prioritiesTags
      .map((label) => TAG_LABEL_TO_VALUE[label])
      .filter(Boolean);
    if (internalValues.length > 0) {
      filters.tags = internalValues;
    }
  }

  // 用途 → useCase（データベースの値にマッピング）
  // データベースの値: "Casual wear", "Business casual", "Sportswear", "Outerwear",
  // "Formal wear", "Loungewear", "Workwear", "Kids wear", "Uniforms", "Home textiles"
  if (!filters.useCase && values.item_use) {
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
    }
  }

  // 予算 → priceRange（ざっくりマッピング）
  if (!filters.priceRange && values.budget_range) {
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
  if (!filters.leadTimeRange && values.lead_time_need) {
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
  const [useCaseCategory, setUseCaseCategory] = useState<string>("");
  const [priceRangeCategory, setPriceRangeCategory] = useState<string>("");
  const [leadTimeCategory, setLeadTimeCategory] = useState<string>("");
  const [prioritiesTags, setPrioritiesTags] = useState<string[]>([]);
  const [ngConditionsTags, setNgConditionsTags] = useState<string[]>([]);
  const [prioritiesError, setPrioritiesError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brand_image: "",
      item_use: "",
      budget_range: "",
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
        lead_time_need: state.customerRequest.lead_time_need || "",
        notes: state.customerRequest.notes || "",
      });
      setPrioritiesTags(state.customerRequest.priorities || []);
      setNgConditionsTags(state.customerRequest.ng_conditions || []);
    }
    if (state.initialFilters) {
      if (state.initialFilters.useCase) {
        setUseCaseCategory(state.initialFilters.useCase);
      }
      if (state.initialFilters.priceRange) {
        setPriceRangeCategory(state.initialFilters.priceRange);
      }
      if (state.initialFilters.leadTimeRange) {
        setLeadTimeCategory(state.initialFilters.leadTimeRange);
      }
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
    setPrioritiesError(null);
    // 用途・予算・納期：テキスト or ドロップダウンどちらか必須
    const itemUseOk = (values.item_use?.trim() || "").length > 0 || useCaseCategory.length > 0;
    const budgetOk = (values.budget_range?.trim() || "").length > 0 || priceRangeCategory.length > 0;
    const leadTimeOk = (values.lead_time_need?.trim() || "").length > 0 || leadTimeCategory.length > 0;
    if (!itemUseOk) {
      form.setError("item_use", { message: "カテゴリを選ぶか、テキストを入力してください" });
      return;
    }
    if (!budgetOk) {
      form.setError("budget_range", { message: "カテゴリを選ぶか、テキストを入力してください" });
      return;
    }
    if (!leadTimeOk) {
      form.setError("lead_time_need", { message: "カテゴリを選ぶか、テキストを入力してください" });
      return;
    }
    if (prioritiesTags.length === 0) {
      setPrioritiesError("1つ以上選択してください");
      return;
    }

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
      item_use: values.item_use?.trim() || useCaseCategory || "",
      budget_range: values.budget_range?.trim() || priceRangeCategory || "",
      priorities: prioritiesTags,
      ng_conditions: ngConditionsTags,
      lead_time_need: values.lead_time_need?.trim() || leadTimeCategory || "",
      notes: values.notes || undefined,
    };

    const initialFilters = mapToInitialFilters(values, {
      useCaseCategory,
      priceRangeCategory,
      leadTimeCategory,
      prioritiesTags,
    });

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
          lead_time_need: data.customer_request.lead_time_need || "",
          notes: data.customer_request.notes || "",
        });
        setPrioritiesTags(data.customer_request.priorities || []);
        setNgConditionsTags(data.customer_request.ng_conditions || []);
      }
      toast({
        title: "サンプルを読み込みました",
        description: "カタログを検索するか、候補を確認してください。",
      });
    } catch {
      toast({
        title: "サンプルの読み込みに失敗しました",
        description: "データを取得できませんでした。",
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
                  <h1 className="text-xl font-semibold tracking-tight">新規提案</h1>
                  <p className="text-xs text-muted-foreground">Step 1: お客様のご要望</p>
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={handleLoadSample} data-testid="button-load-sample">
              <Upload className="h-4 w-4 mr-2" />
              サンプルを読み込む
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
                      <FormLabel>ブランドイメージ</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="例：ミニマル、上品、クリーン"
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
                    <FormLabel>用途</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="例：春シャツ、ジャケット、ドレス"
                        {...field}
                        data-testid="input-item-use"
                      />
                    </FormControl>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-muted-foreground">検索用カテゴリ（任意）</p>
                      <Select
                        value={useCaseCategory}
                        onValueChange={setUseCaseCategory}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-item-use-category">
                            <SelectValue placeholder="用途を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {USE_CASE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <FormMessage />
                  </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budget_range"
                  render={({ field }) => (
                    <FormItem>
                    <FormLabel>予算帯</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="例：Mid、¥500-800/m"
                        {...field}
                        data-testid="input-budget-range"
                      />
                    </FormControl>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-muted-foreground">検索用価格帯（任意）</p>
                      <Select
                        value={priceRangeCategory}
                        onValueChange={setPriceRangeCategory}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-budget-range-category">
                            <SelectValue placeholder="価格帯を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PRICE_RANGE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <FormMessage />
                  </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lead_time_need"
                  render={({ field }) => (
                    <FormItem>
                    <FormLabel>納期</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="例：3-4 weeks、通常"
                        {...field}
                        data-testid="input-lead-time"
                      />
                    </FormControl>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-muted-foreground">検索用納期帯（任意）</p>
                      <Select
                        value={leadTimeCategory}
                        onValueChange={setLeadTimeCategory}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-lead-time-category">
                            <SelectValue placeholder="納期帯を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LEAD_TIME_RANGE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <FormMessage />
                  </FormItem>
                  )}
                />
              </div>

              <div className="space-y-1">
                <TagPicker
                  value={prioritiesTags}
                  onChange={(tags) => {
                    setPrioritiesTags(tags);
                    setPrioritiesError(null);
                  }}
                  label="希望する特性"
                  placeholder="タグを選択 or 入力してEnter"
                  required
                  dataTestId="tag-picker-priorities"
                />
                {prioritiesError && (
                  <p className="text-sm text-destructive" data-testid="error-priorities">
                    {prioritiesError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <TagPicker
                  value={ngConditionsTags}
                  onChange={setNgConditionsTags}
                  label="NG条件（任意）"
                  placeholder="避けたい条件を選択 or 入力してEnter"
                  dataTestId="tag-picker-ng-conditions"
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>備考（任意）</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="その他の補足があれば"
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
                      詳細：JSONで検索結果を上書き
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
                      カタログ検索を使わず、カスタムJSONを使用する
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
                  {useOverrideJson ? "候補を確認" : "カタログを検索"}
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
