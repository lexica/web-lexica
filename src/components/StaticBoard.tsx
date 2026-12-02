import * as R from 'ramda'
import { Direction, type Board, type Coordinates, type DirectionT } from '../game/board/types'

import './StaticBoard.css'
import { makeClasses } from '../util/classes'
import { useCallback } from 'react'
import { getRotatedCoords as getRotatedCoordsFull } from '../game/board/util'

const StaticLetter = ({ row, column, letter, highlighted = false }: Coordinates & { letter: string, highlighted?: boolean }) => {
  const classes = makeClasses({ name: 'highlighted', condition: highlighted ?? false }, `static-board-letter static-board-letter-${row}-${column}`)
  return (<div
    className={classes}
  >
    {letter.toLocaleUpperCase()}
  </div>)
}

export type StaticBoardParams = {
  board: Board,
  enableHighlights?: boolean,
  /** @default {'title'} */
  fontSize?: 'normal' | 'title' | 'subscript'
  rotation?: DirectionT
}

const StaticBoard = (props: StaticBoardParams): JSX.Element => {
  const {
    board,
    enableHighlights = false,
    fontSize = 'title',
    rotation = Direction.North,
  } = props

  const getRotatedCoords = useCallback((row: number, column: number): ReturnType<typeof getRotatedCoordsFull> => {
    return getRotatedCoordsFull(row, column, rotation, board.width)
  }, [board.width, rotation])
  
  return <div className={`static-board font-size-${fontSize}`}>{
    R.times((rowIndex) => <div className='static-board-row' key={`static-row-${rowIndex}`}>
    {R.times((columnIndex) => {
      const [row, column] = getRotatedCoords(rowIndex, columnIndex)
      const { letter, visited } = board[row][column]
      const highlighted = enableHighlights && visited
      return <StaticLetter row={row} column={column} letter={letter} highlighted={highlighted} key={`static-letter-${rowIndex}-${columnIndex}`}/>
    }, board.width)
  }</div>, board.width)}</div>
}

export default StaticBoard
