import type { PieceKind } from './types'

export const CANVAS_WIDTH = 900
export const CANVAS_HEIGHT = 1000

export const pieceCatalog: { kind: PieceKind; label: string; hint: string }[] = [
  { kind: 'pipe-horizontal', label: 'Tubería horizontal', hint: 'Conecta puntos laterales' },
  { kind: 'pipe-vertical', label: 'Tubería vertical', hint: 'Conecta niveles' },
  { kind: 'elbow-short', label: 'Codo radio corto', hint: 'Para líneas de 10″ o más' },
  { kind: 'elbow-long', label: 'Codo radio largo', hint: 'Para líneas de 8″ o menos' },
  { kind: 'offset', label: 'Curva offset / S', hint: 'Desplaza una línea' },
  { kind: 'valve', label: 'Válvula', hint: 'Va entre tuberías' },
  { kind: 'support', label: 'Soporte', hint: 'Sostiene una línea' },
  { kind: 'flange', label: 'Brida / conector', hint: 'Une tanque y tubería' },
  { kind: 'platform', label: 'Plataforma', hint: 'Acceso de operación' },
  { kind: 'guide', label: 'Guía', hint: 'Mantiene la alineación' },
]

const legacySnapTargets = [
  { id: 'top-riser', x: 405, y: 105, label: 'Boquilla superior', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'top-elbow-right', x: 405, y: 45, label: 'Codo superior', accepts: ['elbow'], rotation: 180 },
  { id: 'top-run', x: 320, y: 45, label: 'Tramo superior', accepts: ['pipe-horizontal'], rotation: 0 },
  { id: 'top-elbow-left', x: 235, y: 45, label: 'Retorno superior', accepts: ['elbow'], rotation: 90 },
  { id: 'top-left-drop', x: 235, y: 115, label: 'Bajante superior', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'top-left-support', x: 235, y: 185, label: 'Soporte superior', accepts: ['support'], rotation: 0 },
  { id: 'left-guide-pipe', x: 235, y: 305, label: 'Tubo guiado', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'left-guide', x: 235, y: 375, label: 'Guía', accepts: ['guide'], rotation: 0 },
  { id: 'right-upper-flange', x: 535, y: 205, label: 'Brida lateral', accepts: ['flange'], rotation: 0 },
  { id: 'right-upper-elbow', x: 605, y: 205, label: 'Codo de bajada', accepts: ['elbow'], rotation: 180 },
  { id: 'right-upper-drop', x: 605, y: 275, label: 'Bajante corta', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'right-upper-support', x: 675, y: 275, label: 'Soporte derecho', accepts: ['support'], rotation: 0 },
  { id: 'inner-support', x: 405, y: 300, label: 'Soporte interior', accepts: ['support'], rotation: 90 },
  { id: 'main-flange', x: 535, y: 430, label: 'Brida principal', accepts: ['flange'], rotation: 0 },
  { id: 'main-valve', x: 610, y: 430, label: 'Válvula principal', accepts: ['valve'], rotation: 0 },
  { id: 'main-run', x: 695, y: 430, label: 'Línea principal', accepts: ['pipe-horizontal'], rotation: 0 },
  { id: 'main-elbow-top', x: 780, y: 430, label: 'Codo exterior', accepts: ['elbow'], rotation: 180 },
  { id: 'main-drop', x: 780, y: 520, label: 'Bajante principal', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'main-elbow-low', x: 780, y: 610, label: 'Retorno principal', accepts: ['elbow'], rotation: 270 },
  { id: 'main-return', x: 695, y: 610, label: 'Tramo de retorno', accepts: ['pipe-horizontal'], rotation: 0 },
  { id: 'main-support', x: 610, y: 650, label: 'Soporte de retorno', accepts: ['support'], rotation: 0 },
  { id: 'platform-main', x: 535, y: 510, label: 'Plataforma', accepts: ['platform'], rotation: 0 },
  { id: 'left-mid-support', x: 235, y: 525, label: 'Soporte medio', accepts: ['support'], rotation: 0 },
  { id: 'left-low-valve', x: 300, y: 690, label: 'Válvula izquierda', accepts: ['valve'], rotation: 0 },
  { id: 'left-low-elbow', x: 225, y: 690, label: 'Codo izquierdo', accepts: ['elbow'], rotation: 270 },
  { id: 'left-low-offset', x: 210, y: 775, label: 'Offset izquierdo', accepts: ['offset'], rotation: 90 },
  { id: 'left-low-drop', x: 210, y: 865, label: 'Descarga izquierda', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'left-low-support', x: 280, y: 865, label: 'Soporte inferior izquierdo', accepts: ['support'], rotation: 0 },
  { id: 'right-low-flange', x: 535, y: 805, label: 'Brida inferior', accepts: ['flange'], rotation: 0 },
  { id: 'right-low-valve', x: 610, y: 805, label: 'Válvula inferior', accepts: ['valve'], rotation: 0 },
  { id: 'right-low-offset', x: 680, y: 850, label: 'Offset derecho', accepts: ['offset'], rotation: 0 },
  { id: 'right-low-drop', x: 680, y: 925, label: 'Descarga derecha', accepts: ['pipe-vertical'], rotation: 0 },
  { id: 'right-low-support', x: 750, y: 925, label: 'Soporte inferior derecho', accepts: ['support'], rotation: 0 },
]

export { snapTargets } from './engineeringModel'
export const kindLabel = (kind: PieceKind) => pieceCatalog.find((piece) => piece.kind === kind)?.label ?? kind
