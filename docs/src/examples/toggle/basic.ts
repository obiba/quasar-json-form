import type { DocExampleDef } from '../types'

export default {
  schema: {
    type: 'object',
    properties: {
      subscribed: { type: 'boolean', title: 'Subscribe to the newsletter', description: 'One email per month, no spam', label: 'I do subscribe'  },
      // a required toggle must be on: turned off, it has no value
      terms: { type: 'boolean', title: 'I accept the terms' },
    },
    required: ['terms'],
  },
  data: { subscribed: true },
} satisfies DocExampleDef
