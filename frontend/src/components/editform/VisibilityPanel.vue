<template>
   <UAccordion :items="[{label: 'Access and Visibility', value: 'access'}]" defaultValue="access">
      <template #trailing="{ open }">
         <div class="row-right gap-4">
            <CompleteIndicator :complete="etdRepo.visibility != ''" />
            <UIcon name="i-lucide-chevron-down" class="size-5 transition-transform duration-200" :class="{ 'rotate-180': open }" />
         </div>
      </template>
      <template #body="{ }">
         <div class="column gap-4">
            <div>
               For more information, see the
               <a href="https://uvapolicy.virginia.edu/policy/PROV-014" target="_blank" aria-describedby="new-window">Provost Policy on Access Levels for Libra ETD deposits</a>.
            </div>

            <div v-if="etdRepo.visibility == 'embargo' && user.isAdmin == false" class="column text-md">
               <!-- ETD can only be embargoed by an admin. When this happens, lock out the visibility for the user with a message -->
               <div class="text-lg font-bold" >This work is under embargo.</div>
               <div>Files will NOT be available to anyone until {{ $formatDate(etdRepo.embargoReleaseDate) }}.</div>
               <div>After that, files will be be available worldwide.</div>
            </div>
            <template v-else>
               <URadioGroup v-model="etdRepo.visibility" :items="visibilityOpts" orientation="vertical" @update:modelValue="visibilityUpdated" :ui="{ item: 'items-center' }">
                  <template #label={item}>
                     <span class="visibility font-bold text-white p-2 bg-brand-blue w-50 block text-center rounded-sm" :class="item.value"> 
                        {{ item.label }}
                     </span>
                  </template>
               </URadioGroup>
  
               <div v-if="etdRepo.visibility == 'uva' || (user.isAdmin && etdRepo.visibility == 'embargo')" class="column gap-1">
                  <div v-if="etdRepo.visibility == 'uva'">Files available to UVA only until:</div>
                  <div v-else>Files unavailable to anyone until:</div>
                  <div class="row-left gap-2 items-center">
                     <span v-if="etdRepo.embargoReleaseDate">{{ $formatDate(etdRepo.embargoReleaseDate) }}</span>
                     <span v-else>Never</span>
                     <DatePickerDialog :endDate="etdRepo.embargoReleaseDate" :admin="user.isAdmin"
                        :visibility="etdRepo.visibility" @picked="endDatePicked"
                        :degree="etdRepo.work.degree" :program="etdRepo.work.program" />
                  </div>
                  <div>After that, files will be be available worldwide.</div>
               </div>
               <div v-else-if="etdRepo.visibility == 'open'">
                  All files will be available worldwide.
               </div>
            </template>
            <div class="text-brand-red-B" v-if="props.error">{{ props.error }}</div>
         </div>
      </template>
   </UAccordion>
</template>

<script setup>
import { computed } from 'vue'
import DatePickerDialog from "@/components/editform/DatePickerDialog.vue"
import { useETDStore } from "@/stores/etd"
import { useUserStore } from "@/stores/user"
import { useSystemStore } from "@/stores/system"

const etdRepo = useETDStore()
const user = useUserStore()
const system = useSystemStore()

const emit = defineEmits( ['change'])

const props = defineProps({
   error: {
      type: String,
      default: "" 
   }
})

const visibilityOpts = computed( () => {
   if (user.isAdmin) {
      return system.visibility
   }
   return system.userVisibility
})

const visibilityUpdated = (() => {
   if (etdRepo.visibility == "embargo" || etdRepo.visibility == "uva") {
      etdRepo.embargoReleaseVisibility = "open"
      let endDate = new Date()
      endDate.setMonth( endDate.getMonth() + 6)
      etdRepo.embargoReleaseDate = endDate.toJSON()
   }
   emit('change')
})

const endDatePicked = ( (newDate) => {
   etdRepo.embargoReleaseDate = newDate
   emit('change')
})
</script>

<style lang="scss" scoped>
.visibility.open {
   background-color: var(--color-brand-green-B);
}
.visibility.uva {
   background-color: var(--color-brand-orange-A);
}
.visibility.embargo {
   background-color: var(--color-brand-blue-alt-A);
}
</style>