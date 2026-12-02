import type { CSSProperties } from "react"
import constants, { useConstants } from "../style/constants"

export type SvgProps = {
  title: string,
  width: number | string,
  height: number | string,
  fill: string
}

export type CustomizableProps = {
  svg: string,
  props: {
    title: string,
    width?: number | string,
    height?: number | string,
    fill?: string
  },
  style?: CSSProperties
}

const Customizable = ({ svg, props, style }: CustomizableProps): JSX.Element => {
  const { fontSize } = useConstants()
  const defaults: Omit<SvgProps, 'title'> = {
    width: fontSize,
    height: fontSize,
    fill: constants.colorContentDark
  }

  const withOverrides: SvgProps = { ...defaults, ...props }
  return <div
    className="svg-div"
    style={{
      ...style,
      width: withOverrides.width,
      height: withOverrides.height,
      backgroundColor: withOverrides.fill,
      maskImage: `url("${svg}")`,
      maskRepeat: 'no-repeat',
      maskSize: "cover"
    }}
    aria-label={props.title || ""}
  />
}

const CSS = ({ svg, title }: { svg: string, title?: string }) => {
  return <div
    style={{
      maskImage: `url("${svg}")`,
      maskRepeat: 'no-repeat',
      maskSize: "cover"
    }}
    aria-label={title ?? ''}
    className="svg-div-css"
  />
}

export type StandardProps = {
  svg: string,
  title: string
}

const Standard = ({ svg, title }: StandardProps) => <Customizable svg={svg} props={{ title }}/>

const Svg = {
  Customizable,
  Standard,
  /**
  * Svg that is explicitly un-styled by default. Is given the css class name `svg-div-css`. It inlines everything that makes a div-based SVG work, but otherwise leaves it up to you to do the rest.
  * `width`, `height` and `background-color` should be set by the users of this component
  */
  CSS,
}

export default Svg
