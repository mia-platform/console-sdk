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

import { validationMessage } from '../../validate-utils.test'
import { catalogItemMetadataSchema, type CatalogItemMetadata } from './item-metadata'

describe('catalog item metadata', () => {
  const ajv = new Ajv()
  addFormats(ajv)
  const validate = ajv.compile<CatalogItemMetadata>(catalogItemMetadataSchema)

  it('only required fields', () => {
    const data: CatalogItemMetadata = {
      itemId: 'item-id',
      tenantId: 'tenant-id',
      type: 'plugin',
      versions: [],
    }

    assert.ok(validate(data), validationMessage(validate.errors))
  })

  it('all fields', () => {
    const data: Required<CatalogItemMetadata> = {
      itemId: 'item-id',
      tenantId: 'tenant-id',
      type: 'plugin',
      versions: [
        {
          componentId: 'component-id',
          dockerImage: 'docker-image',
          id: 'uuid',
          name: 'name',
          url: 'url',
          version: '1.0.0',
        },
      ],
    }

    assert.ok(validate(data), validationMessage(validate.errors))
  })
})
