export type NodeKind = "folder" | "note" | "fractal";
export type Tone = "warm" | "cool" | "ink" | "stone";

export type FsNode = {
  id: string;
  name: string;
  kind: NodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
  body?: string;
  children?: FsNode[];
};

export const ROOM_W = 1600;
export const ROOM_H = 1000;
export const STORAGE_KEY = "inward.fs.v1";
