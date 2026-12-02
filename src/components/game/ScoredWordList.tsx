import * as R from 'ramda'
import Visibility from '@material-design-icons/svg/round/visibility.svg'
import { useContext } from 'react';

import { LetterScores, orderByWordScore, scoreWord } from '../../game';
import { Rules } from '../../game/rules'
import Button from '../Button';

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
    <div className="scored-words-word">{word}</div>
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
  const showHighlightButton = handleHighlightWord !== undefined
  const letterScores = useContext(LetterScores)
  const orderedWords = orderByWordScore(scoredWords, scoreType, letterScores)
  // const highlightWord = (handleHighlightWord || function(_word: string) {})

  const mapWithIndex = R.addIndex<string, JSX.Element>(R.map)

  // const makeScoredWord = (word: string, index: number) =>  <div className="scored-words-word" key={index}>{word.toUpperCase()}</div> 
  // const makeScore = (word: string, index: number) => <div className="scored-words-score" key={index}>+{scoreWord(word, scoreType, letterScores)}</div>
  // const makeHighlightWord = (word: string, index: number) => <div className="scored-words-highlight-word" key={index}><Button onClick={() => highlightWord(word)} svg={Visibility} prompt="" roundedEdges /></div>

  /* return <div className="scored-words-container scrollbar">
    <div className="scored-words-words">{mapWithIndex(makeScoredWord, orderedWords)}</div>
    {showHighlightButton ? <div className="scored-words-highlighter-button-container">{mapWithIndex(makeHighlightWord, orderedWords)}</div> : ''}
    <div className="scored-words-scores">{mapWithIndex(makeScore, orderedWords)}</div>
    </div> */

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
