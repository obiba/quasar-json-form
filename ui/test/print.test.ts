import { describe, it, expect } from 'vitest'
import { mountForm, flush } from './utils'

const schema = {
  type: 'object',
  properties: {
    email: { type: 'string', format: 'email', title: 'Email' },
    notes: { type: 'string', title: 'Notes' },
    secret: { type: 'string', format: 'password', title: 'Secret' },
    name: { type: 'object', format: 'localizedString', title: 'Name' },
    summary: { type: 'object', format: 'obibaSimpleMde', title: 'Summary' },
  },
}

const uischema = {
  type: 'VerticalLayout',
  elements: [
    { type: 'Control', scope: '#/properties/email' },
    { type: 'Control', scope: '#/properties/notes', options: { rows: 2 } },
    { type: 'Control', scope: '#/properties/secret' },
    { type: 'Control', scope: '#/properties/name' },
    { type: 'Control', scope: '#/properties/summary' },
  ],
}

const texts = (wrapper: any, renderer: string) =>
  wrapper.findAll(`${renderer} .q-print-value__text`).map((node: any) => node.text())

describe('print copy of the values', () => {
  it('copies the whole text of a single line and of a textarea', async () => {
    const notes = 'First paragraph.\n\nSecond paragraph, longer than the two rows of the textarea.'
    const wrapper = mountForm({ schema, uischema, modelValue: { email: 'a.very.long.address@example.org', notes } })
    await flush()
    const renderers = wrapper.findAll('.q-string-renderer')
    expect(renderers[0]!.classes()).toContain('q-input-field--printed')
    expect(renderers[0]!.find('.q-print-value__text').text()).toBe('a.very.long.address@example.org')
    expect((renderers[1]!.find('.q-print-value__text').element as HTMLElement).textContent).toBe(notes)
    expect(renderers[0]!.find('.q-print-value').attributes('aria-hidden')).toBe('true')
    wrapper.unmount()
  })

  it('prints no copy of an empty value, nor of a password', async () => {
    const wrapper = mountForm({ schema, uischema, modelValue: { secret: 's3cret' } })
    await flush()
    expect(wrapper.find('.q-print-value').exists()).toBe(false)
    expect(wrapper.find('.q-input-field--printed').exists()).toBe(false)
    wrapper.unmount()
  })

  it('follows the value', async () => {
    const wrapper = mountForm({ schema, uischema, modelValue: {} })
    await flush()
    await wrapper.find('.q-string-renderer input').setValue('joe@example.org')
    await flush()
    expect(texts(wrapper, '.q-string-renderer')).toEqual(['joe@example.org'])
    wrapper.unmount()
  })

  it('prints every language of a localized string, not only the selected one', async () => {
    const wrapper = mountForm({
      schema, uischema, languages: ['en', 'fr'],
      modelValue: { name: { en: 'Hello', fr: 'Bonjour' }, summary: { en: '**Summary**' } },
    })
    await flush()
    expect(texts(wrapper, '.q-localized-string-renderer')).toEqual(['EN: Hello', 'FR: Bonjour'])
    wrapper.unmount()
  })

  it('prints the language of a localized string only when there are several', async () => {
    const wrapper = mountForm({ schema, uischema, languages: ['en'], modelValue: { name: { en: 'Hello' } } })
    await flush()
    expect(texts(wrapper, '.q-localized-string-renderer')).toEqual(['Hello'])
    wrapper.unmount()
  })

  it('prints the prefix and the suffix of the input, hidden with the field box', async () => {
    const wrapper = mountForm({
      schema,
      uischema: {
        type: 'VerticalLayout',
        elements: [
          { type: 'Control', scope: '#/properties/notes', options: { prefix: 'about', suffix: 'years' } },
          { type: 'Control', scope: '#/properties/email', options: { suffix: '(work)' } },
          { type: 'Control', scope: '#/properties/name', options: { prefix: '~' } },
        ],
      },
      languages: ['en', 'fr'],
      modelValue: { notes: '12', email: 'joe@example.org', name: { en: 'Hello', fr: 'Bonjour' } },
    })
    await flush()
    expect(texts(wrapper, '.q-string-renderer')).toEqual(['about 12 years', 'joe@example.org (work)'])
    expect(texts(wrapper, '.q-localized-string-renderer')).toEqual(['EN: ~ Hello', 'FR: ~ Bonjour'])
    wrapper.unmount()
  })

  it('prints no copy of a masked value, which keeps its field box as formatted on screen', async () => {
    const wrapper = mountForm({
      schema,
      uischema: {
        type: 'VerticalLayout',
        elements: [
          { type: 'Control', scope: '#/properties/notes', options: { mask: '### ### ## ##', unmaskedValue: true } },
          { type: 'Control', scope: '#/properties/name', options: { mask: '###' } },
          { type: 'Control', scope: '#/properties/email' },
        ],
      },
      languages: ['en'],
      modelValue: { notes: '0791234567', name: { en: '123' }, email: 'joe@example.org' },
    })
    await flush()
    const renderers = wrapper.findAll('.q-string-renderer')
    expect(renderers[0]!.find('.q-print-value').exists()).toBe(false)
    expect(renderers[0]!.classes()).not.toContain('q-input-field--printed')
    expect((renderers[0]!.find('input').element as HTMLInputElement).value).toBe('079 123 45 67')
    expect(wrapper.find('.q-localized-string-renderer .q-print-value').exists()).toBe(false)
    expect(texts(wrapper, '.q-string-renderer')).toEqual(['joe@example.org'])
    wrapper.unmount()
  })

  it('skips the missing languages of a localized string', async () => {
    const wrapper = mountForm({ schema, uischema, languages: ['en', 'fr'], modelValue: { name: { fr: 'Bonjour' } } })
    await flush()
    expect(texts(wrapper, '.q-localized-string-renderer')).toEqual(['FR: Bonjour'])
    wrapper.unmount()
  })
})
