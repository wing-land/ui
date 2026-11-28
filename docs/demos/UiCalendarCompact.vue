<script setup lang="ts">
import { UiCalendar } from '@wing-land/ui'
import { ref } from 'vue'

const date = ref('2026-11-16')
</script>
<template>
  <div class="demo">
    <UiCalendar
      v-model:date="date"
      size="compact"
      :events="[]"
      today="2026-11-16"
      label="November 2026"
      :day-href="(day: string) => `#${day}`"
      :marked-days="['2026-11-03', '2026-11-09', '2026-11-12']"
      marked-label="has a page"
    />
  </div>
</template>
<style scoped>
.demo {
  max-width: 280px;
  padding: 1rem 0;
}
</style>
