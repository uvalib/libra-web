<template>
   <h1>Optional Deposit Status</h1>
   <div class="row-between p-2 border border-brand-grey-100 items-center">
      <span>Total works: {{ registrar.total }}</span>
      <div class="row-left gap-4">
         <UPagination color="neutral" variant="ghost" show-edges
            v-model:page="registrar.currPage" :items-per-page="registrar.limit" 
            :total="registrar.total" @update:page="pageChanged"
         />
         <USelect v-model="registrar.limit" :items="[25,50,100]" @change="perPageChanged" />
      </div>
   </div>
   <UTable :data="registrar.deposits" :columns="columns" v-model:expanded="expanded" v-model:sorting="sorting"
      sticky class="h-[calc(100vh-250px)] border border-t-0 border-brand-grey-100" 
   >
      <template #expand-cell  ="{ row }">
         <UButton color='neutral' variant='ghost' icon='i-lucide-chevron-right' aria-label='Expand' 
            :ui="{ leadingIcon: ['transition-transform',row.getIsExpanded() ? 'rotate-90' : '']}"
            @click="row.toggleExpanded()"/>
      </template>
      <template #expanded="{ row }">
         <div class="column gap-1 border border-brand-grey-100 rounded-sm">
            <div class="font-bold p-2 border-b border-brand-grey-100">Registered Students</div>
            <UTable :data="row.original.students" :columns="studentColumns" size="sm" >
                <template #completedAt-cell="{ row }">
                  <div v-if="row.original.completedAt">{{ $formatDateTime(row.original.completedAt) }}</div>
                  <div v-else class="none">No</div>
               </template>
            </UTable>
         </div>
      </template>
      <template #registrar-header="{ column }">
         <FilterPopover :label="column.columnDef.header" :applied="isFilterApplied(column.id)" @clear="clearFilter(column.id)" @apply="applyFilters">
            <UInput v-model="filters.registrar" class="w-full" placeholder="Registrar..." />   
         </FilterPopover>
      </template>
      <template #submittedAt-header="{ column }">
         <UButton color="neutral" variant="ghost" :icon="sortIcon(column)" @click="sortClicked(column)"> 
            <span class="text-start font-bold">{{ column.columnDef.header }}</span>
         </UButton>
      </template>
      <template #submittedAt-cell="{ row }">
         {{ $formatDateTime(row.original.submittedAt) }}
      </template>
      <template #program-header="{ column }">
         <FilterPopover :label="column.columnDef.header" :applied="isFilterApplied(column.id)" @clear="clearFilter(column.id)" @apply="applyFilters">
            <USelectMenu v-model="filters.program" :items="system.programs" virtualize :ui="{ content: 'w-50' }"
                labelKey="program" valueKey="program" class="w-full" placeholder="Program..." />
         </FilterPopover>
      </template>
      <template #degree-header="{ column }">
         <FilterPopover :label="column.columnDef.header" :applied="isFilterApplied(column.id)" @clear="clearFilter(column.id)" @apply="applyFilters">
            <USelect v-model="filters.degree" :items="system.degrees" :ui="{ content: 'w-50'}"
                labelKey="degree" valueKey="degree" class="w-full" placeholder="Degree..." />
         </FilterPopover>
      </template>
      <template #students-cell="{ row }">
         {{ row.original.students.length }}
      </template>
   </UTable>
</template>

<script setup>
import { onMounted, computed, ref } from 'vue'
import { useRegistrarStore } from "@/stores/registrar"
import { useSystemStore } from "@/stores/system"
import FilterPopover from '@/components/FilterPopover.vue'

const registrar = useRegistrarStore()
const system = useSystemStore()

const studentColumns = [
   { accessorKey: 'computeID', header: 'Computing ID'},  
   { accessorKey: 'workID', header: 'Work ID'},  
   { accessorKey: 'completedAt', header: 'Completed'},  
]

const columns = [
   { accessorKey: 'expand', header: ""},
   { accessorKey: 'registrar', header: 'Registrar', meta: { class: { th: 'w-[100px]!', td: 'w-[100px]!' } } },
   { accessorKey: 'submittedAt', header: "Submitted", meta: { class: { th: 'w-[170px]!', td: 'w-[170px]!' } } }, 
   { accessorKey: 'program', header: 'Program'},
   { accessorKey: 'degree', header: 'Degree'},
   { id: 'students', header: 'Students'}
]

const expanded = ref({})
const sorting = ref([ { id: 'submittedAt', desc: true }])

const filters = ref({
   registrar: null,
   submittedAt: null,
   program: null,
   degree: null,
})

const hasFilters = computed(() => {
   return ( filters.value.registrar.value ||  filters.value.submitted_at.value || 
        filters.value.program.value ||  filters.value.degree.value)  
})

const clearRegistrarDisabled = computed(() =>{
   return (!filters.value.registrar.value)  
})

onMounted( () => {
   // default search by 25 m0st recent registrations
   registrar.optDepositStatusSearch()
})

const expandAll = () => {
   // reduse the array of deposits into an object with field ${id}: true for each deposits identifier
   expandedRows.value = registrar.deposits.reduce((accumulator, d) => (accumulator[d.id] = true) && accumulator, {})
}

const collapseAll = () => {
   expandedRows.value = {}
}

const perPageChanged = (() => {
   registrar.currPage = 1
   pageChanged()
})
const pageChanged = (() => {
   doSearch()
})

const doSearch = (() => {
   registrar.filters = {}
   if ( filters.value.registrar ) {
      registrar.filters['registrar'] = filters.value.registrar
   }
   if ( filters.value.degree ) {
      registrar.filters['degree'] = filters.value.degree
   }
   if ( filters.value.program ) {
      registrar.filters['program'] = filters.value.program
   }
   if ( filters.value.submittedAt ) {
      registrar.filters['submittedAt'] = filters.value.submittedAt
   }
   registrar.optDepositStatusSearch()
})

const isFilterApplied = ((name) => {
   return filters.value[name] != null 
})
const clearFilter = ((name) => {
   filters.value[name] = null 
   registrar.resetSearch()
   doSearch()
})
const applyFilters = (() => {
   registrar.resetSearch()
   doSearch()  
})

const sortIcon = ((column) => {
   const isSorted = column.getIsSorted()
   if (isSorted) {
      if (isSorted === 'asc') return 'i-lucide-arrow-up-narrow-wide'
      return 'i-lucide-arrow-down-wide-narrow'
   }
   return 'i-lucide-arrow-up-down'
})
const sortClicked = (async (column) => {
   const isSorted = column.getIsSorted()
   registrar.sortField = column.id
   registrar.sortOrder = "asc"
   if (isSorted === "asc") {
      registrar.sortOrder = "desc"   
   }
   doSearch()
   column.toggleSorting(column.getIsSorted() === 'asc')
})
</script>

<style lang="scss" scoped>
</style>