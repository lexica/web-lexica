import * as R from 'ramda'

// Taken from https://github.com/zloirock/core-js/blob/2014872e11b703171fb32790f0c79db20e7d9e86/packages/core-js/modules/es.escape.js
// Used under the MIT license. adapted for project use. We would prefer to just use RegExp.escape
const ControlEscape = {
  '\u0009': 't',
  '\u000A': 'n',
  '\u000B': 'v',
  '\u000C': 'f',
  '\u000D': 'r'
}

const escapeChar = (chr: string) => {
  var hex = chr.charCodeAt(0).toString(16)
  return hex.length < 3 ? '\\x' + hex.padStart(2, '0') : '\\u' + hex.padStart(4, '0')
}

const WHITESPACES = ('\u0009\u000A\u000B\u000C\u000D\u0020\u00A0\u1680\u2000\u2001\u2002' +
  '\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u202F\u205F\u3000\u2028\u2029\uFEFF')
const FIRST_DIGIT_OR_ASCII = /^[0-9a-z]/i
var SYNTAX_SOLIDUS = /^[$()*+./?[\\\]^{|}]/
var OTHER_PUNCTUATORS_AND_WHITESPACES = RegExp('^[!"#%&\',\\-:;<=>@`~' + WHITESPACES + ']')

// `RegExp.escape` method
// https://tc39.es/ecma262/#sec-regexp.escape
const escapePF = (S: string) => {
  const length = S.length
  const result: string[] = Array(length)

  for (let i = 0; i < length; i++) {
    const chr = S.charAt(i)
    if (i === 0 && FIRST_DIGIT_OR_ASCII.exec(chr)) {
      result[i] = escapeChar(chr)
    } else if (ControlEscape.hasOwnProperty(chr)) {
      result[i] = '\\' + ControlEscape[chr as keyof typeof ControlEscape]
    } else if (SYNTAX_SOLIDUS.exec(chr)) {
      result[i] = '\\' + chr
    } else if (OTHER_PUNCTUATORS_AND_WHITESPACES.exec(chr)) {
      result[i] = escapeChar(chr)
    } else {
      var charCode = chr.charCodeAt(0)
      // single UTF-16 code unit
      if ((charCode & 0xF800) !== 0xD800) result[i] = chr
      // unpaired surrogate
      else if (charCode >= 0xDC00 || i + 1 >= length || (S.charCodeAt(i + 1) & 0xFC00) !== 0xDC00) result[i] = escapeChar(chr)
      // surrogate pair
      else {
        result[i] = chr
        result[++i] = S.charAt(i)
      }
    }
  }

  return result.join('')
}
// END core-js pollyfill

type RegExpWithEscape = typeof RegExp & { escape: (toEscape: string) => string }

const RegEx = RegExp as unknown as RegExpWithEscape

/** @description Escape any regex symbols in the given string **/
export const escape = (toEscape: string) => (typeof RegEx?.escape === 'function') ? RegEx.escape(toEscape) : escapePF(toEscape)

export const removePrefix = (target: string, toRemove: string) => {
  return target.replace(new RegExp(`^${escape(toRemove)}`), '')
}

export const removeSuffix = (target: string, toRemove: string) => {
  return target.replace(new RegExp(`${escape(toRemove)}$`), '')
}

export const fp = {
  removePrefix: R.curryN(2, (prefix: string, target: string) => removePrefix(target, prefix)),
  removeSuffix: R.curryN(2, (suffix: string, target) => removeSuffix(target, suffix)),
}
