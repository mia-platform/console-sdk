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
import addFormats from 'ajv-formats'
import assert from 'node:assert'
import { describe, it } from 'node:test'

import { CredentialsClientCredential, CredentialsClientCredentialCertificate, CredentialsM2M, CredentialsToken, CredentialsUserPass, credentialsSchema } from './credentials'
import { CredentialsTypes } from '../constants/credentials'
import { validationMessage } from './validate-utils.test'

describe('credentials exposes a correct schema with type', () => {
  const ajv = new Ajv({ allErrors: true })
  addFormats(ajv)
  const validateCredentials = ajv.compile(credentialsSchema)

  it('token', () => {
    const credentials: CredentialsToken = {
      expirationDate: '2009-06-15T13:45:30',
      type: CredentialsTypes.TOKEN,
      content: {
        accessToken: 'token',
      },
    }
    assert.ok(validateCredentials(credentials), validationMessage(validateCredentials.errors))
  })

  it('m2m', () => {
    const credentials: CredentialsM2M = {
      expirationDate: '2009-06-15T13:45:30',
      type: CredentialsTypes.M2M,
      content: {
        token: 'token',
        accessTokenURL: 'my url',
      },
    }
    assert.ok(validateCredentials(credentials), validationMessage(validateCredentials.errors))
  })

  it('clientCredentials', () => {
    const credentials: CredentialsClientCredential = {
      expirationDate: '2009-06-15T13:45:30',
      type: CredentialsTypes.CLIENT_CREDENTIALS,
      content: {
        clientId: 'id',
        clientSecret: 'secret',
        accessTokenURL: 'my url',
      },
    }
    assert.ok(validateCredentials(credentials), validationMessage(validateCredentials.errors))
  })

  it('client_credentials_certificate', () => {
    const credentials: CredentialsClientCredentialCertificate = {
      expirationDate: '2009-06-15T13:45:30',
      type: CredentialsTypes.CLIENT_CREDENTIALS_CERTIFICATE,
      content: {
        clientId: 'id',
        accessTokenURL: 'the url',
        certificateThumbprint: 'the thumbprint',
        privateKeyBase64: 'the private key',
        scope: 'optional scope',
      },
    }
    assert.ok(validateCredentials(credentials), validationMessage(validateCredentials.errors))
  })

  it('userPass', () => {
    const credentials: CredentialsUserPass = {
      expirationDate: '2009-06-15T13:45:30',
      type: CredentialsTypes.USER_PASS,
      content: {
        userName: 'my-username',
        password: 'psw',
      },
    }
    assert.ok(validateCredentials(credentials), validationMessage(validateCredentials.errors))
  })
})
