<template>
   <span v-if="props.complete" class="row-left gap-1 items-center border border-brand-grey rounded-full px-1.5 py-0.5 bg-white">
      <UIcon name="i-lucide-circle-check" class="text-brand-green-B"/>
      <span class="font-normal text-sm">Complete</span>
   </span>
   <span v-else class="row-left gap-1 items-center border border-brand-grey rounded-full px-1.5 py-0.5 bg-white">
      <UIcon name="i-lucide-circle-exclamation-point" class="text-brand-red-B"/>
      <span class="font-normal text-sm">Incomplete</span>
   </span>
</template>

<script setup>
const props = defineProps({
   complete: {
      type: Boolean,
      required: true
   }
})
</script>