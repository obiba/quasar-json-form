import { describe, it, expect } from 'vitest'
import { mountForm, flush } from './utils'

const schema = {
  type: 'object',
  properties: {
    agreement: { type: 'boolean' },
  },
  required: ['agreement'],
}
const uischema = {
  type: 'VerticalLayout',
  elements: [{ type: 'Control', scope: '#/properties/agreement', hint: 'Check to agree' }],
}

const messages = (wrapper: any) => wrapper.findAll('.q-toggle-renderer .text-negative').map((e: any) => e.text())

describe('toggle renderer', () => {
  it('displays the validation error under the toggle, in place of the hint', async () => {
    // a required boolean without value; a const would make it an enum, rendered as a select
    const wrapper = mountForm({ schema, uischema, modelValue: {} })
    await flush()
    expect(messages(wrapper).length).toBe(1)
    expect(messages(wrapper)[0]!.length).toBeGreaterThan(0)
    expect(wrapper.find('.q-toggle-renderer .q-form-hint').exists()).toBe(false)

    await wrapper.setProps({ modelValue: { agreement: true } })
    await flush()
    expect(messages(wrapper)).toEqual([])
    expect(wrapper.find('.q-toggle-renderer .q-form-hint').text()).toBe('Check to agree')
    wrapper.unmount()
  })
})
