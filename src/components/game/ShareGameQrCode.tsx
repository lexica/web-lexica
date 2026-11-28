import type { Ruleset } from '../../game/rules'
import { getSearchString } from '../../game/url'
import constants from '../../style/constants'
import { getAppBaseUrl, getBaseUrl } from '../../util/url'
import QrCode from '../QrCode'

export const Platform = {
  Android: 'android',
  Web: 'web'
} as const

export type PlatformType = typeof Platform[keyof typeof Platform]

const getMultiplayerUrl = (platform: PlatformType) => {
  switch (platform) {
    case Platform.Android:
      return `${getBaseUrl()}/m/`
    case Platform.Web:
      return `${getAppBaseUrl()}/multiplayer`
  }
}

export type ShareGameQrCodeProps = {
  platform: PlatformType
  rules: Ruleset
  board: string[]
  language: string
}

const ShareGameQrCode = ({
  board,
  rules,
  language,
  platform
}: ShareGameQrCodeProps) => {
  const search = getSearchString({
    board,
    language,
    ...rules,
  })

  const multiplayerUrl = getMultiplayerUrl(platform)

  return <QrCode
    info={`${multiplayerUrl}?${search}`}
    colors={{
      foreground: constants.colorBackgroundDark,
      background: constants.colorBackgroundLight
    }}
  />
}

export default ShareGameQrCode
