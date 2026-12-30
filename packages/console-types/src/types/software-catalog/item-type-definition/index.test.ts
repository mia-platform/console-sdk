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
import assert from 'node:assert'
import { describe, it } from 'node:test'
import addFormats from 'ajv-formats'

import { validateJsonSchemaExamples } from '../../../commons/test-utils.test'
import { validationMessage } from '../../validate-utils.test'
import { type CatalogItemTypeDefinition, catalogItemTypeDefinitionSchema } from '.'

describe('catalog item type definition', () => {
  const ajv = new Ajv()
  addFormats(ajv)
  const validate = ajv.compile<CatalogItemTypeDefinition>(catalogItemTypeDefinitionSchema)

  it('validate examples', () => {
    assert.doesNotThrow(() => validateJsonSchemaExamples(catalogItemTypeDefinitionSchema))
  })

  it('only required fields', () => {
    const data: CatalogItemTypeDefinition = {
      apiVersion: 'software-catalog.mia-platform.eu/v1',
      kind: 'item-type-definition',
      metadata: {
        namespace: { scope: 'tenant', id: 'mia-platform' },
        name: 'plugin',
        visibility: { scope: 'console' },
      },
      spec: {
        type: 'plugin',
        scope: 'tenant',
        validation: { mechanism: 'json-schema', schema: { type: 'object' } },
      },
      __v: 0,
    }

    assert.ok(validate(data), validationMessage(validate.errors))
  })

  it('all fields', () => {
    const data: Required<CatalogItemTypeDefinition> = {
      apiVersion: 'software-catalog.mia-platform.eu/v1',
      kind: 'item-type-definition',
      metadata: {
        namespace: { scope: 'tenant', id: 'my-company' },
        name: 'my-plugin',
        visibility: { scope: 'tenant', ids: ['my-company'] },
        displayName: 'Plugin',
        description: 'A custom plugin',
        icon: { mediaType: 'image/svg+xml', base64Data: 'abc' },
        documentation: { type: 'external', url: 'https://example.com' },
        labels: { foo: 'bar' },
        annotations: { bar: 'foo' },
        tags: ['tag-1'],
        links: [{ url: 'https://example.com', displayName: 'Example ' }],
        maintainers: [{ name: 'Composability team', email: 'composability@team.eu' }],
        publisher: {
          name: 'Composability',
          url: 'https://example.com',
          image: { mediaType: 'image/png', base64Data: 'abc' },
        },
        customMeta: 'foo',
      },
      spec: {
        type: 'plugin',
        scope: 'tenant',
        isVersioningSupported: true,
        validation: { mechanism: 'json-schema', schema: { type: 'object' } },
        controlledFields: [{ key: 'foo', jsonPath: 'bar' }],
        customSpec: 'foo',
      },
      __v: 0,
    }

    assert.ok(validate(data), validationMessage(validate.errors))
  })
})
