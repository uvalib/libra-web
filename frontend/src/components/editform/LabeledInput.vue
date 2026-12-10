<template>
   <UFormField :label="props.label" :error="props.error">
      <template #label="{label}">
         <span v-if="props.required == false">{{ label }}</span>
         <span v-else>{{ label }}*<span class="ml-1.5 font-normal text-brand-grey-A">(required)</span></span>
      </template>
      <UInput v-if="props.type=='text'" v-model="model" :name="props.name" :readonly="props.readonly" @update:modelValue="emit('change')" class="w-full"/>  
      <UTextarea v-if="props.type=='textarea'" v-model="model" :name="props.name" :rows="10" :readonly="props.readonly" @update:modelValue="emit('change')" class="w-full"/>  
      <USelect v-if="props.type=='select'" :items="props.options" v-model="model" :name="props.name" class="w-full"
         :placeholder="`Select ${props.label}`" :readonly="props.readonly" @update:modelValue="emit('change')"/>
      <USelectMenu v-if="props.type=='selectMenu'" :items="props.options" v-model="model" :name="props.name" virtualize class="w-full"
         :placeholder="`Select ${props.label}`" @update:modelValue="emit('change')"/>
   </UFormField>
</template>

<script setup>
const model = defineModel()

const emit = defineEmits(['change'])

const props = defineProps({
   label: {
      type: String,
      required: true
   },
   name: {
      type: String,
      required: true
   },
   type: {
      type: String,
      default: "text"
   },
   options: {
      type: Array,
      default: []
   },
   required: {
      type: Boolean,
      default: false
   },
   error: {
      type: String,
      default: null
   },
   readonly: {
      type: Boolean,
      default: false
   }
})
</script>

<style lang="scss" scoped>
</style>