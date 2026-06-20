import type { PieceKind } from './types'

export function PieceGraphic({ kind, rotation = 0 }: { kind: PieceKind; rotation?: number }) {
  const baseRotation = kind === 'pipe-vertical' ? 90 : 0
  return (
    <svg viewBox="0 0 100 70" aria-hidden="true">
      <g transform={`rotate(${rotation + baseRotation} 50 35)`} fill="white" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {(kind === 'pipe-horizontal' || kind === 'pipe-vertical') && <><path d="M-12 28h124v14H-12z"/><path d="M0 28v14M100 28v14" strokeWidth="1.5"/></>}
        {kind === 'elbow-short' && <>
          <path d="M50-12v35c0 8 4 12 12 12h50" fill="none" stroke="currentColor" strokeWidth="16"/>
          <path d="M50-12v35c0 8 4 12 12 12h50" fill="none" stroke="white" strokeWidth="10"/>
          <path d="M39 0h22M100 24v22" fill="none" stroke="currentColor" strokeWidth="2"/>
        </>}
        {kind === 'elbow-long' && <>
          <path d="M50-12V10c0 17 8 25 25 25h37" fill="none" stroke="currentColor" strokeWidth="16"/>
          <path d="M50-12V10c0 17 8 25 25 25h37" fill="none" stroke="white" strokeWidth="10"/>
          <path d="M39 0h22M100 24v22" fill="none" stroke="currentColor" strokeWidth="2"/>
        </>}
        {kind === 'offset' && <>
          <path d="M25 5v15c0 8 5 11 12 15l26 15c7 4 12 7 12 15v1" fill="none" stroke="currentColor" strokeWidth="16"/>
          <path d="M25 5v15c0 8 5 11 12 15l26 15c7 4 12 7 12 15v1" fill="none" stroke="white" strokeWidth="10"/>
          <path d="M14 7h22M64 63h22" fill="none" stroke="currentColor" strokeWidth="2"/>
        </>}
        {kind === 'nozzle' && <><path d="M8 28h55v14H8z"/><path d="M63 20h12v30H63zM75 24h17v22H75z"/><circle cx="69" cy="35" r="3" fill="currentColor"/></>}
        {kind === 'valve' && <><path d="M5 35h25M70 35h25"/><path d="M30 20l20 15-20 15zM70 20L50 35l20 15z"/><path d="M50 20V9M40 9h20"/></>}
        {kind === 'support' && <><path d="M18 18h64M27 18v35M73 18v35M18 56h64"/><path d="M33 53l34-32M67 53L33 21" strokeWidth="1.5"/></>}
        {kind === 'flange' && <><path d="M8 35h30M62 35h30M38 20v30M62 20v30M44 18v34M56 18v34"/><circle cx="50" cy="35" r="7"/></>}
        {kind === 'platform' && <><path d="M10 24h80v10H10zM20 34v27M80 34v27M12 61h76"/><path d="M30 34v27M40 34v27M50 34v27M60 34v27M70 34v27" strokeWidth="1"/></>}
        {kind === 'guide' && <><path d="M20 12h12v46H20zM68 12h12v46H68z"/><path d="M32 28h36M32 42h36" strokeDasharray="5 4"/></>}
      </g>
    </svg>
  )
}
