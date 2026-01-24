/**
 * 差別化タグ定義（27個）
 * P1-1: タグの定義をコードで固定する
 */

export type TagCategory = "機能" | "見た目" | "用途" | "リスク";

/**
 * タグの最大数（Fabricレコードの運用ルール）
 */
export const MAX_TAGS_PER_FABRIC = 5;

export interface TagDefinition {
  /** タグの内部値（一意の識別子） */
  value: string;
  /** 表示ラベル（日本語） */
  label: string;
  /** カテゴリ */
  category: TagCategory;
  /** 説明（オプション） */
  description?: string;
}

/**
 * 全タグ定義（27個）
 * カテゴリ別に整理
 * - 機能：16個
 * - 見た目：6個
 * - 用途：3個
 * - リスク：2個
 */
export const TAG_DEFINITIONS: TagDefinition[] = [
  // 機能カテゴリ（16個）
  {
    value: "quick_dry",
    label: "速乾",
    category: "機能",
    description: "乾燥が速い",
  },
  {
    value: "wrinkle_resistant",
    label: "防シワ",
    category: "機能",
    description: "シワになりにくい",
  },
  {
    value: "anti_sheer",
    label: "透けにくい",
    category: "機能",
    description: "透け感が少ない",
  },
  {
    value: "stretch",
    label: "伸縮性",
    category: "機能",
    description: "伸縮性がある",
  },
  {
    value: "breathable",
    label: "通気性",
    category: "機能",
    description: "通気性が良い",
  },
  {
    value: "durable",
    label: "耐久性",
    category: "機能",
    description: "耐久性が高い",
  },
  {
    value: "easy_care",
    label: "家庭洗濯OK",
    category: "機能",
    description: "家庭洗濯が可能",
  },
  {
    value: "color_fast",
    label: "色落ちしにくい",
    category: "機能",
    description: "色落ちが少ない",
  },
  {
    value: "low_shrinkage",
    label: "縮みにくい",
    category: "機能",
    description: "縮みが少ない",
  },
  {
    value: "stain_resistant",
    label: "防汚",
    category: "機能",
    description: "汚れにくい",
  },
  {
    value: "anti_bacterial",
    label: "抗菌",
    category: "機能",
    description: "抗菌機能がある",
  },
  {
    value: "uv_protection",
    label: "UVカット",
    category: "機能",
    description: "UVカット機能がある",
  },
  {
    value: "water_repellent",
    label: "撥水",
    category: "機能",
    description: "撥水機能がある",
  },
  {
    value: "flame_retardant",
    label: "難燃",
    category: "機能",
    description: "難燃性がある",
  },
  {
    value: "sustainable",
    label: "サステナブル",
    category: "機能",
    description: "環境配慮型",
  },
  {
    value: "organic",
    label: "オーガニック",
    category: "機能",
    description: "オーガニック素材",
  },
  // 見た目カテゴリ（6個）
  {
    value: "clear",
    label: "クリア",
    category: "見た目",
    description: "クリアな見た目",
  },
  {
    value: "matte",
    label: "マット感",
    category: "見た目",
    description: "マットな質感",
  },
  {
    value: "crisp",
    label: "ハリ感",
    category: "見た目",
    description: "ハリのある質感",
  },
  {
    value: "natural",
    label: "ナチュラル",
    category: "見た目",
    description: "ナチュラルな見た目",
  },
  {
    value: "soft_hand",
    label: "ソフトタッチ",
    category: "見た目",
    description: "柔らかい手触り",
  },
  {
    value: "lustrous",
    label: "光沢感",
    category: "見た目",
    description: "光沢がある",
  },
  // 用途カテゴリ（3個）
  {
    value: "small_moq",
    label: "小ロット対応",
    category: "用途",
    description: "小ロットでの対応が可能",
  },
  {
    value: "quick_delivery",
    label: "納期短縮可能",
    category: "用途",
    description: "納期を短縮できる可能性がある",
  },
  {
    value: "stock_available",
    label: "在庫あり",
    category: "用途",
    description: "在庫がある",
  },
  // リスクカテゴリ（2個）
  {
    value: "color_fade_risk",
    label: "色落ち注意",
    category: "リスク",
    description: "色落ちの可能性がある",
  },
  {
    value: "shrinkage_risk",
    label: "縮み注意",
    category: "リスク",
    description: "縮みの可能性がある",
  },
];

/**
 * タグの値から定義を取得
 */
export function getTagDefinition(value: string): TagDefinition | undefined {
  return TAG_DEFINITIONS.find((tag) => tag.value === value);
}

/**
 * タグのラベルから定義を取得
 */
export function getTagDefinitionByLabel(label: string): TagDefinition | undefined {
  return TAG_DEFINITIONS.find((tag) => tag.label === label);
}

/**
 * カテゴリ別にタグを取得
 */
export function getTagsByCategory(category: TagCategory): TagDefinition[] {
  return TAG_DEFINITIONS.filter((tag) => tag.category === category);
}

/**
 * 全タグの値の配列
 */
export const TAG_VALUES: string[] = TAG_DEFINITIONS.map((tag) => tag.value);

/**
 * 全タグのラベルの配列
 */
export const TAG_LABELS: string[] = TAG_DEFINITIONS.map((tag) => tag.label);

/**
 * タグの値とラベルのマッピング
 */
export const TAG_VALUE_TO_LABEL: Record<string, string> = Object.fromEntries(
  TAG_DEFINITIONS.map((tag) => [tag.value, tag.label])
);

/**
 * タグのラベルと値のマッピング
 */
export const TAG_LABEL_TO_VALUE: Record<string, string> = Object.fromEntries(
  TAG_DEFINITIONS.map((tag) => [tag.label, tag.value])
);

/**
 * カテゴリ別のタグマッピング
 */
export const TAGS_BY_CATEGORY: Record<TagCategory, TagDefinition[]> = {
  機能: getTagsByCategory("機能"),
  見た目: getTagsByCategory("見た目"),
  用途: getTagsByCategory("用途"),
  リスク: getTagsByCategory("リスク"),
};

/**
 * 既存データとの互換性のためのマッピング
 * 英語タグ（旧形式）から日本語ラベル（新形式）への変換
 */
export const LEGACY_TAG_MAPPING: Record<string, string> = {
  // 既存の英語タグ → 新しい日本語ラベル
  "Sustainable": "サステナブル",
  "Organic": "オーガニック",
  "Recycled": "リサイクル素材", // 将来追加予定
  "Quick delivery": "納期短縮可能",
  "Small MOQ": "小ロット対応",
  "High stretch": "伸縮性",
  "Breathable": "通気性",
  "Durable": "耐久性",
  "Soft hand": "ソフトタッチ",
  "Easy care": "家庭洗濯OK",
  "Color-fast": "色落ちしにくい",
  "Low shrinkage": "縮みにくい",
  "GRS certified": "GRS認証", // 将来追加予定
  "OEKO-TEX": "OEKO-TEX認証", // 将来追加予定
  "GOTS certified": "GOTS認証", // 将来追加予定
};

/**
 * 内部値（value）から英語タグ（旧形式）へのマッピング
 * データベース検索時に使用（P1-3）
 * データベースには英語タグが保存されているため、内部値を英語タグに変換する必要がある
 */
export const TAG_VALUE_TO_ENGLISH: Record<string, string> = {
  // 内部値 → 英語タグ（データベースに保存されている形式）
  "quick_dry": "Quick dry", // データベースに存在する可能性は低いが、念のため
  "wrinkle_resistant": "Wrinkle resistant", // データベースに存在する可能性は低いが、念のため
  "anti_sheer": "Anti-sheer", // データベースに存在する可能性は低いが、念のため
  "stretch": "High stretch",
  "breathable": "Breathable",
  "durable": "Durable",
  "easy_care": "Easy care",
  "color_fast": "Color-fast",
  "low_shrinkage": "Low shrinkage",
  "stain_resistant": "Stain resistant", // データベースに存在する可能性は低いが、念のため
  "anti_bacterial": "Anti-bacterial", // データベースに存在する可能性は低いが、念のため
  "uv_protection": "UV protection", // データベースに存在する可能性は低いが、念のため
  "water_repellent": "Water repellent", // データベースに存在する可能性は低いが、念のため
  "flame_retardant": "Flame retardant", // データベースに存在する可能性は低いが、念のため
  "sustainable": "Sustainable",
  "organic": "Organic",
  "clear": "Clear", // データベースに存在する可能性は低いが、念のため
  "matte": "Matte", // データベースに存在する可能性は低いが、念のため
  "crisp": "Crisp", // データベースに存在する可能性は低いが、念のため
  "natural": "Natural", // データベースに存在する可能性は低いが、念のため
  "soft_hand": "Soft hand",
  "lustrous": "Lustrous", // データベースに存在する可能性は低いが、念のため
  "small_moq": "Small MOQ",
  "quick_delivery": "Quick delivery",
  "stock_available": "In stock", // データベースに存在する可能性は低いが、念のため
  "color_fade_risk": "Color fade risk", // データベースに存在する可能性は低いが、念のため
  "shrinkage_risk": "Shrinkage risk", // データベースに存在する可能性は低いが、念のため
};

/**
 * 内部値（value）を英語タグ（旧形式）に変換
 * データベース検索時に使用（P1-3）
 */
export function convertTagValueToEnglish(tagValue: string): string {
  return TAG_VALUE_TO_ENGLISH[tagValue] || tagValue;
}

/**
 * 英語タグ（旧形式）を日本語ラベル（新形式）に変換
 * 既存データとの互換性のために使用
 */
export function normalizeTag(tag: string): string {
  // 既に日本語ラベルの場合はそのまま返す
  if (TAG_LABELS.includes(tag)) {
    return tag;
  }
  
  // 既に内部値（value）の場合はラベルに変換
  if (TAG_VALUE_TO_LABEL[tag]) {
    return TAG_VALUE_TO_LABEL[tag];
  }
  
  // 英語タグ（旧形式）の場合はマッピングを試す
  if (LEGACY_TAG_MAPPING[tag]) {
    return LEGACY_TAG_MAPPING[tag];
  }
  
  // マッピングが見つからない場合はそのまま返す（後で処理）
  return tag;
}

/**
 * タグ配列を正規化（英語タグを日本語ラベルに変換）
 */
export function normalizeTags(tags: string[]): string[] {
  return tags.map(normalizeTag);
}
