<template>
   <UModal v-model:open="isOpen" :modal="true" :dismissible="false" :close="true" title="Set End Date">
      <UButton @click="show" label="Change" color="secondary" size="sm"/> 
      <template #body>
         <div class="column gap-2">
            <div>Select the Limited Access end date</div>
            <UButton label="6 Months" color="secondary" @click="setEmbargoEndDate(6,'month')"/>
            <UButton label="1 Year" color="secondary" @click="setEmbargoEndDate(1,'year')"/>
            <UButton label="2 Years" color="secondary" @click="setEmbargoEndDate(2,'year')"/>
            <UButton label="5 Years" color="secondary" @click="setEmbargoEndDate(5,'year')"/>
            <UButton v-if="showTenYear" label="10 Years" color="secondary" @click="setEmbargoEndDate(10,'year')"/>
            <UButton v-if="props.admin && props.visibility=='embargo'" label="Forever" color="secondary" @click="newEndDate = null"/>
            <UFormField v-if="props.admin" label="Manual end date" class="mt-4" :ui="{label: 'font-normal'}">
               <UFieldGroup>
                  <UInputDate v-model="manualEndDate" locale="en-CA" :ui="{ segment: 'focus:bg-brand-blue-alt-300 group-hover:focus:bg-brand-blue-alt-300' }"/>
                  <UButton label="Set" color="secondary" @click="dateEntered"/>
               </UFieldGroup>
            </UFormField>
         </div>
      </template>
      <template #footer >
         <span v-if="newEndDate" class="mr-auto"><b>End date</b>: {{ newEndDate.toString() }}</span>
         <span v-else class="mr-auto">No expiration date</span>
         <div class="row-right gap-2">
            <UButton color="secondary" label="Cancel" @click="isOpen=false"/>
            <UButton label="OK" @click="okClicked"/> 
         </div>
      </template>
   </UModal>   
</template>

<script setup>
import { ref, computed } from 'vue'
import { today, getLocalTimeZone, parseDate, toCalendarDateTime } from '@internationalized/date'

const emit = defineEmits( ['picked'])
const props = defineProps({
   admin: {
      type: Boolean,
      default: false
   },
   program: {
      type: String,
      default: ""
   },
   degree: {
      type: String,
      default: ""
   },
   visibility: {
      type: String,
      required: true
   },
   endDate: {
      type: String,
      default: null
   },
})
const isOpen = ref(false)
const manualEndDate = ref()
const newEndDate = ref()

const show = (() => {
   newEndDate.value =  parseDate(props.endDate.slice(0, 10))
   manualEndDate.value = parseDate(props.endDate.slice(0, 10))
   isOpen.value = true
})

const showTenYear = computed( () => {
   if ( props.admin) return true
   return ( props.program.includes('Creative Writing') && props.degree == 'MFA (Master of Fine Arts)' )
})

const okClicked = (() => {
   let dateStr = null 
   if ( newEndDate.value ) {
       dateStr = toCalendarDateTime(newEndDate.value).toString() + 'Z'
   }
   emit("picked", dateStr)
   isOpen.value = false
})

const dateEntered = (() => {
   newEndDate.value = manualEndDate.value
})

const setEmbargoEndDate = ((count, type) => {
   const curr = today( getLocalTimeZone() )
   if (type=="month") {
      newEndDate.value = curr.add({months: count}) 
   } else {
      newEndDate.value = curr.add({years: count}) 
   }
   manualEndDate.value = newEndDate.value
})
</script>

<style lang="scss" scoped>
</style>