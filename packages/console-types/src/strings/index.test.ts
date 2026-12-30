/**
 * Copyright 2024 Mia srl
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import assert from 'node:assert'
import { describe, it } from 'node:test'

import strings, { mergeStringsWithDefault } from '.'

describe('existing keys', () => {
  it('all strings translated', () => {
    Object.keys(strings.en).forEach((key) => {
      assert.ok(Object.keys(strings.it).includes(key))
    })
  })
})

describe('merge function', () => {
  it('it correctly merge when input messages are empty', () => {
    const mergedMessages = mergeStringsWithDefault()
    assert.deepStrictEqual(mergedMessages, strings)
  })

  it('it correctly merges when input messages contain not handled languages', () => {
    const mergedMessages = mergeStringsWithDefault({ fr: { 'string.yes': 'oui' } })

    assert.deepStrictEqual(mergedMessages, {
      ...strings,
      fr: {
        'string.yes': 'oui',
      },
    })
  })

  it('it correctly merges', () => {
    const mergedMessages = mergeStringsWithDefault({
      en: {
        'string.yes': 'Yes',
      },
      it: {
        'string.yes': 'Si',
      },
      fr: {
        'string.yes': 'oui',
      },
    })

    assert.deepStrictEqual(mergedMessages, {
      it: {
        ...strings.it,
        'string.yes': 'Si',
      },
      en: {
        ...strings.en,
        'string.yes': 'Yes',
      },
      fr: {
        'string.yes': 'oui',
      },
    })
  })

  it('it correctly merges and overwrite default with input messages', () => {
    assert.ok(Object.keys(strings.en).includes('endpoint.basePath.patternError'))
    assert.ok(Object.keys(strings.it).includes('endpoint.basePath.patternError'))

    const mergedMessages = mergeStringsWithDefault({
      en: {
        'string.yes': 'Yes',
        'endpoint.basePath.patternError': 'Error!',
      },
      it: {
        'string.yes': 'Si',
        'endpoint.basePath.patternError': 'Errore!',
      },
      fr: {
        'string.yes': 'oui',
        'endpoint.basePath.patternError': 'Erreur!',
      },
    })

    assert.deepStrictEqual(mergedMessages, {
      en: {
        ...strings.en,
        'string.yes': 'Yes',
        'endpoint.basePath.patternError': 'Error!',
      },
      it: {
        ...strings.it,
        'string.yes': 'Si',
        'endpoint.basePath.patternError': 'Errore!',
      },
      fr: {
        'string.yes': 'oui',
        'endpoint.basePath.patternError': 'Erreur!',
      },
    })
  })
})
