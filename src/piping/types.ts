export type PieceKind = 'nozzle' | 'pipe-horizontal' | 'pipe-vertical' | 'elbow-short' | 'elbow-long' | 'offset' | 'valve' | 'support' | 'flange' | 'platform' | 'guide'

export type PlacedPiece = { id: string; kind: PieceKind; x: number; y: number; rotation: number; targetId: string }
export type SnapTarget = { id: string; x: number; y: number; label: string; accepts: PieceKind[]; rotation: number; lineId: string; rule: string }
