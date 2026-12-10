import { h, watch, defineComponent, ref, computed } from 'vue'
import { rendererProps } from '@jsonforms/vue'
import { useControl } from '../composables/useControl'
import { QInput, QIcon, QPopupProxy, QDate, QTime, QBtn } from 'quasar'
import type { QPopupProxy as QPopupProxyInstance } from 'quasar'
import { useControlProperties } from '../composables/useControlProperties'
import { useFormI18n } from '../composables/useFormI18n'
import { omitOptions } from '../utils/options'
import { openPopupOnClick } from '../utils/popup'

export default defineComponent({
  name: 'QDateTimeRenderer',
  props: rendererProps(),
  setup(props: any) {
    const { t } = useFormI18n()

    const datePopupRef = ref<QPopupProxyInstance | null>(null)
    const timePopupRef = ref<QPopupProxyInstance | null>(null)

    const controlResult = useControl(props)

    const control = controlResult.control

    const {
      isVisible, isEnabled, isReadonly, inputLabel, rootClass, hasError, errorMessage, options, renderHeader, titleAttrs, hintSlot,
    } = useControlProperties(control)

    const dateValue = computed(() => control.value.data || '')

    const mask = computed(() => {
      const format = control.value.schema.format || options.value.format || 'date-time'
      return format === 'date-time' ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD HH:mm:ss'
    })

    watch(
      () => isVisible.value,
      (newValue) => {
        if (newValue === false) {
          onChange(undefined)
        }
      },
    )

    const onChange = (value: any) => {
      controlResult.handleChange(control.value.path, value || undefined)
    }

    // a click in the field opens the date picker, the time picker stays on its icon
    const openDatePopup = openPopupOnClick(datePopupRef)

    const closeDatePopup = () => {
      datePopupRef.value?.hide()
    }

    const closeTimePopup = () => {
      timePopupRef.value?.hide()
    }

    return () => {
      if (!isVisible.value) {
        return null
      }

      return h('div', { class: ['q-input-field q-datetime-renderer', rootClass.value] }, [...renderHeader(), h(QInput, {
        ...omitOptions(options.value, ['class']),
        modelValue: dateValue.value,
        'onUpdate:modelValue': onChange,
        ...titleAttrs.value,
        label: inputLabel.value,
        error: hasError.value,
        errorMessage: errorMessage.value,
        required: control.value.required,
        disable: !isEnabled.value && !isReadonly.value,
        readonly: isReadonly.value,
        ...(isReadonly.value || !isEnabled.value ? {} : { onClick: openDatePopup }),
      }, {
        ...hintSlot.value,
        ...(isReadonly.value ? {} : {
        append: () => h('div', {}, [
          h(QIcon,
            {
              name: 'event',
              class: 'cursor-pointer',
            },
            {
              default: () => h(QPopupProxy, {
                ref: datePopupRef,
                cover: true,
                transitionShow: 'scale',
                transitionHide: 'scale',
              }, {
                default: () => h(QDate, {
                  modelValue: dateValue.value,
                  mask: mask.value,
                  'onUpdate:modelValue': onChange,
                }, {
                  default: () => h('div', {
                    class: 'row items-center justify-end',
                  }, [
                    h(QBtn, {
                      label: t('close'),
                      color: 'primary',
                      flat: true,
                      onClick: closeDatePopup,
                    }),
                  ]),
                }),
              }),
          }),
          h(QIcon, 
            {
              name: 'access_time',
              class: 'cursor-pointer',
            },
            {
              default: () => h(QPopupProxy, {
                ref: timePopupRef,
                cover: true,
                transitionShow: 'scale',
                transitionHide: 'scale',
              }, {
                default: () => h(QTime, {
                  modelValue: dateValue.value,
                  'onUpdate:modelValue': onChange,
                  mask: mask.value,
                  withSeconds: mask.value === 'YYYY-MM-DD HH:mm:ss',
                  format24h: true,
                }, {
                  default: () => h('div', {
                    class: 'row items-center justify-end',
                  }, [
                    h(QBtn, {
                      label: t('close'),
                      color: 'primary',
                      flat: true,
                      onClick: closeTimePopup,
                    }),
                  ]),
                }),
              }),
            },
          )])
        }),
      })])
    }
  },
})
