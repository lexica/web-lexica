import { useCallback, useContext, useMemo, useState } from 'react'
import CheckCircle from '@material-design-icons/svg/round/check_circle.svg'
import HighlightOff from '@material-design-icons/svg/round/highlight_off.svg'
import RotateRight from '@material-design-icons/svg/round/rotate_right.svg'

import { LetterScores, orderByWordScore } from "../game"
import ScoredWordList from './game/ScoredWordList'
import Score from './game/Score'
import { Rules } from '../game/rules'
import { Score as ScoreContext } from '../game/score'
import { makeClasses } from '../util/classes'
import Button, { ButtonThemeType } from './Button'

import './ResultsScreen.css'
import { Translations } from '../translations'
import { Guess } from '../game/guess'
import StaticBoard from './StaticBoard'
import { Hints, type HintState } from '../game/dictionary'
import { Direction, Directions, type Board, type Coordinates, type DirectionT } from '../game/board/types'
import { deepCopyBoard } from '../game/board/util'
import { logger } from '../util/logger'
import { Language } from '../game/language'

const Lists = {
  FoundWords:'found',
  MissedWords: 'missed'
} as const

type ListsType = typeof Lists[keyof typeof Lists]

type ListSelectorProps = {
  listName: ListsType,
  displayedList: ListsType,
  updateDisplayedList: (list: ListsType) => void,
}

const ListSelector = ({
  listName,
  displayedList,
  updateDisplayedList,
}: ListSelectorProps) => {
  const { translationsFn } = useContext(Translations)

  const selected = displayedList === listName
  const title = listName === Lists.FoundWords
    ? translationsFn('lexicaGameScreens.results.foundWords')
    : translationsFn('lexicaGameScreens.results.missedWords')

  const svg = listName === Lists.FoundWords ? CheckCircle : HighlightOff
  const theme = selected ? ButtonThemeType.Standard : ButtonThemeType.AltStandard

  const onClick = useCallback(() => updateDisplayedList(listName), [updateDisplayedList, listName])

  return <Button onClick={onClick} svg={svg} prompt={title} themeType={theme} roundedEdges={false}/>
}

function getBoardWithHighlight(board: Board, examples: HintState['examples'], word: string): Board {
  logger.debug(`getting highlighted word '${word}'`, examples)
  const copy = deepCopyBoard(board)
  const letterCoords = examples[word] ?? ([] as Coordinates[])
  for(const { row, column } of letterCoords) {
    copy[row][column].visited = true
  }
  return copy
}


const Results: React.FC = () => {
  const { foundWords, remainingWords } = useContext(ScoreContext)
  const { metadata } = useContext(Language)
  const { translationsFn } = useContext(Translations)
  const letterScores = useContext(LetterScores)
  const guessState = useContext(Guess)
  const hintState = useContext(Hints)
  const [[highlightedWord, highlightedIndex], setHighlightedWord] = useState<[string, number]>(['', -1])
  const [missedWordsRotation, setMissedWordsRotation] = useState<DirectionT>(Direction.North)
  const handleRotateMissedWordsBoard = useCallback(() => {
    setMissedWordsRotation(prev => {
      const maybeIdx = Directions.indexOf(prev)
      const index = maybeIdx < 0 ? 0 : maybeIdx
      return Directions[(index + 1) % Directions.length]
    })
  }, [setMissedWordsRotation])

  const unhighlightedBoard = useMemo(() => {
    const toReturn = deepCopyBoard(guessState.board)
    for(let i = 0; i < toReturn.width; i++) {
      for(let j = 0; j < toReturn.width; j++) {
        toReturn[i][j].visited = false
      }
    }
    return toReturn
  }, [guessState])
  const highlightedBoard = useMemo(
    () => getBoardWithHighlight(unhighlightedBoard, hintState.examples, highlightedWord),
    [unhighlightedBoard, hintState, highlightedWord],
  )

  const [displayedList, updateDisplayedList] = useState<ListsType>(Lists.FoundWords)
  const { score: scoreType } = useContext(Rules)
  const orderedFoundWords = useMemo(() => orderByWordScore(foundWords, scoreType, letterScores), [foundWords, scoreType, letterScores])
  const orderedMissedWords = useMemo(() => orderByWordScore(remainingWords, scoreType, letterScores), [remainingWords, scoreType, letterScores])

  const foundWordsClass = makeClasses('results-found-words', { condition: displayedList === Lists.MissedWords, name: 'disabled' })
  const missedWordsClass = makeClasses('results-missed-words', { condition: displayedList === Lists.FoundWords, name: 'disabled' })

  const listSelectorProps = { displayedList, updateDisplayedList }

  return <div className="results">
    <Score hideTime showPercent />
    <div className='titles'>
      <div
        className={displayedList === Lists.MissedWords ? 'disabled' : ''}
      >
        {translationsFn('lexicaGameScreens.results.foundWords')}
      </div>
      <div
        className={displayedList === Lists.FoundWords ? 'disabled' : ''}
      >
        {translationsFn('lexicaGameScreens.results.missedWords')}
      </div>
    </div>
    <div className='results-main-container'>
      <div className={foundWordsClass}>
        <ScoredWordList {...{
          scoredWords: orderedFoundWords,
          scoreType,
          definitionUrl: metadata.definitionUrl
        }}/>
      </div>
      <div className={missedWordsClass}>
        <div className="results-missed-words-board-and-board-options">
          <div className="results-missed-words-board-holder">
            <StaticBoard board={highlightedBoard} enableHighlights fontSize='normal' rotation={missedWordsRotation} />
          </div>
          <div className="results-missed-words-board-options">
            <Button
              prompt={translationsFn('lexicaGameScreens.inGame.rotateBoard')}
              svg={RotateRight}
              onClick={handleRotateMissedWordsBoard}
            />
          </div>
        </div>
        <ScoredWordList {...{
          scoredWords: orderedMissedWords,
          scoreType,
          handleHighlightWord: (word: string, idx: number) => setHighlightedWord((prev) => {
            const [__, prevIdx] = prev
            if (prevIdx === idx) return ['', -1]

            return [word, idx]
          }),
          highlightedIndex,
          definitionUrl: metadata.definitionUrl
        }}/>
      </div>
    </div>
    <div className='results-list-selector'>
      <ListSelector {...{ ...listSelectorProps, listName: Lists.FoundWords }}/>
      <ListSelector {...{ ...listSelectorProps, listName: Lists.MissedWords,  }}/>
    </div>
  </div>
}

export default Results
