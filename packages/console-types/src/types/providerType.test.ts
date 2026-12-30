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

import { ProviderType, providerTypeSchema } from './providerType'
import { assertSnapshot, validationMessage } from './validate-utils.test'

describe('providerType', () => {
  const ajv = new Ajv()
  const validate = ajv.compile<ProviderType>(providerTypeSchema)

  it('match schema', () => {
    assertSnapshot('providerType', providerTypeSchema)
  })

  it('validate - only required fields', () => {
    const providerType: ProviderType = {
      type: 'GitLab',
      imageUrl: '/v2/files/download/0bc3dfd3-5f95-4699-afa2-df0d87397eef.png',
      capabilities: [
        {
          name: 'git-provider',
          allowedRepositoryVisibilities: ['internal', 'public', 'private'],
        },
        {
          name: 'secret-manager',
        },
        {
          name: 'ci-cd-tool',
        },
      ],
      credentialTypes: ['token', 'm2m', 'userPass', 'client_credentials'],
    }

    assert.ok(validate(providerType), validationMessage(validate.errors))
  })

  it('validate - only required fields', () => {
    const providerType: ProviderType = {
      type: 'extension-api',
      imageUrl: '/v2/files/download/0bc3dfd3-5f95-4699-afa2-df0d87397eef.png',
      capabilities: [{ name: 'orchestrator-generator' }],
      credentialTypes: ['token'],
    }

    assert.ok(validate(providerType), validationMessage(validate.errors))
  })

  it('validate - only required fields and functionalities', () => {
    const providerType: ProviderType = {
      type: 'GitLab',
      imageUrl: '/v2/files/download/0bc3dfd3-5f95-4699-afa2-df0d87397eef.png',
      capabilities: [
        {
          name: 'git-provider',
          allowedRepositoryVisibilities: ['internal', 'public', 'private'],
          functionalities: [
            {
              name: 'marketplace',
            },
          ],
        },
        {
          name: 'secret-manager',
        },
        {
          name: 'ci-cd-tool',
        },
      ],
      credentialTypes: ['token', 'm2m', 'userPass', 'client_credentials'],
    }

    assert.ok(validate(providerType), validationMessage(validate.errors))
  })

  it('fails credentialTypes validation', () => {
    const providerType: ProviderType = {
      type: 'GitLab',
      imageUrl: '/v2/files/download/0bc3dfd3-5f95-4699-afa2-df0d87397eef.png',
      capabilities: [
        {
          name: 'git-provider',
          allowedRepositoryVisibilities: ['internal', 'public', 'private'],
        },
        {
          name: 'secret-manager',
        },
        {
          name: 'ci-cd-tool',
        },
      ],
      credentialTypes: ['token', 'm2m', 'userPass', 'client_credentials', 'random'],
    }

    assert.ok(!validate(providerType), validationMessage(validate.errors))
  })
})
