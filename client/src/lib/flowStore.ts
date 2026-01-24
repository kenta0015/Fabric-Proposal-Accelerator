import type { CustomerRequest, SearchResult, CandidateRef, FabricProposalOutput } from "@shared/schema";

const FLOW_STORAGE_KEY = "fabric-proposal-flow";

export interface InitialFilters {
  useCase?: string;
  priceRange?: string;
  leadTimeRange?: string;
  tags?: string[]; // P1-3c: 選択されたタグ（内部値の配列）
}

export interface FlowState {
  customerRequest: CustomerRequest | null;
  searchResults: SearchResult[];
  selectedCandidateRefs: CandidateRef[];
  selectedFabricIds: number[];
  useOverrideJson: boolean;
  structuredOutput: FabricProposalOutput | null;
  renderedTextFinal: string;
  initialFilters: InitialFilters | null;
}

const defaultState: FlowState = {
  customerRequest: null,
  searchResults: [],
  selectedCandidateRefs: [],
  selectedFabricIds: [],
  useOverrideJson: false,
  structuredOutput: null,
  renderedTextFinal: "",
  initialFilters: null,
};

export function loadFlowState(): FlowState {
  try {
    const stored = localStorage.getItem(FLOW_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {}
  return { ...defaultState };
}

export function saveFlowState(state: Partial<FlowState>) {
  try {
    const current = loadFlowState();
    const updated = { ...current, ...state };
    localStorage.setItem(FLOW_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
}

export function clearFlowState() {
  try {
    localStorage.removeItem(FLOW_STORAGE_KEY);
  } catch {}
}

export function resetFlowState() {
  try {
    localStorage.setItem(FLOW_STORAGE_KEY, JSON.stringify(defaultState));
  } catch {}
}
