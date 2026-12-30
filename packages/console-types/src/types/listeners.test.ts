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

import Ajv from 'ajv'
import assert from 'node:assert'
import { describe, it } from 'node:test'

import ajvConsoleErrors from '../plugins/ajv-console-errors'
import { listeners } from './listeners'
import { assertSnapshot, validationMessage } from './validate-utils.test'

const LISTENERS = {
  'my-listener': {
    name: 'my-listener',
    port: 80,
    description: 'My listener',
    selectedByDefault: false,
    readonly: true,
  },
  'another-listener': {
    name: 'another-listener',
    port: '{{PORT}}',
  },
}

describe('listeners schema', () => {
  const ajv = new Ajv({ allErrors: true })
  ajvConsoleErrors(ajv)
  const validateListeners = ajv.compile(listeners)

  it('match snapshot', () => {
    assertSnapshot('listeners', listeners)
  })

  describe('correctly validates listeners', () => {
    const testCases = [
      {
        desc: 'base listeners',
        listeners: LISTENERS,
      },
    ]

    testCases.forEach(({ desc, listeners }) => {
      it(desc, () => {
        assert.ok(validateListeners(listeners), validationMessage(validateListeners.errors))
      })
    })
  })

  it('do not validate incorrect ports', () => {
    const testListener = {
      'custom': {
        name: 'custom',
        port: 'aaa',
      },
    }

    assert.ok(!validateListeners(testListener))
  })
})
