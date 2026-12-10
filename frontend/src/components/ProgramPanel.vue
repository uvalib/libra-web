<template>
<div class="flex flex-row flex-wrap justify-between gap-4 items-start">
   <dl>
      <dt>Institution:</dt>
      <dd>{{ etdRepo.work.author.institution  }}</dd>

      <dt id="admin-program">Program:</dt>
      <dd v-if="props.admin == false">{{ etdRepo.work.program  }}</dd>
      <dd v-else>
         <USelectMenu v-model="etdRepo.work.program" :items="programs" create-item ariaLabelledby="admin-program" @update:modelValue="emit('changed')"/>
      </dd>

      <dt id="admin-degree">Degree:</dt>
      <dd v-if="props.admin == false">{{ etdRepo.work.degree }}</dd>
      <dd v-else>
         <USelect v-model="etdRepo.work.degree" :items="degrees" ariaLabelledby="admin-degree" @update:modelValue="emit('changed')"/>
      </dd>
   </dl>
   <div class="column gap-2">
      <dl>
         <dt>Date Created:</dt>
         <dd>{{ $formatDate(etdRepo.createdAt) }}</dd>

         <template v-if="etdRepo.isDraft==false">
            <dt class="label">Date Published:</dt>
            <dd v-if="editDate" class="row-right items-center gap-2">
               <UInputDate v-model="newDate" locale="en-CA" :ui="{ segment: 'focus:bg-brand-blue-alt-300 group-hover:focus:bg-brand-blue-alt-300' }"/>
               <UButton icon="i-lucide-x" color="secondary" aria-label="cancel" size="sm" @click="cancelDate" :disabled="etdRepo.saving"/>
               <UButton icon="i-lucide-check" color="secondary" aria-label="rename" size="sm" @click="updateDate" :loading="etdRepo.saving"/>
            </dd>
            <dd v-else class="row-right items-center gap-2">
               <span>{{ $formatDate(etdRepo.publishedAt) }}</span>
               <UButton v-if="props.admin" label="Edit" size="xs" icon="i-lucide-edit" color="secondary" @click="editDateClicked"/>
            </dd>
         </template>
      </dl>
      <div class="text-brand-red-A text-center" v-if="dateError">{{ dateError }}</div>
      <AuditsModal :workID="etdRepo.work.id"/>
   </div>
</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import AuditsModal from '@/components/AuditsModal.vue'
import { useSystemStore } from "@/stores/system"
import { useETDStore } from "@/stores/etd"
import { parseDate, today, getLocalTimeZone } from '@internationalized/date'

const system = useSystemStore()
const etdRepo = useETDStore()

const editDate = ref(false)
const newDate = ref()
const dateError = ref("")

const emit = defineEmits( ['changed'])

const props = defineProps({
   admin: {
      type: Boolean,
      default: false
   }
})

const editDateClicked = (() => {
   newDate.value = parseDate(etdRepo.publishedAt.slice(0, 10))
   editDate.value = true
})
const cancelDate = (() => {
   dateError.value = ""
   editDate.value = false
})
const updateDate = ( async () => {
   const nd = newDate.value
   const curr = today( getLocalTimeZone() )
   if (nd.compare(curr) > 0) {
      dateError.value = "Publication date cannot be in the future"
      return
   }

   await etdRepo.updatePublishedDate( newDate.value.toString() )
   if ( system.showError == false ) {
      system.toastMessage("Updated", "The publication date has been updated")
      editDate.value = false
   }
})

const programs = computed( () =>{
   if (etdRepo.source == "sis") return system.sisPrograms
   return system.optPrograms
})

const degrees = computed( () =>{
   if (etdRepo.source == "sis") return system.sisDegrees
   return system.optDegrees
})
</script>

<style lang="scss" scoped>
dl {
   grid-template-columns: max-content auto;
   display: grid;
   grid-column-gap: 0.75rem;
   padding: 0;
   margin: 0;
   dt {
      font-weight: bold;
      text-align: right;
      padding: 0.3rem 0;
      white-space: nowrap;
   }
   dd {
      padding: 0.3rem 0;
      margin: 0;
   }
}
</style>

