import { describe, it, expect } from 'vitest'
import { mountForm, flush } from './utils'

describe('accessibility and read-only texts', () => {
  it('names the inputs after their title', async () => {
    const schema = {
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name' },
        color: { type: 'string', title: 'Color', enum: ['red', 'blue'] },
        choice: { type: 'string', title: 'Choice', enum: ['a', 'b'] },
        plain: { type: 'string' },
      },
      required: ['name'],
    }
    const uischema = {
      type: 'VerticalLayout',
      elements: [
        { type: 'Control', scope: '#/properties/name' },
        { type: 'Control', scope: '#/properties/color' },
        { type: 'Control', scope: '#/properties/choice', options: { format: 'radio' } },
        { type: 'Control', scope: '#/properties/plain', label: 'Plain' },
      ],
    }
    const wrapper = mountForm({ schema, uischema, modelValue: {} })
    await flush()
    const nameOf = (selector: string) => {
      const id = wrapper.find(selector).attributes('aria-labelledby')
      return id ? wrapper.find(`#${id}`).text() : undefined
    }
    expect(nameOf('.q-string-renderer input')).toBe('Name *')
    expect(nameOf('.q-select-renderer [aria-labelledby]')).toBe('Color')
    expect(wrapper.find('.q-options-renderer').attributes('role')).toBe('group')
    expect(nameOf('.q-options-renderer')).toBe('Choice')
    // no title: the Quasar label names the input, no dangling reference
    expect(wrapper.findAll('.q-string-renderer input')[1]!.attributes('aria-labelledby')).toBeUndefined()
    wrapper.unmount()
  })

  it('grows a read-only textarea to its content', async () => {
    const schema = { type: 'object', properties: { summary: { type: 'string', title: 'Summary' } } }
    const uischema = { type: 'Control', scope: '#/properties/summary', options: { rows: 3 } }
    const edit = mountForm({ schema, uischema, modelValue: { summary: 'x' } })
    await flush()
    expect(edit.find('.q-textarea').classes()).not.toContain('q-textarea--autogrow')
    edit.unmount()
    const read = mountForm({ schema, uischema, modelValue: { summary: 'x' }, readonly: true })
    await flush()
    expect(read.find('.q-textarea').classes()).toContain('q-textarea--autogrow')
    read.unmount()
  })

  it('does not show the regular expression of a pattern error', async () => {
    const schema = { type: 'object', properties: { email: { type: 'string', title: 'Email', pattern: '^\\S+@\\S+$' } } }
    const wrapper = mountForm({ schema, modelValue: { email: 'nope' } })
    await flush()
    expect(wrapper.find('.q-field__messages').text()).toBe('The value is not in the expected format')
    wrapper.unmount()
  })
})
