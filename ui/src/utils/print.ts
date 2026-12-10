import { h } from 'vue'
import type { VNode } from 'vue'

export interface PrintLine {
  /** the language of a localized value */
  language?: string
  text: string
}

/** root class of a control whose value is printed by {@link renderPrintValue} */
export const PRINTED_CLASS = 'q-input-field--printed'

/**
 * The text of a value with the `prefix` and `suffix` of its input, which are part of the field box
 * hidden in print.
 */
export function withAffixes(text: string, prefix?: unknown, suffix?: unknown): string {
  return [prefix, text, suffix]
    .filter((part) => part !== undefined && part !== null && part !== '')
    .map(String)
    .join(' ')
}

/**
 * Whether the input formats its value with a QInput `mask`: the print copy would show the raw value,
 * so the field box is printed instead.
 */
export function hasMask(inputProps: Record<string, unknown>): boolean {
  const mask = inputProps.mask
  return mask !== undefined && mask !== null && mask !== ''
}

/**
 * Print-only copy of a text value. An input prints at its screen size: a textarea is clipped at its
 * `rows`, a single line is cut at the field width. This block holds the whole text, wrapped; it is
 * hidden on screen, and in print it replaces the field box of the control (QJsonForm.sass).
 *
 * @param label the label shown inside the field, printed above the text
 * @param lines the texts to print, one per language for a localized value; none: nothing printed
 */
export function renderPrintValue(label: string | undefined, lines: PrintLine[]): VNode | null {
  if (lines.length === 0) return null
  return h('div', { class: 'q-print-value', 'aria-hidden': 'true' }, [
    label ? h('div', { class: 'q-print-value__label' }, label) : null,
    ...lines.map((line) => h('div', { class: 'q-print-value__text' }, line.language
      ? [h('span', { class: 'q-print-value__language' }, `${line.language}: `), line.text]
      : line.text)),
  ])
}
