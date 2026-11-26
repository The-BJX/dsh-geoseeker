/** Shared client-side shapes for the GeoSeeker panel. */
export interface LocalizedText {
  en: string;
  zh: string;
}

export interface PortDef {
  name: string;
  type: string;
  required: boolean;
  multi: boolean;
  label: LocalizedText;
  description: LocalizedText;
  compatible?: string[];
}

export interface ParamDef {
  name: string;
  type: 'number' | 'integer' | 'string' | 'boolean' | 'enum' | 'json';
  required: boolean;
  default?: unknown;
  label: LocalizedText;
  description: LocalizedText;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  widget?: string;
  placeholder?: string;
}

export interface NodeDef {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  category: 'input' | 'camera' | 'geometry' | 'solver' | 'output' | 'utility';
  version: number;
  inputs: PortDef[];
  outputs: PortDef[];
  params: ParamDef[];
  ui: { view: string; params?: string[]; imagePort?: string; outputPort?: string };
  docs: LocalizedText;
  hidden: boolean;
  source: 'builtin' | 'custom';
  file: string;
  mtime: number;
}

export interface TypeDef {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  color: string;
  schema?: Record<string, unknown>;
  dynamic?: boolean;
  declaredBy?: string;
}

export interface GraphEdge {
  id: string;
  from: { node: string; port: string };
  to: { node: string; port: string };
}

export interface GraphNode {
  id: string;
  type: string;
  x: number;
  y: number;
  params: Record<string, unknown>;
  title?: string;
}

export interface NodeState {
  id: string;
  status: 'ok' | 'error' | 'blocked';
  error?: string;
  outputs?: Record<string, unknown>;
  ms?: number;
  logs?: string[];
}

export interface RunReport {
  at: string;
  ok: boolean;
  partial?: boolean;
  aborted?: boolean;
  durationMs: number;
  nodeStates: NodeState[];
  answers: Array<{ nodeId: string; type: string; lat: number; lon: number; alt?: number; label?: string }>;
  errors: Array<{ nodeId: string | null; message: string }>;
  warnings: string[];
}

export interface GeoGraph {
  version: number;
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  rev: number;
  view: { x: number; y: number; zoom: number };
  nodes: GraphNode[];
  edges: GraphEdge[];
  lastRun: RunReport | null;
}

export interface CaseSummary {
  id: string;
  title: string;
  updatedAt: string;
  rev: number;
  nodeCount: number;
  answers: number;
}

export interface RegistrySnapshot {
  nodes: NodeDef[];
  types: TypeDef[];
  errors: string[];
  python: { available: boolean; command?: string; version?: string; error?: string };
  loadedAt: string;
  nodeDir: string;
  actions: string[];
}

export interface Bootstrap {
  version: string;
  nodes: RegistrySnapshot;
  cases: CaseSummary[];
  config: { dataRoot: string; nodeDir: string; python: string | null; maxUploadBytes: number };
}
