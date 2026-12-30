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

import { Feedback, feedbackSchema } from './feedback'
import { FeedbackTypes } from '../constants/feedback'
import { assertSnapshot, validationMessage } from './validate-utils.test'

describe('feedback', () => {
  const ajv = new Ajv()
  const validate = ajv.compile<Feedback>(feedbackSchema)

  it('match schema', () => {
    assertSnapshot('feedback', feedbackSchema)
  })

  it('validate - only required fields', () => {
    const feedback: Feedback = {
      type: FeedbackTypes.ISSUE,
      description: 'My useful feedback',
    }

    assert.ok(validate(feedback), validationMessage(validate.errors))
  })
})
