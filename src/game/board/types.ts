export type Letter = {
  letter: string,
  visited: boolean,
  index: number
}

export type Row = {
  [key: number]: Letter
} & { index: number }

export type Board = {
  [key: number]: Row
} & { width: number }

export type Coordinates = {
  row: number,
  column: number
}

export const Direction = {
  North: 'north',
  East: 'east',
  South: 'south',
  West: 'west',
} as const

export const Directions = [
  Direction.North,
  Direction.East,
  Direction.South,
  Direction.West
] as const

export type DirectionT = typeof Direction[keyof typeof Direction]
