import { h, watch, defineComponent } from 'vue'
import { rendererProps } from '@jsonforms/vue'
import { useControl } from '../composables/useControl'
import { QRating } from 'quasar'
import { useControlProperties } from '../composables/useControlProperties'

export default defineComponent({
  name: 'QRatingRenderer',
  props: rendererProps(),
  setup(props: any) {
    const controlResult = useControl(props)

    const control = controlResult.control

    // Use the generic control rules composable
    const { isVisible, isEnabled, isReadonly, rootClass, hasError, errorMessage, options, renderHeader, titleAttrs, renderHint } =
      useControlProperties(control)

    watch(
      () => isVisible.value,
      (newValue) => {
        if (newValue === false) {
          onChange(undefined)
        }
      },
    )

    const onChange = (value: any) => {
      const isEmpty = value === undefined || value === null || value === ''
      controlResult.handleChange(control.value.path, isEmpty ? undefined : Number(value))
    }

    return () => {
      if (!isVisible.value) {
        return null
      }

      return h('div', { role: 'group', ...titleAttrs.value, class: ['q-input-field q-rating-renderer q-mt-md', rootClass.value] }, [
        ...renderHeader(),
        h(QRating, {
          // the maximum of the schema, unless the options set it
          ...(typeof (control.value.schema as any).maximum === 'number' ? { max: (control.value.schema as any).maximum } : {}),
          ...options.value,
          // QRating requires a number: no value displays no selected icon
          modelValue: control.value.data ?? 0,
          type: 'number',
          'onUpdate:modelValue': onChange,
          error: hasError.value,
          errorMessage: errorMessage.value,
          required: control.value.required,
          disable: !isEnabled.value && !isReadonly.value,
          readonly: isReadonly.value,
        }),
        hasError.value && errorMessage.value
          ? h('div', { class: 'q-form-error text-caption text-negative' }, errorMessage.value)
          : renderHint(),
      ])
    }
  },
})
