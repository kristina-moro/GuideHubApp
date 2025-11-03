<template>
  <v-card class="pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">

    <v-calendar class="guide-calendar w-100" :columns="2" :rows="1" borderless transparent is-dark="system" :step=1
      @daymouseenter="handleDayMouseEnter" @dayclick="handleDateChange" :attributes="attributes" :min-date="minDate" />

  </v-card>
</template>

<script lang="ts">
import { defineComponent, watch, ref, computed } from 'vue'
import type { PropType } from 'vue'
import type { CalendarEvent } from '@/types/CalendarEvent'
import type { CalendarDay } from 'v-calendar/dist/types/src/utils/page.js'

const colors = [
  'purple', 'pink', 'red', 'yellow', 'pink', 'orange', 'green', 'teal', 'blue', 'purple', 'gray'
]

const defaultFillMode = 'light'
const selectedFillMode = 'solid'
const defaultColor = 'indigo'

const normalizeDate = (date: Date) => {
  const normalized = new Date(date)
  normalized.setHours(0, 0, 0, 0)
  return normalized
}

export interface RangePayload {
  dateStart: Date
  dateEnd: Date
}

export default defineComponent({
  name: 'GuideCalendarCard',
  props: {
    calendarData: {
      type: Array as PropType<CalendarEvent[]>,
      required: true,
    },
    minDate: {
      type: Date,
      default: () => new Date(),
    },
  },
  emits: {
    range: (value: RangePayload | CalendarEvent | null) => true,
  },
  setup(props, { emit }) {
    const attributes = ref<any[]>([])

    const userAttribute = ref({
      dates: null as { start: Date; end: Date } | null,
      highlight: {
        start: { color: defaultColor, fillMode: defaultFillMode },
        base: { color: defaultColor, fillMode: defaultFillMode },
        end: { color: defaultColor, fillMode: defaultFillMode },
      },
    })

    const choosed = ref<'user' | 'preset' | null>(null)
    const choosedDate = ref<Date | null>(null)

    const checkIntersection = (start: Date, end: Date) => props.calendarData.some(event => {
      const eventStart = normalizeDate(event.dateStart)
      const eventEnd = normalizeDate(event.dateEnd)
      return !(end.getTime() < eventStart.getTime() || start.getTime() > eventEnd.getTime())
    })

    const generateAttributes = () => [
      ...props.calendarData.map((event, index) => ({
        dates: { start: event.dateStart, end: event.dateEnd },
        highlight: {
          start: { color: colors[index % colors.length], fillMode: defaultFillMode },
          base: { color: colors[index % colors.length], fillMode: defaultFillMode },
          end: { color: colors[index % colors.length], fillMode: defaultFillMode },
        },
        popover: { visibility: 'hover', label: event.eventDescription },
      })),
      userAttribute.value,
    ]

    const updateAttributes = () => {
      attributes.value = generateAttributes()
    }

    watch(() => props.calendarData, updateAttributes, { deep: true })

    updateAttributes()

    const resetHighlightModes = () => {
      attributes.value.forEach(attr => {
        attr.highlight.start.fillMode = defaultFillMode
        attr.highlight.base.fillMode = defaultFillMode
        attr.highlight.end.fillMode = defaultFillMode
      })
    }

    const setStartCurrentDate = (date: Date) => {
      resetHighlightModes()
      userAttribute.value.dates = { start: date, end: date }
      choosed.value = null
      choosedDate.value = date
      emit('range', null)
    }

    const setDateRange = (date: Date) => {
      if (!choosedDate.value) return
      const calendarTime = normalizeDate(date).getTime()
      const choosedTime = normalizeDate(choosedDate.value).getTime()
      const isMore = calendarTime >= choosedTime

      const start = isMore ? normalizeDate(choosedDate.value) : normalizeDate(date)
      const end = isMore ? normalizeDate(date) : normalizeDate(choosedDate.value)

      if (checkIntersection(start, end)) return
      if (start.getTime() < normalizeDate(props.minDate).getTime()) return

      userAttribute.value.dates = { start, end }
    }

    const handleDayMouseEnter = (calendarDay: CalendarDay) => {
      if (!userAttribute.value.dates || choosed.value === 'user' || !choosedDate.value) return
      setDateRange(calendarDay.date)
    }

    const handleDateChange = (calendarDay: CalendarDay) => {
      const currentDate = normalizeDate(calendarDay.date)

      if (currentDate.getTime() < normalizeDate(props.minDate).getTime()) return

      const presetIndex = props.calendarData.findIndex(event => {
        const eventStart = normalizeDate(event.dateStart).getTime()
        const eventEnd = normalizeDate(event.dateEnd).getTime()
        const dayStart = normalizeDate(calendarDay.startDate).getTime()
        const dayEnd = normalizeDate(calendarDay.endDate).getTime()
        return eventStart <= dayStart && dayEnd <= eventEnd
      })

      if (presetIndex !== -1) {
        resetHighlightModes()
        attributes.value[presetIndex].highlight.start.fillMode = selectedFillMode
        attributes.value[presetIndex].highlight.base.fillMode = selectedFillMode
        attributes.value[presetIndex].highlight.end.fillMode = selectedFillMode
        choosed.value = 'preset'
        userAttribute.value.dates = null
        
        emit('range', props.calendarData.find(event => {
          const eventStart = normalizeDate(event.dateStart).getTime()
          const eventEnd = normalizeDate(event.dateEnd).getTime()
          const dayStart = normalizeDate(calendarDay.startDate).getTime()
          const dayEnd = normalizeDate(calendarDay.endDate).getTime()
          return eventStart <= dayStart && dayEnd <= eventEnd
        })!)
        return
      }

      const candidateStart = userAttribute.value.dates
        ? normalizeDate(userAttribute.value.dates.start)
        : currentDate

      if (checkIntersection(candidateStart, currentDate)) {
        setStartCurrentDate(currentDate)
        return
      }

      const todayNormalized = normalizeDate(props.minDate).getTime()

      if (choosed.value === 'user') {
        choosed.value = null
        if (currentDate.getTime() < todayNormalized) return
        setStartCurrentDate(currentDate)
        return
      }

      if (!userAttribute.value.dates) {
        if (currentDate.getTime() < todayNormalized) return
        setStartCurrentDate(currentDate)
        return
      }

      if (currentDate.getTime() >= todayNormalized && currentDate.getTime() < candidateStart.getTime()) {
        setStartCurrentDate(currentDate)
        return
      }

      if (!choosedDate.value) {
        setStartCurrentDate(currentDate)
        return
      }

      choosed.value = 'user'
      setDateRange(currentDate)
      userAttribute.value.highlight.start.fillMode = selectedFillMode
      userAttribute.value.highlight.base.fillMode = selectedFillMode
      userAttribute.value.highlight.end.fillMode = selectedFillMode

      emit('range', {
        dateStart: userAttribute.value.dates.start,
        dateEnd: userAttribute.value.dates.end,
      })
    }

    return {
      handleDateChange,
      handleDayMouseEnter,
      attributes,
    }
  },
})
</script>


<style scoped lang="scss">
@use '@/styles/settings';

:deep(.guide-calendar *) {
  font-family: 'LTSuperior' !important;
}

:deep(.guide-calendar .vc-header *) {
  font-family: 'LTSuperior' !important;
  margin-bottom: 0.25rem;
  text-decoration: underline;
}

:deep(.guide-calendar .vc-pane-layout) {
  grid-template-columns: repeat(2, 1fr) !important;
}

@include settings.mobile {

  :deep(.guide-calendar .vc-pane-layout) {
    grid-template-columns: repeat(1, 1fr) !important;
  }

}
</style>