
export type Point = {
  x: number;
  y: number;
};

export type Shape = number[][];

export type Piece = {
  pos: Point;
  shape: Shape;
  color: string;
};

export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
