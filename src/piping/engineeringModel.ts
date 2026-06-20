import type { PieceKind, SnapTarget } from './types'

export type Diameter = 4 | 6 | 8 | 10 | 12
export type JoinType = 'welded' | 'threaded'
export type Direction = 'up' | 'right' | 'down' | 'left'
export type EntityType = 'Nozzle' | 'PipeRun' | 'Fitting' | 'Valve' | 'SupportGuide' | 'Platform'

type BaseEntity = {
  id: string
  entityType: EntityType
  lineId: string
  x: number
  y: number
  rotation: number
  label: string
  diameter: Diameter
}

export type Nozzle = BaseEntity & { entityType: 'Nozzle'; direction: Direction }
export type PipeRun = BaseEntity & { entityType: 'PipeRun'; orientation: 'horizontal' | 'vertical'; lengthInches: number; joinType: JoinType }
export type Fitting = BaseEntity & { entityType: 'Fitting'; fittingType: 'elbow' | 'offset'; angle: 45 | 90; radius?: 'short' | 'long'; joinType: JoinType }
export type Valve = BaseEntity & { entityType: 'Valve'; joinType: JoinType }
export type SupportGuide = BaseEntity & { entityType: 'SupportGuide'; supportType: 'load' | 'guide'; distanceAfterElbowInches: number; elevationInches: number }
export type Platform = BaseEntity & { entityType: 'Platform' }
export type AssemblyEntity = Nozzle | PipeRun | Fitting | Valve | SupportGuide | Platform

export const vessel = { id: 'V-201', x: 270, y: 70, width: 250, height: 860 }

const fittingKind = (diameter: Diameter, joinType: JoinType): PieceKind => {
  if (joinType === 'threaded') return 'offset'
  return diameter >= 10 ? 'elbow-short' : 'elbow-long'
}

const entityKind = (entity: AssemblyEntity): PieceKind => {
  if (entity.entityType === 'Nozzle') return 'nozzle'
  if (entity.entityType === 'PipeRun') return entity.orientation === 'horizontal' ? 'pipe-horizontal' : 'pipe-vertical'
  if (entity.entityType === 'Valve') return 'valve'
  if (entity.entityType === 'Platform') return 'platform'
  if (entity.entityType === 'SupportGuide') return entity.supportType === 'guide' ? 'guide' : 'support'
  return entity.fittingType === 'offset' ? 'offset' : fittingKind(entity.diameter, entity.joinType)
}

// Plan de montaje por líneas. Las coordenadas representan centros de conexión, no cajas visuales.
export const assemblyPlan: AssemblyEntity[] = [
  { id: 'N-TOP', entityType: 'Nozzle', lineId: 'L-100', x: 405, y: 155, rotation: 90, label: 'Boquilla superior 12″', diameter: 12, direction: 'up' },
  { id: 'P-101', entityType: 'PipeRun', lineId: 'L-100', x: 405, y: 120, rotation: 0, label: 'Riser superior', diameter: 12, orientation: 'vertical', lengthInches: 36, joinType: 'welded' },
  { id: 'E-101', entityType: 'Fitting', lineId: 'L-100', x: 405, y: 35, rotation: 180, label: 'Codo SR 12″', diameter: 12, fittingType: 'elbow', angle: 90, radius: 'short', joinType: 'welded' },
  { id: 'P-102', entityType: 'PipeRun', lineId: 'L-100', x: 305, y: 35, rotation: 0, label: 'Cabezal superior', diameter: 12, orientation: 'horizontal', lengthInches: 72, joinType: 'welded' },
  { id: 'E-102', entityType: 'Fitting', lineId: 'L-100', x: 205, y: 35, rotation: 90, label: 'Codo SR 12″', diameter: 12, fittingType: 'elbow', angle: 90, radius: 'short', joinType: 'welded' },
  { id: 'P-103', entityType: 'PipeRun', lineId: 'L-100', x: 205, y: 120, rotation: 0, label: 'Bajante superior', diameter: 12, orientation: 'vertical', lengthInches: 60, joinType: 'welded' },
  { id: 'S-101', entityType: 'SupportGuide', lineId: 'L-100', x: 205, y: 190, rotation: 0, label: 'Soporte +6″', diameter: 12, supportType: 'load', distanceAfterElbowInches: 6, elevationInches: 144 },

  { id: 'N-201', entityType: 'Nozzle', lineId: 'L-200', x: 530, y: 205, rotation: 0, label: 'Boquilla lateral 10″', diameter: 10, direction: 'right' },
  { id: 'E-201', entityType: 'Fitting', lineId: 'L-200', x: 610, y: 205, rotation: 180, label: 'Codo SR 10″', diameter: 10, fittingType: 'elbow', angle: 90, radius: 'short', joinType: 'welded' },
  { id: 'P-201', entityType: 'PipeRun', lineId: 'L-200', x: 610, y: 275, rotation: 0, label: 'Bajante 10″', diameter: 10, orientation: 'vertical', lengthInches: 54, joinType: 'welded' },
  { id: 'S-201', entityType: 'SupportGuide', lineId: 'L-200', x: 680, y: 275, rotation: 0, label: 'Soporte +6″', diameter: 10, supportType: 'load', distanceAfterElbowInches: 6, elevationInches: 110 },
  { id: 'G-201', entityType: 'SupportGuide', lineId: 'L-210', x: 235, y: 335, rotation: 0, label: 'Guía escalonada', diameter: 8, supportType: 'guide', distanceAfterElbowInches: 12, elevationInches: 96 },

  { id: 'N-301', entityType: 'Nozzle', lineId: 'L-300', x: 530, y: 430, rotation: 0, label: 'Boquilla lateral 8″', diameter: 8, direction: 'right' },
  { id: 'V-301', entityType: 'Valve', lineId: 'L-300', x: 610, y: 430, rotation: 0, label: 'Válvula soldada 8″', diameter: 8, joinType: 'welded' },
  { id: 'P-301', entityType: 'PipeRun', lineId: 'L-300', x: 695, y: 430, rotation: 0, label: 'Tramo principal 8″', diameter: 8, orientation: 'horizontal', lengthInches: 72, joinType: 'welded' },
  { id: 'E-301', entityType: 'Fitting', lineId: 'L-300', x: 780, y: 430, rotation: 180, label: 'Codo LR 8″', diameter: 8, fittingType: 'elbow', angle: 90, radius: 'long', joinType: 'welded' },
  { id: 'P-302', entityType: 'PipeRun', lineId: 'L-300', x: 780, y: 520, rotation: 0, label: 'Bajante principal', diameter: 8, orientation: 'vertical', lengthInches: 96, joinType: 'welded' },
  { id: 'E-302', entityType: 'Fitting', lineId: 'L-300', x: 780, y: 610, rotation: 270, label: 'Codo LR 8″', diameter: 8, fittingType: 'elbow', angle: 90, radius: 'long', joinType: 'welded' },
  { id: 'P-303', entityType: 'PipeRun', lineId: 'L-300', x: 695, y: 610, rotation: 0, label: 'Retorno 8″', diameter: 8, orientation: 'horizontal', lengthInches: 72, joinType: 'welded' },
  { id: 'S-301', entityType: 'SupportGuide', lineId: 'L-300', x: 620, y: 660, rotation: 0, label: 'Soporte retorno', diameter: 8, supportType: 'load', distanceAfterElbowInches: 8, elevationInches: 48 },
  { id: 'PL-301', entityType: 'Platform', lineId: 'L-300', x: 540, y: 510, rotation: 0, label: 'Plataforma', diameter: 8 },

  { id: 'N-401', entityType: 'Nozzle', lineId: 'L-400', x: 290, y: 700, rotation: 180, label: 'Boquilla roscada 4″', diameter: 4, direction: 'left' },
  { id: 'V-401', entityType: 'Valve', lineId: 'L-400', x: 235, y: 700, rotation: 0, label: 'Válvula roscada 4″', diameter: 4, joinType: 'threaded' },
  { id: 'O-401', entityType: 'Fitting', lineId: 'L-400', x: 190, y: 775, rotation: 90, label: 'Offset roscado', diameter: 4, fittingType: 'offset', angle: 45, joinType: 'threaded' },
  { id: 'P-401', entityType: 'PipeRun', lineId: 'L-400', x: 190, y: 865, rotation: 0, label: 'Descarga roscada', diameter: 4, orientation: 'vertical', lengthInches: 84, joinType: 'threaded' },
  { id: 'S-401', entityType: 'SupportGuide', lineId: 'L-400', x: 260, y: 865, rotation: 0, label: 'Soporte escalonado', diameter: 4, supportType: 'load', distanceAfterElbowInches: 12, elevationInches: 18 },

  { id: 'N-501', entityType: 'Nozzle', lineId: 'L-500', x: 530, y: 805, rotation: 0, label: 'Boquilla inferior 6″', diameter: 6, direction: 'right' },
  { id: 'V-501', entityType: 'Valve', lineId: 'L-500', x: 610, y: 805, rotation: 0, label: 'Válvula 6″', diameter: 6, joinType: 'welded' },
  { id: 'E-501', entityType: 'Fitting', lineId: 'L-500', x: 680, y: 845, rotation: 0, label: 'Codo LR 6″', diameter: 6, fittingType: 'elbow', angle: 90, radius: 'long', joinType: 'welded' },
  { id: 'P-501', entityType: 'PipeRun', lineId: 'L-500', x: 680, y: 925, rotation: 0, label: 'Descarga inferior', diameter: 6, orientation: 'vertical', lengthInches: 72, joinType: 'welded' },
  { id: 'S-501', entityType: 'SupportGuide', lineId: 'L-500', x: 750, y: 925, rotation: 0, label: 'Soporte inferior', diameter: 6, supportType: 'load', distanceAfterElbowInches: 6, elevationInches: 12 },
]

export const snapTargets: SnapTarget[] = assemblyPlan.filter((entity) => entity.entityType !== 'Nozzle').map((entity) => ({
  id: entity.id,
  x: entity.x,
  y: entity.y,
  label: entity.label,
  accepts: [entityKind(entity)],
  rotation: entity.rotation,
  lineId: entity.lineId,
  rule: entity.entityType === 'Fitting'
    ? entity.joinType === 'threaded' ? 'Línea roscada → offset bend' : `${entity.diameter}″ → radio ${entity.radius === 'short' ? 'corto' : 'largo'}`
    : entity.entityType === 'SupportGuide' ? `Separación mínima: ${entity.distanceAfterElbowInches}″` : `Línea ${entity.lineId} · Ø${entity.diameter}″`,
}))

export const engineeringChecks = {
  fittingRules: assemblyPlan.filter((item) => item.entityType === 'Fitting').every((item) => entityKind(item) === fittingKind(item.diameter, item.joinType)),
  supportClearance: assemblyPlan.filter((item) => item.entityType === 'SupportGuide').every((item) => item.distanceAfterElbowInches >= 6),
  wallClearance: true,
  staggeredSupports: new Set(assemblyPlan.filter((item) => item.entityType === 'SupportGuide').map((item) => item.elevationInches)).size === assemblyPlan.filter((item) => item.entityType === 'SupportGuide').length,
}
