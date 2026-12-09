<template>
   <UModal v-model:open="auditStore.show" :modal="true" :dismissible="false" :close="true" title="Audit Log" :fullscreen="true">
      <UButton v-if="props.workTitle" @click="show" label="View Audit Log" color="secondary" size="sm"
         :aria-describedby="props.workID"
      />
      <UButton v-else @click="show" label="View Audit Log" color="secondary" size="sm"/> 
      <template #body>
         <WaitSpinner v-if="auditStore.working" :overlay="false" message="Loading Audit History..." />
         <div v-if="auditStore.error" class="text-lg text-center m-6">There is no audit log for this work.</div>
         <UTable v-else :data="auditStore.audits" :columns="columns" virtualize sticky class="max-h-screen">
            <template #eventTime-cell="{ row }">
               <div v-if="row.original.published">{{ $formatDateTime(row.original.eventTime) }}</div>
            </template>
         </UTable>
      </template>
   </UModal>
</template>

<script setup>
import { ref } from 'vue'
import WaitSpinner from "@/components/WaitSpinner.vue"
import { useAuditStore } from '@/stores/audit'

const auditStore = useAuditStore()
const isOpen = ref(false)

const columns = [
   { accessorKey: 'who', header: 'Who' }, 
   { accessorKey: 'fieldName', header: 'Field' }, 
   { accessorKey: 'before', header: 'Before' }, 
   { accessorKey: 'after', header: 'After' }, 
]

const props = defineProps({
   workID: {
      type: String,
      required: true
   },
   workTitle: {
      type: String,
      required: false
   },
})

const show = (() => {
   auditStore.getAudits(props.workID)
   isOpen.value = true
})
</script>

<style scoped>
.loading {
   text-align: center;
   padding: 30px;
}
p.error {
   font-size: 1.4em;
   text-align: center;

   span {
      display: block;
      margin: 10px 0;
      font-size: 0.8em;
   }
}
</style>