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
import { FromSchema } from 'json-schema-to-ts'

import {
  CoreService,
  CronJob,
  CrossProjectService,
  CustomResource,
  CustomService,
  CustomServiceAdvanced,
  ExternalService,
  configMapFileName,
  configMapMountPath,
  configMapName,
  dockerImage,
  host,
  probesPath,
  service,
  serviceLabel,
  kubernetesDefinition,
  serviceSecretMountPath,
  serviceSecretName,
  swaggerPath,
  url,
  environment as environmentSchema,
} from './services'
import { PatternTest, createTestsRegex, validationMessage } from './validate-utils.test'
import { EnvironmentVariablesTypes, ServiceTypes } from '../constants/services'
import ajvConsoleErrors from '../plugins/ajv-console-errors'
import { tagName } from './project'

describe('services', () => {
  const ajv = new Ajv()
  ajvConsoleErrors(ajv)
  const validate = ajv.compile(service)

  it('only required fields for custom non advanced', () => {
    const service: CustomService = {
      name: 'myservice',
      type: ServiceTypes.CUSTOM,
      advanced: false,
      replicas: 3,
      dockerImage: 'helloworld:1.0.0',
      environment: [
        {
          name: 'some-env',
          valueType: EnvironmentVariablesTypes.FROM_CONFIGMAP,
          configMapName: 'some-configmap',
          configMapFileName: 'some-file',
        },
      ],
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  describe('custom service container ports support', () => {
    it('number', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        containerPorts: [{ name: 'name', from: 80, to: 90 }],
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('interpolation string', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        containerPorts: [{ name: 'name', from: '{{SOME_VAR}}', to: '{{SOME_VAR}}' }],
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })
  })

  it('only required fields for custom advanced', () => {
    const service: CustomServiceAdvanced = {
      name: 'myservice',
      type: ServiceTypes.CUSTOM,
      advanced: true,
      files: [{
        name: 'myfile',
        path: '/path',
        kind: 'deployment',
      }],
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  it('only required fields for external proxy', () => {
    const service: ExternalService = {
      name: 'myservice',
      type: ServiceTypes.EXTERNAL,
      url: 'https://example.com',
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  it('only required fields for cross-project proxy', () => {
    const service: CrossProjectService = {
      name: 'myservice',
      type: ServiceTypes.CROSS_PROJECTS,
      host: 'service-name.target-namespace.svc.cluster.local:8080',
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  it('only required fields for core proxy', () => {
    const service: CoreService = {
      name: 'myservice',
      type: ServiceTypes.CORE,
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  describe('service account field', () => {
    it('can be an empty string', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        dockerImage: 'helloworld:1.0.0',
        serviceAccountName: '',
      }

      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('accept valid string', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        dockerImage: 'helloworld:1.0.0',
        serviceAccountName: 'valid-dns.subdomain1',
      }

      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('reject invalid string', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        dockerImage: 'helloworld:1.0.0',
        serviceAccountName: 'invalid-subdomain-',
      }

      assert.ok(!validate(service), validationMessage(validate.errors))
    })
  })

  it('only required fields for cronjob', () => {
    const service: CronJob = {
      name: 'myservice',
      type: ServiceTypes.CRONJOB,
      advanced: true,
      files: [{
        name: 'myfile',
        path: '/path',
        kind: 'cronjob',
        content: 'mycronjobcontent',
      }],
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  describe('monitoring field', () => {
    it('available for main container', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        monitoring: {
          endpoints: [
            { path: '/metrics', port: 'http', interval: '50s' },
          ],
        },
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('available for additional container', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        additionalContainers: [
          {
            name: 'some-sidecar',
            dockerImage: 'helloworld:1.0.0',
            monitoring: {
              endpoints: [
                { path: '/metrics', port: 'http', interval: '50s' },
              ],
            },
          },
        ],
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })
  })

  it('labels and annotations', () => {
    const annotationType: FromSchema<typeof kubernetesDefinition> = {
      name: 'labelskey',
      value: 'labelsvalye',
    }

    const labelType: FromSchema<typeof serviceLabel> = {
      name: 'labelskey',
      value: 'labelsvalue',
      readOnly: false,
      isSelector: true,
    }

    const service: CustomService = {
      name: 'myservice',
      type: ServiceTypes.CUSTOM,
      advanced: false,
      replicas: 1,
      dockerImage: 'helloworld:1.0.0',
      labels: [
        labelType,
      ],
      annotations: [
        annotationType,
      ],
      additionalContainers: [
        {
          name: 'container',
          dockerImage: 'helloworld:1.0.0',
          labels: [
            labelType,
          ],
          annotations: [
            annotationType,
          ],
        },
      ],
    }

    assert.ok(validate(service), validationMessage(validate.errors))
  })

  it('custom resource', () => {
    const service: CustomResource = {
      name: 'myservice',
      type: ServiceTypes.CUSTOM_RESOURCE,
      meta: {
        kind: 'MyKind',
        apiVersion: 'v1',
      },
      spec: {
        myField: 'myValue',
      },
      sshUrl: 'example.com',
      webUrl: 'example.com',
    }
    assert.ok(validate(service), validationMessage(validate.errors))
  })

  describe('environment', () => {
    const ajv = new Ajv()
    ajvConsoleErrors(ajv)
    const environment = [{
      name: 'PLAIN_VAR',
      valueType: EnvironmentVariablesTypes.PLAIN_TEXT,
      value: 'some-value',
    }, {
      name: 'SECRET_VAR',
      valueType: EnvironmentVariablesTypes.FROM_SECRET,
      secretName: 'some-secret',
      secretKey: 'some-key',
    }, {
      name: 'INTERPOLATED_SECRET_VAR',
      valueType: EnvironmentVariablesTypes.FROM_SECRET,
      secretName: 'some-secret',
      secretKey: '{{SOME_INTERPOLATED_KEY}}',
    }, {
      name: 'CONFIGMAP_VAR',
      valueType: EnvironmentVariablesTypes.FROM_CONFIGMAP,
      configMapName: 'some-configmap',
      configMapFileName: 'some-file',
    }, {
      name: 'DOWNWARD_POD_VAR',
      valueType: EnvironmentVariablesTypes.DOWNWARD_API,
      fieldPath: 'metadata.name',
    }, {
      name: 'DOWNWARD_CONTAINER_VAR',
      valueType: EnvironmentVariablesTypes.DOWNWARD_API,
      fieldPath: 'resource.limits.cpu',
      containerName: 'some-container',
    }, {
      name: 'DOWNWARD_LABEL_VAR',
      valueType: EnvironmentVariablesTypes.DOWNWARD_API,
      fieldPath: "metadata.labels['some-label']",
    }, {
      name: 'DOWNWARD_ANNOTATION_VAR',
      valueType: EnvironmentVariablesTypes.DOWNWARD_API,
      fieldPath: "metadata.annotations['some.annotation-0']",
    }]

    describe('validate', () => {
      const validate = ajv.compile(environmentSchema)

      it('ok', () => {
        assert.ok(validate(environment), validationMessage(validate.errors))
      })
    })
  })

  describe('sourceMarketplaceItem', () => {
    it('in custom service', () => {
      const service: CustomService = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        sourceMarketplaceItem: {
          itemId: 'itemId',
          tenantId: 'tenantId',
          version: '1.0.0',
        },
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('in proxy service', () => {
      const service: ExternalService = {
        name: 'myservice',
        type: ServiceTypes.EXTERNAL,
        url: 'https://example.com',
        sourceMarketplaceItem: {
          itemId: 'itemId',
          tenantId: 'tenantId',
          version: '1.0.0',
        },
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('in cross-project service', () => {
      const service: CrossProjectService = {
        name: 'myservice',
        type: ServiceTypes.CROSS_PROJECTS,
        host: 'service-name.target-namespace.svc.cluster.local:8080',
        sourceMarketplaceItem: {
          itemId: 'itemId',
          tenantId: 'tenantId',
          version: '1.0.0',
        },
      }
      assert.ok(validate(service), validationMessage(validate.errors))
    })

    it('non valid sourceMarketplaceItem', () => {
      const service = {
        name: 'myservice',
        type: ServiceTypes.CUSTOM,
        advanced: false,
        replicas: 3,
        dockerImage: 'helloworld:1.0.0',
        sourceMarketplaceItem: {
          itemId: 'itemId',
          tenantId: 'tenantId',
        },
      } as const

      assert.ok(!validate(service), validationMessage(validate.errors))
    })
  })

  it('emptyDir fileds', () => {
    const service: CustomService = {
      name: 'myservice',
      type: ServiceTypes.CUSTOM,
      advanced: false,
      replicas: 3,
      dockerImage: 'helloworld:1.0.0',
      emptyDirMounts: [
        {
          name: 'mountemptydir',
          mountPath: '/path',
        },
      ],
      emptyDirs: {
        mountemptydir: {
          type: 'default',
        },
      },
    }

    assert.ok(validate(service), validationMessage(validate.errors))
  })
})

describe('validate pattern', () => {
  describe('configMap name json schema pattern', () => {
    const regex = new RegExp(configMapName.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid configMap name',
      items: [
        'simple',
        'with-dash',
        'with-more-dash',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid configMap name',
      items: [
        'with.dot',
        'withUpper',
        '-startdash',
        'enddash-',
        'special@char',
        'space char',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('configMap file name json schema pattern', () => {
    const regex = new RegExp(configMapFileName.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid configMap file name',
      items: [
        'with.extension',
        'WithUppercase',
        'with-dash',
        'with_underscore',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid configMap file name',
      items: [
        'with space',
        '/startslash',
        'endslash/',
        'middle/slash',
        '/',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('configMap mountPath json schema pattern', () => {
    const regex = new RegExp(configMapMountPath.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid mountPath name',
      items: [
        'simple',
        'with-dash',
        'with-more-dash',
        '/startslash',
        'endslash/',
        'with/slash',
        'with_undescore',
        'withUpper',
        'with/multi/directory',
        'with space',
        'withnumber1',
        'with.dot',
        'with\\backslash',
        'with@atsign',
        'with+plus',
        'with$dollar',
        'with!exclamationmark',
        'with"quotationmarks',
        'with£pound',
        'with%percent',
        'with()parenthesis',
        'with[]squarebrackets',
        'with{}curlybrackets',
        'with=equal',
        'with?questionmark',
        'with^caret',
        'with+plus',
        'with*asterisk',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid mountPath name',
      items: [
        'with:colon',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('host cross-projects service json schema pattern', () => {
    const regex = new RegExp(host.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid cross-projects service host',
      items: [
        'api-gateway.test-namespace.svc.cluster.local',
        'api-gateway.Asd0.svc.cluster.local',
        'api-gateway0.Asd0.svc.cluster.local',
        'api-gateway.{{TEST_NAMESPACE}}.svc.cluster.local',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid cross-projects service host',
      items: [
        'host-not-local',
        'host-with-port:8000',
        'host.with.port.local',
        'host.with.cluster.local',
        'host.svc.cluster.local',
        'host..svc.cluster.local',
        'host.svc.cluster.local:80',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('docker image json schema pattern', () => {
    const regex = new RegExp(dockerImage.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid docker image',
      items: [
        'nexus.mia-platform.eu/some/image:1.2.3',
        'some/image:1.2.3',
        'some/image:latest',
        'some/image:LATEST.1.1',
        'some/image:latest.{{ENV_1}}.1.1',
        'nexus.mia-platform.eu/SOME/image:1.2.3',
        'nexus.mia_platform.eu/SOME/image:1.2.3',
        'NEXUS.mia-platform.eu/some/image:1.2.3',
        'NEXUS.MIA-PLATFORM.eu/some/image:1.2.3',
        '{{SOME_ENV_VAR}}',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid docker image',
      items: [
        'nexus~mia-platform/some/image:1.2.3',
        'nexus mia-platform/some/image:1.2.3',
        'nexus.mia&platform/some/image:1.2.3',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('probesPath json schema pattern', () => {
    const regex = new RegExp(probesPath.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid probesPath',
      items: [
        '/-/ready',
        '/-/healthz',
        '/{{SOME_VAR}}/some-path',
        '/{{BACK_KIT_VERSION}}/bk-web-components.esm.js',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid probesPath',
      items: [
        '/ -/ready',
        '/$/healtz',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('service secret name json schema pattern', () => {
    const regex = new RegExp(serviceSecretName.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid secret name',
      items: [
        'simple',
        'with-dash',
        'with-more-dash',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid secret name',
      items: [
        'with.dot',
        'withUpper',
        '-startdash',
        'enddash-',
        'special@char',
        'space char',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('service secret mountPath json schema pattern', () => {
    const regex = new RegExp(serviceSecretMountPath.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid mountPath name',
      items: [
        'simple',
        'with-dash',
        'with-more-dash',
        '/startslash',
        'endslash/',
        'with/slash',
        'with_undescore',
        'withUpper',
        'with/multi/directory',
        'with space',
        'withnumber1',
        'with.dot',
        'with\\backslash',
        'with@atsign',
        'with+plus',
        'with$dollar',
        'with!exclamationmark',
        'with"quotationmarks',
        'with£pound',
        'with%percent',
        'with()parenthesis',
        'with[]squarebrackets',
        'with{}curlybrackets',
        'with=equal',
        'with?questionmark',
        'with^caret',
        'with+plus',
        'with*asterisk',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid mountPath name',
      items: [
        'with:colon',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('swaggerPath schema pattern', () => {
    const regex = new RegExp(swaggerPath.pattern)
    const tests: PatternTest[] = [{
      name: 'is a valid swaggerPath',
      items: [
        '',
        '/path',
        '/pathWithUpperCaseLetters',
        '/documentation/json',
        '/documentation/myfile.json',
        '/dash-support',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid swaggerPath',
      items: [
        'noslashes',
        'nostarting/slashes',
        '/no-support-for-qs?fails=true',
        '/no-support-for-hash#/fails/true',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('tagName json schema pattern', () => {
    const regex = new RegExp(tagName.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid tagName',
      items: [
        'my-name',
        '2.0.0',
        'v2.0.0',
        '2.0.0-rc.2',
        '2.0.0-rc.1',
        '1.0.0',
        '1.0.0-beta',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid tagName',
      items: [
        'i am invalid',
        '1 0',
        '1:2',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })

  describe('URL json schema pattern', () => {
    const regex = new RegExp(url.pattern)

    const tests: PatternTest[] = [{
      name: 'is a valid url',
      items: [
        'http://google.com',
        'http://crud-service',
        'http://gitlab.com/v4',
        'https://google.com',
        'https://crud-service',
        'https://gitlab.com/v4',
        'https://gitlab.com/v4/',
        'https://service:3000/v1',
        'https://service:3000/v1/',
        'https://service:3000',
        'https://service:80',
      ],
      assertion: 'ok',
    }, {
      name: 'is not a valid url',
      items: [
        'git@git.tools.mia-platform.eu:platform/api-console/website.git',
        'https:gitlab.com/v4',
        'git://sodiighfdoi',
        'http://',
        'http',
        'http:',
        'https://',
        'https',
        'https:',
        'https://service:port/v1',
        'https://service:port',
        'https://service:',
        'http://service:',
        'https://service:1/',
      ],
      assertion: 'notOk',
    }]

    createTestsRegex(tests, regex)
  })
})
