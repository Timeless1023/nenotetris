
import { useState, useEffect, useCallback, useRef } from 'react';
import { COLS, ROWS, SHAPES, COLORS, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED } from '../constants';
import { Point, Piece, GameState, Shape } from '../types';
import { soundService } from '../services/soundService';

const createEmptyGrid = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const getRandomPiece = (): Piece => {
  const keys = Object.keys(SHAPES);
  const type = keys[Math.floor(Math.random() * keys.length)];
  return {
    pos: { x: Math.floor(COLS / 2) - Math.floor(SHAPES[type][0].length / 2), y: 0 },
    shape: SHAPES[type],
    color: COLORS[type as keyof typeof COLORS],
  };
};

export const useTetris = () => {
  const [grid, setGrid] = useState<(string | 0)[][]>(createEmptyGrid());
  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [nextPiece, setNextPiece] = useState<Piece>(getRandomPiece());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState<GameState>('START');
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const requestRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const checkCollision = (piece: Piece, newPos: Point, newShape?: Shape) => {
    const shape = newShape || piece.shape;
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x] !== 0) {
          const nextX = newPos.x + x;
          const nextY = newPos.y + y;
          if (
            nextX < 0 ||
            nextX >= COLS ||
            nextY >= ROWS ||
            (nextY >= 0 && grid[nextY][nextX] !== 0)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const rotate = (shape: Shape) => {
    const newShape = shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
    return newShape;
  };

  const handleRotate = () => {
    if (!activePiece || gameState !== 'PLAYING') return;
    const newShape = rotate(activePiece.shape);
    if (!checkCollision(activePiece, activePiece.pos, newShape)) {
      setActivePiece({ ...activePiece, shape: newShape });
      soundService.playRotate();
    }
  };

  const move = (dir: Point) => {
    if (!activePiece || gameState !== 'PLAYING') return;
    const newPos = { x: activePiece.pos.x + dir.x, y: activePiece.pos.y + dir.y };
    if (!checkCollision(activePiece, newPos)) {
      setActivePiece({ ...activePiece, pos: newPos });
      soundService.playMove();
      return true;
    }
    return false;
  };

  const lockPiece = useCallback(() => {
    if (!activePiece) return;
    const newGrid = grid.map((row) => [...row]);
    activePiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = activePiece.pos.y + y;
          const gridX = activePiece.pos.x + x;
          if (gridY >= 0) {
            newGrid[gridY][gridX] = activePiece.color;
          }
        }
      });
    });

    // Clear lines
    let clearedLines = 0;
    const filteredGrid = newGrid.filter((row) => {
      const isFull = row.every((cell) => cell !== 0);
      if (isFull) clearedLines++;
      return !isFull;
    });

    while (filteredGrid.length < ROWS) {
      filteredGrid.unshift(Array(COLS).fill(0));
    }

    if (clearedLines > 0) {
      soundService.playLineClear();
      const points = [0, 100, 300, 500, 800][clearedLines] * level;
      setScore((prev) => prev + points);
      setLines((prev) => {
        const newLines = prev + clearedLines;
        if (Math.floor(newLines / 10) > Math.floor(prev / 10)) {
          setLevel((l) => l + 1);
          setSpeed((s) => Math.max(MIN_SPEED, s * SPEED_INCREMENT));
          soundService.playLevelUp();
        }
        return newLines;
      });
    } else {
      soundService.playDrop();
    }

    setGrid(filteredGrid);
    
    // Check game over
    const next = nextPiece;
    if (checkCollision(next, next.pos)) {
      setGameState('GAME_OVER');
      setActivePiece(null);
      soundService.playGameOver();
    } else {
      setActivePiece(next);
      setNextPiece(getRandomPiece());
    }
  }, [activePiece, grid, nextPiece, level]);

  const drop = useCallback(() => {
    if (!move({ x: 0, y: 1 })) {
      lockPiece();
    }
  }, [move, lockPiece]);

  const hardDrop = () => {
    if (!activePiece || gameState !== 'PLAYING') return;
    let newY = activePiece.pos.y;
    while (!checkCollision(activePiece, { x: activePiece.pos.x, y: newY + 1 })) {
      newY++;
    }
    const finalPiece = { ...activePiece, pos: { x: activePiece.pos.x, y: newY } };
    setActivePiece(finalPiece);
    // We need to lock it immediately, but state update is async. 
    // For simplicity, we'll let the next tick handle it or force it.
    // Actually, let's just update grid directly for hard drop to feel snappy.
    const newGrid = grid.map((row) => [...row]);
    finalPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = finalPiece.pos.y + y;
          const gridX = finalPiece.pos.x + x;
          if (gridY >= 0) newGrid[gridY][gridX] = finalPiece.color;
        }
      });
    });

    let clearedLines = 0;
    const filteredGrid = newGrid.filter((row) => {
      const isFull = row.every((cell) => cell !== 0);
      if (isFull) clearedLines++;
      return !isFull;
    });
    while (filteredGrid.length < ROWS) filteredGrid.unshift(Array(COLS).fill(0));
    
    if (clearedLines > 0) {
      soundService.playLineClear();
      const points = [0, 100, 300, 500, 800][clearedLines] * level;
      setScore((prev) => prev + points);
      setLines((prev) => {
        const newLines = prev + clearedLines;
        if (Math.floor(newLines / 10) > Math.floor(prev / 10)) {
          setLevel((l) => l + 1);
          setSpeed((s) => Math.max(MIN_SPEED, s * SPEED_INCREMENT));
          soundService.playLevelUp();
        }
        return newLines;
      });
    } else {
      soundService.playDrop();
    }
    setGrid(filteredGrid);
    const next = nextPiece;
    if (checkCollision(next, next.pos)) {
      setGameState('GAME_OVER');
      setActivePiece(null);
      soundService.playGameOver();
    } else {
      setActivePiece(next);
      setNextPiece(getRandomPiece());
    }
  };

  const startGame = () => {
    setGrid(createEmptyGrid());
    setScore(0);
    setLines(0);
    setLevel(1);
    setSpeed(INITIAL_SPEED);
    const first = getRandomPiece();
    setActivePiece(first);
    setNextPiece(getRandomPiece());
    setGameState('PLAYING');
  };

  const pauseGame = () => {
    if (gameState === 'PLAYING') setGameState('PAUSED');
    else if (gameState === 'PAUSED') setGameState('PLAYING');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;
      switch (e.key) {
        case 'ArrowLeft': move({ x: -1, y: 0 }); break;
        case 'ArrowRight': move({ x: 1, y: 0 }); break;
        case 'ArrowDown': drop(); break;
        case 'ArrowUp': handleRotate(); break;
        case ' ': hardDrop(); break;
        case 'p': pauseGame(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, move, drop, handleRotate, hardDrop]);

  const update = useCallback((time: number) => {
    if (gameState === 'PLAYING') {
      const deltaTime = time - lastTimeRef.current;
      if (deltaTime > speed) {
        drop();
        lastTimeRef.current = time;
      }
    }
    requestRef.current = requestAnimationFrame(update);
  }, [gameState, speed, drop]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [update]);

  return {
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
  };
};
