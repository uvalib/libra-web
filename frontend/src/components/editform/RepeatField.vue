<template>
   <UCard :title="props.title" variant="subtle">
      <div class="column gap-4">
         <div v-if="props.help" class="italic">{{ props.help }}</div>
         <div class="row-wrap gap-2">
            <label :for="props.name">{{ props.label }}</label>
            <UInput :id="props.name" :name="props.name" v-model="newValue" @keyup.enter="addValue" class="flex-1"/>
            <UButton label="Add" size="sm" color="secondary" @click="addValue" />
         </div>
         <div class="row-wrap gap-2">
            <div class="note" v-if="model.length == 0">None</div>
            <UButton v-for="(k,idx) in model" :label="k" class="rounded-full" variant="outline" color="neutral" @click="removeValue(idx)"
               trailing-icon="i-lucide-circle-x" :ui="{ trailingIcon: 'text-white bg-red-700 rounded-full' }"/>
         </div>
      </div>
   </UCard>
</template>

<script setup>
import { ref } from 'vue'

const model = defineModel()

const emit = defineEmits(['change'])

const props = defineProps({
   title: {
      type: String,
      required: true,
   },
   label: {
      type: String,
      required: true,
   },
   help: {
      type: String,
      default: ""
   },
   name: {
      type: String,
      required: true
   }
})
const newValue = ref("")

const removeValue = ((idx) => {
   model.value.splice(idx,1)
   document.getElementById(props.name).focus()
   emit('change')
})

const addValue = (() => {
   if (newValue.value.length > 0 ) {
      model.value.push(newValue.value)
      newValue.value = ""
      emit('change')
   }
})

</script>

<style lang="scss" scoped>
</style>