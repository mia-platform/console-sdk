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

import { APIKey, apiKey } from './apikeys'
import ajvConsoleErrors from '../plugins/ajv-console-errors'
import { validationMessage } from './validate-utils.test'

const apiKeyData: APIKey = {
  secret: 'secret',
  active: true,
  clientType: 'clientType',
}

describe('api keys', () => {
  const ajv = new Ajv()
  ajvConsoleErrors(ajv)
  const validate = ajv.compile<APIKey>(apiKey)

  it('only required fields', () => {
    assert.ok(validate(apiKeyData), validationMessage(validate.errors))
  })

  it('all fields', () => {
    const fullApiKey: Required<APIKey> = {
      ...apiKeyData,
      description: 'test',
    }
    assert.ok(validate(fullApiKey), validationMessage(validate.errors))
  })
})
