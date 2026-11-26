import { expect } from 'vitest'

import { test } from '../__helpers/int/vitest.js'
import { devUser } from '../credentials.js'
import { mediaSlug } from './collections/Media/index.js'
import { postsSlug } from './collections/Posts/index.js'

let token: string

const { email, password } = devUser

test.suite('_Community Tests', { config: './config.ts' }, () => {
  // --__--__--__--__--__--__--__--__--__
  // Boilerplate test setup/teardown
  // --__--__--__--__--__--__--__--__--__
  test.beforeEach(async ({ restClient }) => {
    const data = await restClient
      .POST('/users/login', {
        body: JSON.stringify({
          email,
          password,
        }),
      })
      .then((res) => res.json())

    token = data.token
  })

  // --__--__--__--__--__--__--__--__--__
  // You can run tests against the local API or the REST API
  // use the tests below as a guide
  // --__--__--__--__--__--__--__--__--__

  test('local API example', async ({ payload }) => {
    const newPost = await payload.create({
      collection: postsSlug,
      data: {
        title: 'LOCAL API EXAMPLE',
      },
      context: {},
      overrideAccess: true,
    })

    expect(newPost.title).toEqual('LOCAL API EXAMPLE')
  })

  test('rest API example', async ({ restClient }) => {
    const data = await restClient
      .POST(`/${postsSlug}`, {
        body: JSON.stringify({
          title: 'REST API EXAMPLE',
        }),
        headers: {
          Authorization: `JWT ${token}`,
        },
      })
      .then((res) => res.json())

    expect(data.doc.title).toEqual('REST API EXAMPLE')
  })

  // `incrementName` adds 1 to the digits after the last dash with `Number()`.
  // Past Number.MAX_SAFE_INTEGER that gives back the same number, so the next
  // candidate is the taken name again and `getSafeFileName` never returns.
  test(
    'a second upload of a name ending in a long number gets a new name',
    { timeout: 30_000 },
    async ({ payload }) => {
      const file = {
        name: 'beleg-10000000000000000000.txt',
        data: Buffer.from('hello'),
        mimetype: 'text/plain',
        size: 5,
      }

      const first = await payload.create({ collection: mediaSlug, data: {}, file })
      const second = await payload.create({ collection: mediaSlug, data: {}, file })

      expect(second.filename).not.toEqual(first.filename)
    },
  )
})
