import * as R from 'ramda'
import Visibility from '@material-design-icons/svg/round/visibility.svg'
import Book from '@material-design-icons/svg/round/book.svg'
import { useCallback, useContext } from 'react';

import { LetterScores, scoreWord } from '../../game';
import { Rules } from '../../game/rules'

import './ScoredWordList.css'
import { makeClasses } from '../../util/classes';
import Svg from '../Svg';
import { Translations } from '../../translations';
import { MaybeRender } from '../../util/elements';

export type ScoredWordsProps = { scoredWords: string[], handleHighlightWord?: (word: string, index: number) => void, highlightedIndex?: number, definitionUrl?: string }

type ScoredWordProps = {
  word: string,
  handleHighlight?: (word: string, index: number) => void,
  index: number,
  isHighlighted: boolean, 
  score: number,
  enableDefinitions: boolean,
  handleDefinitionRequest: (word: string) => void,
}

const ScoredWord = (props: ScoredWordProps): React.JSX.Element => {
  const {
    word,
    handleHighlight,
    index,
    isHighlighted,
    score,
    enableDefinitions,
    handleDefinitionRequest,
  } = props
  const { translationsFn } = useContext(Translations)
  const canHighlight = handleHighlight !== undefined
  const classes = makeClasses({ condition: isHighlighted, name: 'highlighted' }, 'scored-words-word-container', { condition: canHighlight, name: 'can-highlight' })

  return <div
    className={classes}
    onClick={() => { if (canHighlight) { handleHighlight(word, index) } }}
    >
    <div className="scored-words-word">{word.toUpperCase()}</div>
    <div className="scored-words-score">
    +{score}
    </div>
    <MaybeRender maybeRender={canHighlight} >
      <div className="scored-words-view-word-hint">
        <Svg.CSS
          title={translationsFn('lexicaGameScreens.results.viewWord')}
          svg={Visibility}
        />
      </div>
    </MaybeRender>
    <MaybeRender maybeRender={enableDefinitions} >
      <div
        className="scored-words-view-word-definition"
        onClick={() => handleDefinitionRequest(word)}
      >
        <Svg.CSS
          svg={Book}
        />
      </div>
    </MaybeRender>
  </div>
}

const ScoredWords: React.FC<ScoredWordsProps> = ({ scoredWords, handleHighlightWord = undefined, highlightedIndex = -1, definitionUrl }) => {
  const { score: scoreType } = useContext(Rules)
  const letterScores = useContext(LetterScores)
  const doesHighlight = handleHighlightWord !== undefined ? 1 : 0
  const doesDefinitions = definitionUrl ? 1 : 0
  const colCount = ['two', 'three', 'four'][doesHighlight + doesDefinitions]

  const mapWithIndex = R.addIndex<string, JSX.Element>(R.map)

  const enableDefinitions = definitionUrl !== undefined && definitionUrl.length > 0
  const handleDefinitionRequest = useCallback((word: string) => {
    if (definitionUrl === undefined || !definitionUrl.length) {
      return
    }
    const wordDefinitionUrl = definitionUrl.replace('%s', encodeURIComponent(word))
    window.open(wordDefinitionUrl, '_blank')
    return
  }, [definitionUrl])

  const classes = makeClasses('scored-words-container', 'scrollbar', `${colCount}-column`)
  return  <div className={classes}>
    {mapWithIndex(
      (word: string, idx: number) => (<ScoredWord
        index={idx}
        word={word}
        isHighlighted={highlightedIndex === idx}
        score={scoreWord(word, scoreType, letterScores)}
        handleHighlight={handleHighlightWord}
        key={idx}
        enableDefinitions={enableDefinitions}
        handleDefinitionRequest={handleDefinitionRequest}
      />),
      scoredWords,
    )}
  </div>
}

export default ScoredWords
