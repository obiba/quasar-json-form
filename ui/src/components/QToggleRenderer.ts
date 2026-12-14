import { h, watch, defineComponent } from 'vue'
import { rendererProps } from '@jsonforms/vue'
import { useControl } from '../composables/useControl'
import { QToggle } from 'quasar'
import { useControlProperties } from '../composables/useControlProperties'

export default defineComponent({
  name: 'QToggleRenderer',
  props: rendererProps(),
  setup(props: any) {
    const controlResult = useControl(props)

    const control = controlResult.control

    // Use the generic control rules composable
    const {
      isVisible, isEnabled, isReadonly, inputLabel, rootClass, hasError, errorMessage, options, renderHeader, titleAttrs, renderHint, hintSlot,
    } = useControlProperties(control)

    watch(
      () => isVisible.value,
      (newValue) => {
        if (newValue === false) {
          onChange(undefined)
        }
      },
    )

    // a toggle that becomes required (by a rule) while off: its false is cleared, as when turned off;
    // not when its value changed with the rule (data set by the host, e.g. a saved form loaded),
    // nor when read-only
    watch(
      [() => control.value.required, () => control.value.data],
      ([required, data], [wasRequired, previous]) => {
        if (required && !wasRequired && data === false && previous === false && !isReadonly.value) {
          onChange(false)
        }
      },
    )

    const onChange = (value: any) => {
      // a required toggle must be on, as a required checkbox: turned off, it has no value
      // and fails the `required` check like an untouched one
      // null: the off value of a toggle with toggle-indeterminate
      const cleared = control.value.required && (value === false || value === null)
      controlResult.handleChange(control.value.path, cleared ? undefined : value)
    }

    return () => {
      if (!isVisible.value) {
        return null
      }

      return h('div', { class: ['q-input-field q-toggle-renderer', rootClass.value] }, [
        ...renderHeader(),
        h(QToggle, {
          ...options.value,
          // a required toggle without value is displayed off (not indeterminate) and goes on when clicked
          ...(control.value.required ? { toggleIndeterminate: false } : {}),
          class: isReadonly.value ? 'q-form-readonly' : undefined,
          modelValue: control.value.required ? (control.value.data ?? false) : control.value.data,
          // read-only: no change handler, the toggle keeps its value
          'onUpdate:modelValue': isReadonly.value ? undefined : onChange,
          ...titleAttrs.value,
          // with a title, the label slot carries the id that aria-labelledby references
          label: hintSlot.value.label ? undefined : inputLabel.value,
          required: control.value.required,
          disable: !isEnabled.value && !isReadonly.value,
        }, hintSlot.value.label ? { default: hintSlot.value.label } : undefined),
        // QToggle has no error state: the message is displayed under the toggle
        hasError.value && errorMessage.value
          ? h('div', { class: 'text-negative text-caption q-mt-xs' }, errorMessage.value)
          : renderHint(),
      ])
    }
  },
})
