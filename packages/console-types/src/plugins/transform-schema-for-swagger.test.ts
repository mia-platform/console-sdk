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
import { FastifySchema } from 'fastify'
import assert from 'node:assert'
import { describe, it } from 'node:test'

import { VALIDATION_ERROR_ID } from '../strings'
import ajvConsoleErrors from './ajv-console-errors'
import transform from './transform-schema-for-swagger'

describe('transform schema', () => {
  const url = 'my-url'

  const ajv = new Ajv()
  ajvConsoleErrors(ajv)

  it('remove VALIDATION_ERROR_ID if present', () => {
    const jsonSchema = {
      type: 'string',
      [VALIDATION_ERROR_ID]: 'resourceName.patternError',
    } as FastifySchema
    const schema = transform({ schema: jsonSchema, url })

    assert.deepStrictEqual(schema, {
      schema: {
        type: 'string',
      },
      url,
    })
  })

  it('noop if VALIDATION_ERROR_ID not present', () => {
    const jsonSchema = {
      type: 'string',
    } as FastifySchema
    const schema = transform({ schema: jsonSchema, url })

    assert.deepStrictEqual(schema, {
      schema: {
        type: 'string',
      },
      url,
    })
  })
})
