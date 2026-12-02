import * as R from 'ramda'
import Visibility from '@material-design-icons/svg/round/visibility.svg'
import { useContext } from 'react';

import { LetterScores, scoreWord } from '../../game';
import { Rules } from '../../game/rules'

import './ScoredWordList.css'
import { makeClasses } from '../../util/classes';
import Svg from '../Svg';
import { Translations } from '../../translations';
import { MaybeRender } from '../../util/elements';

export type ScoredWordsProps = { scoredWords: string[], handleHighlightWord?: (word: string, index: number) => void, highlightedIndex?: number }

const ScoredWord = ({ word, handleHighlight, index, isHighlighted, score }: { word: string, handleHighlight?: (word: string, index: number) => void, index: number, isHighlighted: boolean, score: number }): React.JSX.Element => {
  const { translationsFn } = useContext(Translations)
  const canHighlight = handleHighlight !== undefined
  const classes = makeClasses({ condition: isHighlighted, name: 'highlighted' }, 'scored-words-word-container')

  return <div
    className={classes}
    onClick={() => { if (canHighlight) { handleHighlight(word, index) } }}
    >
    <div className="scored-words-word">{word.toUpperCase()}</div>
    <MaybeRender maybeRender={canHighlight} >
      <div className="scored-words-view-word-hint">
        <Svg.CSS
          title={translationsFn('lexicaGameScreens.results.viewWord')}
          svg={Visibility}
        />
      </div>
    </MaybeRender>
    <div className="scored-words-score">
    +{score}
    </div>
  </div>
}

const ScoredWords: React.FC<ScoredWordsProps> = ({ scoredWords, handleHighlightWord = undefined, highlightedIndex = -1 }) => {
  const { score: scoreType } = useContext(Rules)
  const letterScores = useContext(LetterScores)

  const mapWithIndex = R.addIndex<string, JSX.Element>(R.map)


  const classes = makeClasses('scored-words-container', 'scrollbar', { condition: handleHighlightWord !== undefined, true: 'three-column', false: 'two-column' })
  return  <div className={classes}>
    {mapWithIndex(
      (word: string, idx: number) => (<ScoredWord
        index={idx}
        word={word}
        isHighlighted={highlightedIndex === idx}
        score={scoreWord(word, scoreType, letterScores)}
        handleHighlight={handleHighlightWord}
        key={idx}
      />),
      scoredWords,
    )}
  </div>
}

export default ScoredWords
