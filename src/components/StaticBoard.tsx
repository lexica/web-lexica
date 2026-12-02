import * as R from 'ramda'
import type { Board, Coordinates, Row } from '../game/board/types'

import './StaticBoard.css'
import { makeClasses } from '../util/classes'

const StaticLetter = ({ row, column, letter, highlighted = false }: Coordinates & { letter: string, highlighted?: boolean }) => {
  const classes = makeClasses({ name: 'highlighted', condition: highlighted ?? false }, `static-board-letter static-board-letter-${row}-${column}`)
  return (<div
    className={classes}
  >
    {letter.toLocaleUpperCase()}
  </div>)
}

const StaticRow = ({ index, width, enableHighlights, ...columns  }: Row & { width: number, enableHighlights: boolean }): JSX.Element => {
  return <div className='static-board-row'>{
    R.times((columnIdx) => {
      const { letter, visited } = columns[columnIdx]
      const highlighted = enableHighlights && visited
      return (<StaticLetter row={index} column={columnIdx} letter={letter} highlighted={highlighted} key={`static-letter-${index}-${columnIdx}`} />)
    }, width)
  }</div>
}

export type StaticBoardParams = {
  board: Board,
  enableHighlights?: boolean,
  /** @default {'title'} */
  fontSize?: 'normal' | 'title' | 'subscript'
}

const StaticBoard = (props: StaticBoardParams): JSX.Element => {
  const {
    board,
    enableHighlights = false,
    fontSize = 'title'
  } = props
  return <div className={`static-board font-size-${fontSize}`}>{R.times((rowIndex) => {
    return (<StaticRow {...board[rowIndex]} width={board.width} key={`static-row-${rowIndex}`} enableHighlights={enableHighlights} />)
  }, board.width)}</div>
}

export default StaticBoard
