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
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { DefinedError, ErrorObject } from 'ajv'

const SNAPSHOTS_DIR = path.resolve(__dirname, '../../snapshots')

/** Compares `value` with `snapshots/<name>.json`. Run `pnpm test:snapshot` to update the files. */
export function assertSnapshot(name: string, value: unknown): void {
  const file = path.join(SNAPSHOTS_DIR, `${name}.json`)
  const actual = `${JSON.stringify(value, null, 2)}\n`

  if (process.env.UPDATE_SNAPSHOTS) {
    fs.writeFileSync(file, actual)
    return
  }

  assert.strictEqual(actual, fs.readFileSync(file, 'utf8'))
}

export function validationMessage(errors?: ErrorObject[] | null): string {
  let message = ''
  if (!errors) {
    return message
  }
  for (const error of errors as DefinedError[]) {
    message += `${error.message} (${error.instancePath})`
  }
  return message
}

export type PatternTest = {
  name: string
  items: string[]
  assertion: 'ok' | 'notOk'
}

export function createTestsRegex(tests: PatternTest[], regex: RegExp): void {
  for (const test of tests) {
    describe(test.name, () => {
      test.items.forEach(item => {
        it(item, () => {
          assert.strictEqual(regex.test(item), test.assertion === 'ok')
        })
      })
    })
  }
}
