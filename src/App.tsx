/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useTetris } from './hooks/useTetris';
import { COLS, ROWS } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Trophy, Hash, Layers, ArrowLeft, ArrowRight, ArrowDown, ArrowUp, Zap, Volume2, VolumeX } from 'lucide-react';
import { soundService } from './services/soundService';

export default function App() {
  const [isMuted, setIsMuted] = React.useState(false);
  const {
    grid,
    activePiece,
    nextPiece,
    score,
    lines,
    level,
    gameState,
    startGame,
    pauseGame,
    move,
    drop,
    handleRotate,
    hardDrop
  } = useTetris();

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    soundService.setEnabled(!newMuted);
  };

  // Combine grid and active piece for rendering
  const displayGrid = grid.map((row) => [...row]);
  if (activePiece) {
    activePiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = activePiece.pos.y + y;
          const gridX = activePiece.pos.x + x;
          if (gridY >= 0 && gridY < ROWS && gridX >= 0 && gridX < COLS) {
            displayGrid[gridY][gridX] = activePiece.color;
          }
        }
      });
    });
  }

  return (
    <div className="h-[100dvh] bg-[#0a0a0c] text-white font-sans flex flex-col items-center justify-between p-2 sm:p-4 overflow-hidden">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row gap-4 lg:gap-12 items-center lg:items-center justify-center max-w-6xl w-full h-full lg:h-auto">
        
        {/* Top/Left Panel: Stats */}
        <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-48 order-1 shrink-0">
          <StatCard icon={<Trophy className="w-3 h-3 text-yellow-400" />} label="SCORE" value={score} compact />
          <StatCard icon={<Hash className="w-3 h-3 text-blue-400" />} label="LINES" value={lines} compact />
          <StatCard icon={<Layers className="w-3 h-3 text-purple-400" />} label="LEVEL" value={level} compact />
          
          <div className="hidden lg:flex flex-col gap-2 mt-4">
            <h3 className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">Controls</h3>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400">
              <div className="flex items-center gap-1 bg-zinc-900/50 p-2 rounded border border-white/5">
                <ArrowUp className="w-3 h-3" /> Rotate
              </div>
              <div className="flex items-center gap-1 bg-zinc-900/50 p-2 rounded border border-white/5">
                <ArrowDown className="w-3 h-3" /> Soft
              </div>
              <div className="flex items-center gap-1 bg-zinc-900/50 p-2 rounded border border-white/5">
                <Zap className="w-3 h-3" /> Hard
              </div>
              <div className="flex items-center gap-1 bg-zinc-900/50 p-2 rounded border border-white/5">
                <span className="font-mono">P</span> Pause
              </div>
            </div>
          </div>
        </div>

        {/* Center: Game Board */}
        <div className="relative order-2 flex-1 flex items-center justify-center w-full min-h-0 p-2">
          <div className="bg-zinc-900/80 backdrop-blur-md p-1.5 sm:p-2 rounded-xl border border-white/10 shadow-2xl flex items-center justify-center">
            <div 
              className="grid gap-px bg-zinc-800/50 border border-zinc-700/50 overflow-hidden rounded-lg"
              style={{ 
                gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                height: 'min(50vh, 500px)',
                aspectRatio: `${COLS}/${ROWS}`,
                maxWidth: 'calc(100vw - 40px)'
              }}
            >
              {displayGrid.map((row, y) => 
                row.map((cell, x) => (
                  <div 
                    key={`${x}-${y}`} 
                    className="relative w-full h-full"
                    style={{ 
                      backgroundColor: cell === 0 ? 'transparent' : cell as string,
                      boxShadow: cell !== 0 ? `inset 0 0 10px rgba(0,0,0,0.3), 0 0 15px ${cell}44` : 'none',
                      border: cell !== 0 ? '1px solid rgba(255,255,255,0.2)' : 'none'
                    }}
                  >
                    {cell === 0 && (
                      <div className="absolute inset-0 border-[0.5px] border-white/[0.01]" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Overlays */}
          <AnimatePresence>
            {gameState !== 'PLAYING' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl z-20"
              >
                <div className="text-center p-8">
                  {gameState === 'START' && (
                    <>
                      <h1 className="text-3xl sm:text-4xl font-black tracking-tighter mb-6 italic">NEON<br/>TETRIS</h1>
                      <button 
                        onClick={startGame}
                        className="group relative px-8 py-3 bg-white text-black font-bold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
                      >
                        <span className="relative z-10 flex items-center gap-2">
                          <Play className="w-4 h-4 fill-current" /> START GAME
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </>
                  )}
                  {gameState === 'PAUSED' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-bold mb-6 tracking-tight">PAUSED</h2>
                      <button 
                        onClick={pauseGame}
                        className="px-8 py-3 bg-white text-black font-bold rounded-full flex items-center gap-2 mx-auto hover:scale-105 active:scale-95 transition-transform"
                      >
                        <Play className="w-4 h-4 fill-current" /> RESUME
                      </button>
                    </>
                  )}
                  {gameState === 'GAME_OVER' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-red-500 tracking-tight">GAME OVER</h2>
                      <p className="text-zinc-400 mb-6 font-mono text-sm">FINAL SCORE: {score}</p>
                      <button 
                        onClick={startGame}
                        className="px-8 py-3 bg-white text-black font-bold rounded-full flex items-center gap-2 mx-auto hover:scale-105 active:scale-95 transition-transform"
                      >
                        <RotateCcw className="w-4 h-4" /> TRY AGAIN
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom/Right Panel: Next Piece & Controls */}
        <div className="flex flex-row lg:flex-col gap-3 w-full lg:w-48 order-3 shrink-0 items-end lg:items-stretch">
          
          {/* Next Piece (Hidden on very small mobile to save space) */}
          <div className="hidden sm:block bg-zinc-900/50 backdrop-blur-md p-3 rounded-xl border border-white/10 flex-1 lg:flex-none">
            <h3 className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase mb-2">NEXT</h3>
            <div className="bg-black/40 rounded-lg p-2 aspect-square flex items-center justify-center border border-white/5">
              <div 
                className="grid gap-px"
                style={{ 
                  gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, 1fr)`,
                }}
              >
                {nextPiece.shape.map((row, y) => 
                  row.map((cell, x) => (
                    <div 
                      key={`${x}-${y}`} 
                      className="w-4 h-4 sm:w-5 sm:h-5 rounded-sm"
                      style={{ 
                        backgroundColor: cell === 0 ? 'transparent' : nextPiece.color,
                        boxShadow: cell !== 0 ? `inset 0 0 5px rgba(0,0,0,0.3), 0 0 10px ${nextPiece.color}44` : 'none',
                        border: cell !== 0 ? '1px solid rgba(255,255,255,0.2)' : 'none'
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Mobile Controls - Compact Grid */}
          <div className="flex-1 lg:hidden grid grid-cols-3 gap-1 w-full max-w-[200px] mx-auto">
            <div />
            <ControlButton onClick={handleRotate} icon={<ArrowUp className="w-4 h-4" />} />
            <div />
            <ControlButton onClick={() => move({ x: -1, y: 0 })} icon={<ArrowLeft className="w-4 h-4" />} />
            <ControlButton onClick={hardDrop} icon={<Zap className="w-4 h-4" />} className="bg-yellow-500/20 text-yellow-500 border-yellow-500/20" />
            <ControlButton onClick={() => move({ x: 1, y: 0 })} icon={<ArrowRight className="w-4 h-4" />} />
            <ControlButton onClick={toggleMute} icon={isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />} className="bg-zinc-900/50" />
            <ControlButton onClick={pauseGame} icon={gameState === 'PAUSED' ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />} className="bg-zinc-900/50" />
            <ControlButton onClick={startGame} icon={<RotateCcw className="w-3 h-3" />} className="bg-zinc-900/50" />
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex flex-col gap-2">
            <button 
              onClick={toggleMute}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl border border-white/5 flex items-center justify-center gap-2 transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="text-xs font-bold">{isMuted ? 'UNMUTE' : 'MUTE'}</span>
            </button>
            <button 
              onClick={pauseGame}
              disabled={gameState === 'START' || gameState === 'GAME_OVER'}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl border border-white/5 flex items-center justify-center gap-2 transition-colors"
            >
              {gameState === 'PAUSED' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span className="text-xs font-bold">{gameState === 'PAUSED' ? 'RESUME' : 'PAUSE'}</span>
            </button>
            <button 
              onClick={startGame}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl border border-white/5 flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-xs font-bold">RESTART</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ icon, label, value, compact = false }: { icon: React.ReactNode, label: string, value: number | string, compact?: boolean }) {
  return (
    <div className={`bg-zinc-900/50 backdrop-blur-md rounded-xl border border-white/10 flex flex-col flex-1 lg:flex-none ${compact ? 'p-2 sm:p-3' : 'p-4'}`}>
      <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
        {icon} {label}
      </div>
      <div className={`${compact ? 'text-lg' : 'text-2xl'} font-mono font-bold tracking-tighter tabular-nums`}>
        {value}
      </div>
    </div>
  );
}

function ControlButton({ onClick, icon, className = "" }: { onClick: () => void, icon: React.ReactNode, className?: string }) {
  return (
    <button 
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`aspect-square bg-zinc-800 active:bg-zinc-700 rounded-lg border border-white/5 flex items-center justify-center transition-colors touch-none p-2 ${className}`}
    >
      {icon}
    </button>
  );
}
