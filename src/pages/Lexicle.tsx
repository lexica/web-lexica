import Calendar from '@material-design-icons/svg/round/calendar_today.svg'
import Shuffle from '@material-design-icons/svg/round/shuffle.svg'
import { useCallback, useContext, useMemo } from 'react'
import { Route, Routes } from 'react-router-dom'
import Unchecked from '@material-design-icons/svg/round/check_box_outline_blank.svg'
import Checked from '@material-design-icons/svg/round/check_box.svg'
import Button, { ButtonFontSizing } from '../components/Button'
import MainTitle from '../components/MainTitle'
import Random from './lexicle/Random'
import WordOfTheDay from './lexicle/WordOfTheDay'
import { logger } from '../util/logger'
import Shared from './lexicle/Shared'
import { storage, useStorage } from '../util/storage'

import './Lexicle.css'
import { Translations } from '../translations'
import { getAppBasePath } from '../util/url'

const LocalStorage = { UseWordleWords: 'use-wordle-words' } as const

const toggleUseWordleWords = (initialValue: boolean) => {
    const storedValue = storage.get<boolean>({ key: LocalStorage.UseWordleWords })
    const previousValue = storedValue === null ? initialValue : storedValue
    storage.set(LocalStorage.UseWordleWords, !previousValue)
}

const ChooseGameMode = (): JSX.Element => {
  const { translationsFn } = useContext(Translations)
  const defaultUseWordleWords = /^en\b/.test(navigator.language)
  const useWordleWords = useStorage(LocalStorage.UseWordleWords, defaultUseWordleWords)
  const handleUseWordleWordList = useCallback(() => toggleUseWordleWords(defaultUseWordleWords), [defaultUseWordleWords])

  const basePath = useMemo(() => `${getAppBasePath()}/lexicle${useWordleWords ? '/with-wordle-words' : ''}`, [useWordleWords])
  const buttonSize = ButtonFontSizing.Title

  return <div className='lexicle-choose-game-mode'>
    <div className='lexicle-title'>
      <MainTitle title='lexicle'/>
    </div>
    <div className="lexicle-game-buttons">
        <Button
          to={`${basePath}/word-of-the-day`}
          prompt={translationsFn('pages.lexicle.wordOfTheDay')}
          svg={Calendar}
          fontSizing={buttonSize}
        />
        <Button
          to={`${basePath}/random`}
          prompt={translationsFn('pages.lexicle.random')}
          svg={Shuffle}
          fontSizing={buttonSize}
        />
        <Button
          onClick={handleUseWordleWordList}
          prompt={translationsFn('pages.lexicle.useWordleWordList')}
          svg={useWordleWords ? Checked : Unchecked}
          fontSizing={buttonSize}
        />
      </div>
    </div>
}

const Lexicle = (): JSX.Element => {
  logger.debug('Reloading lexicle main screen')
  return <div className='lexicle'>
    <Routes >
      <Route path="/" element={<ChooseGameMode/>} />
      <Route path="/random" element={<Random />} />
      <Route path="/with-wordle-words/random" element={<Random useWordleWords/>} />
      <Route path="/word-of-the-day" element={<WordOfTheDay />} />
      <Route path="/with-wordle-words/word-of-the-day" element={<WordOfTheDay useWordleWords/>} />
      <Route path="/shared/*" element={<Shared/>} />
    </Routes>
  </div>
}

export default Lexicle
