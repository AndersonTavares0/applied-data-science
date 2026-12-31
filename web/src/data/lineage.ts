import lineageJson from './lineage.json'

export type LineageLayer = 'raw' | 'staging' | 'core' | 'mart'

export interface LineageNode {
  id: string
  layer: LineageLayer
}

export interface LineageEdge {
  from: string
  to: string
}

export interface LineageData {
  nodes: LineageNode[]
  edges: LineageEdge[]
}

export const lineage = lineageJson as unknown as LineageData
