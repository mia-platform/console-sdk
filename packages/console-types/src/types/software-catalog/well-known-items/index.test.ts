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
import fs from 'fs'
import path from 'path'

import type { JSONSchema } from '../../../commons/json-schema'
import { catalogExampleServiceSchema } from './example'
import { catalogPluginServiceSchema } from './plugin'
import { catalogTemplateServiceSchema } from './template'
import { catalogProxyServiceSchema } from './proxy'
import { CatalogWellKnownItemData } from '.'
import { wkiDefinitionMaintainers, wkiDefinitionNamespace, wkiDefinitionPublisher, wkiDefinitionVisibility } from './utils'
import { validateJsonSchemaExamples } from '../../../commons/test-utils.test'

type ItemModule = { data: CatalogWellKnownItemData }

describe('catalog well-known items', () => {
  const ajv = new Ajv({ addUsedSchema: false })
  addFormats(ajv)

  type TestCase = {
    indexPath: string
    itemName: string
  }

  const files = fs.readdirSync(__dirname, { withFileTypes: true })
  const testCases = files.reduce<TestCase[]>((acc, cur) => {
    if (cur.isDirectory()) {
      acc.push({
        itemName: cur.name,
        indexPath: path.resolve(cur.parentPath, cur.name, 'index.ts'),
      })
    }

    return acc
  }, [])

  for (const testCase of testCases) {
    it(`validate examples of ${testCase.itemName} resources`, async() => {
      const { data: itemData } = await import(testCase.indexPath) as ItemModule

      assert.doesNotThrow(() => validateJsonSchemaExamples(itemData.resourcesSchema as object))
    })

    it(`${testCase.itemName} resources should be a valid JSON schema`, async() => {
      const { data: itemData } = await import(testCase.indexPath) as ItemModule

      assert.doesNotThrow(() => ajv.compile(itemData.resourcesSchema))
    })

    it(`${testCase.itemName} ITD should be valid`, async() => {
      const { data: itemData } = await import(testCase.indexPath) as ItemModule

      assert.ok('typeDefinition' in itemData)

      assert.deepStrictEqual(itemData.typeDefinition.metadata.namespace, wkiDefinitionNamespace)
      assert.strictEqual(itemData.typeDefinition.metadata.name, itemData.type)
      assert.deepStrictEqual(itemData.typeDefinition.metadata.visibility, wkiDefinitionVisibility)
      assert.deepStrictEqual(itemData.typeDefinition.metadata.maintainers, wkiDefinitionMaintainers)
      assert.deepStrictEqual(itemData.typeDefinition.metadata.publisher, wkiDefinitionPublisher)
      assert.deepStrictEqual(itemData.typeDefinition.spec.type, itemData.type)

      assert.doesNotThrow(() => ajv.compile(itemData.typeDefinition.spec.validation?.schema as JSONSchema))
    })
  }

  it('auxiliary schemas should be valid', () => {
    assert.doesNotThrow(() => ajv.compile(catalogExampleServiceSchema))
    assert.doesNotThrow(() => ajv.compile(catalogPluginServiceSchema))
    assert.doesNotThrow(() => ajv.compile(catalogTemplateServiceSchema))
    assert.doesNotThrow(() => ajv.compile(catalogProxyServiceSchema))
  })
})
