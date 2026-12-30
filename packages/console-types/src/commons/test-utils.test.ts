/**
 * Copyright 2025 Mia srl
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
import addFormats from 'ajv-formats'

/**
 * Validate the content of the `examples` keywords at any level of a JSON Schema against the portion of the schema it
 * is exemplifying.
 *
 * @param {object} schema The schema to check
 * @returns {void}
 * @throws If any check fails
 */
export const validateJsonSchemaExamples = (schema: object): void => {
  const ajv = new Ajv({ addUsedSchema: false })
  addFormats(ajv)

  const validateExamples = (node: unknown, path: string): void => {
    if (typeof node !== 'object' || node === null) { return }

    if ('examples' in node && Array.isArray(node.examples)) {
      const validate = ajv.compile(node)

      node.examples.forEach((example, idx) => {
        if (!validate(example)) {
          throw new Error(`Example at "${path}/examples/${idx}" does not follow its own schema: ${JSON.stringify(validate.errors)}`)
        }
      })
    }

    Object.entries(node).forEach(([key, value]) => validateExamples(value, `${path}/${key}`))
  }

  validateExamples(schema, '')
}
