import { describe, it, expect } from 'vitest'
import { QToggle } from 'quasar'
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

const lastModel = (wrapper: any) => {
  const emitted = wrapper.emitted('update:modelValue')!
  return emitted[emitted.length - 1]![0] as any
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

  it('a required toggle turned off has no value, so it fails the required check', async () => {
    const wrapper = mountForm({ schema, uischema, modelValue: { agreement: true } })
    await flush()
    expect(messages(wrapper)).toEqual([])

    wrapper.findComponent(QToggle).vm.$emit('update:modelValue', false)
    await flush()
    expect(lastModel(wrapper)).not.toHaveProperty('agreement')
    expect(messages(wrapper).length).toBe(1)
    // displayed off, not indeterminate
    expect(wrapper.find('.q-toggle__inner--falsy').exists()).toBe(true)
    wrapper.unmount()
  })

  it('a required toggle without value goes on when clicked, whatever its toggle order', async () => {
    const ordered = {
      ...uischema,
      elements: [{ type: 'Control', scope: '#/properties/agreement', options: { toggleOrder: 'ft' } }],
    }
    const wrapper = mountForm({ schema, uischema: ordered, modelValue: {} })
    await flush()
    // displayed off, not indeterminate
    expect(wrapper.find('.q-toggle__inner--falsy').exists()).toBe(true)

    await wrapper.find('.q-toggle').trigger('click')
    await flush()
    expect(lastModel(wrapper)).toEqual({ agreement: true })
    wrapper.unmount()
  })

  it('a toggle required by a rule, turned off, has no value, so it fails the required check', async () => {
    const ruled = {
      type: 'object',
      properties: {
        flag: { type: 'boolean' },
        agreement: { type: 'boolean', rules: { required: 'flag == true' } },
      },
    }
    const wrapper = mountForm({ schema: ruled, uischema, modelValue: { flag: true, agreement: true } })
    await flush()
    expect(messages(wrapper)).toEqual([])

    wrapper.findComponent(QToggle).vm.$emit('update:modelValue', false)
    await flush()
    expect(lastModel(wrapper)).toEqual({ flag: true })
    expect(messages(wrapper).length).toBe(1)
    wrapper.unmount()
  })

  it('a toggle that becomes required by a rule while off has no value, so it fails the required check', async () => {
    const ruled = {
      type: 'object',
      properties: {
        flag: { type: 'boolean' },
        agreement: { type: 'boolean', rules: { required: 'flag == true' } },
      },
    }
    const both = {
      type: 'VerticalLayout',
      elements: [
        { type: 'Control', scope: '#/properties/flag' },
        { type: 'Control', scope: '#/properties/agreement' },
      ],
    }
    // v-model: rules read the modelValue prop
    let wrapper: any
    wrapper = mountForm({
      schema: ruled,
      uischema: both,
      modelValue: { flag: false, agreement: false },
      'onUpdate:modelValue': (data: any) => wrapper?.setProps({ modelValue: data }),
    })
    await flush()
    expect(messages(wrapper)).toEqual([])

    wrapper.findAllComponents(QToggle)[0]!.vm.$emit('update:modelValue', true)
    await flush(10)
    expect(lastModel(wrapper)).toEqual({ flag: true })
    expect(messages(wrapper).length).toBe(1)
    wrapper.unmount()
  })

  it('an optional toggle turned off keeps false', async () => {
    const optional = { ...schema, required: [] }
    const wrapper = mountForm({ schema: optional, uischema, modelValue: { agreement: true } })
    await flush()

    wrapper.findComponent(QToggle).vm.$emit('update:modelValue', false)
    await flush()
    expect(lastModel(wrapper)).toEqual({ agreement: false })
    expect(messages(wrapper)).toEqual([])
    wrapper.unmount()
  })

  it('data loaded after mount that makes a toggle required while off keeps its false', async () => {
    const ruled = {
      type: 'object',
      properties: {
        flag: { type: 'boolean' },
        agreement: { type: 'boolean', rules: { required: 'flag == true' } },
      },
    }
    const both = {
      type: 'VerticalLayout',
      elements: [
        { type: 'Control', scope: '#/properties/flag' },
        { type: 'Control', scope: '#/properties/agreement' },
      ],
    }
    const wrapper = mountForm({ schema: ruled, uischema: both, modelValue: {} })
    await flush()
    const before = wrapper.emitted('update:modelValue')?.length ?? 0

    // the host sets the saved data, as after a fetch
    await wrapper.setProps({ modelValue: { flag: true, agreement: false } })
    await flush(10)
    // JSON Forms echoes the new data: it must still hold the false
    const emitted = (wrapper.emitted('update:modelValue') ?? []).slice(before).map((e: any) => e[0])
    expect(emitted.length).toBeGreaterThan(0)
    expect(emitted.every((data: any) => data.agreement === false)).toBe(true)
    wrapper.unmount()
  })
})
