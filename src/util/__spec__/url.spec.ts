import {
  beforeAll,
  afterAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { __test, isValidGamePath } from '../url'

const {
  stripBasepathFromPath
} = __test

describe('url', () => {
  describe('stripBasepathFromPath', () => {
    beforeAll(() => vi.stubEnv('BASE_URL', '/web-lexica/'))
    afterAll(() => vi.unstubAllEnvs())

    it('turns "/web-lexica/basepath/" into "basepath"', () => {
      const test = '/web-lexica/basepath/'
      const expected = 'basepath'
      expect(stripBasepathFromPath(test)).toBe(expected)
    })
    it('turns "/basepath/" into "basepath"', () => {
      const test = '/basepath/'
      const expected = 'basepath'
      expect(stripBasepathFromPath(test)).toBe(expected)
    })
    it('turns "/path/segments/" into "path/segments"', () => {
      const test = '/path/segments/'
      const expected = 'path/segments'
      expect(stripBasepathFromPath(test)).toBe(expected)
    })
    it('does not turn invalid "//path/segments//" into valid "path/segments"', () => {
      const test = '//path/segments//'
      const expected = 'path/segments'
      expect(stripBasepathFromPath(test)).not.toBe(expected)
    })
  })
  describe('#isValidGamePath', () => {
    const basePath = '/web-lexica/'
    beforeAll(() => vi.stubEnv('BASE_URL', basePath))
    afterAll(() => vi.unstubAllEnvs())
    describe.for([
        ['singleplayer'],
        ['multiplayer'],
    ])('For the valid path `%s`', ([path]) => {
      const query = 'b=cCx0LG4sZSxiLHQsdyxlLG4sbyxhLGQsbCxpLHIscw&l=en_US&t=180&s=w&m=3&mv=20017&v=20017'
      it(`works with the full base-path: '${basePath}'`, () => {
        const fullPath = `${basePath}${path}?${query}`
        expect(isValidGamePath(fullPath)).toEqual(true)
      })
      it('works with a slash prefix', () => {
        const fullPath = `/${path}?${query}`
        expect(isValidGamePath(fullPath)).toEqual(true)
      })
      it('works with only a trailing slash', () => {
        const fullPath = `${path}/?${query}`
        expect(isValidGamePath(fullPath)).toEqual(true)
      })
      it(`works with the full base-path: '${basePath}' and a trailing slash`, () => {
        const fullPath = `${basePath}${path}/?${query}`
        expect(isValidGamePath(fullPath)).toEqual(true)
      })
    })
  })
})
