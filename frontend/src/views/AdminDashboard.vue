<template>
   <div class="w-[90%] mx-auto column gap-4 pb-6">
      <div class="row-between items-center">
         <h1>Admin Dashboard</h1>
         <UButton color="secondary" size="sm" icon="i-lucide-edit" label="Supported Mime Types" @click="editMimeTypesClicked()"/>
      </div>
      <WaitSpinner v-if="admin.working" :overlay="true" message="<div>Please wait...</div><p>Loading works</p>" />

      <div class="row-left gap-2 items-center">
         <UFieldGroup class="flex-1">
            <UInput v-model="admin.query" icon="i-lucide-search" placeholder="Search..." @keypress="searchKeyPressed($event)" class="grow"/>
            <UButton label="Search" @click="admin.search()" :disabled="admin.working"/>
         </UFieldGroup>
         <UButton color="secondary" label="Reset Search" @click="admin.resetSearch()"/>
         <UButton color="secondary" label="Export" @click="admin.exportCSV()"
            :disabled="admin.total == 0 || admin.working || admin.searchCompleted == false|| admin.total >= system.maxSearchHits" :loading="admin.working"
         />
      </div>

      <UCard title="Filter Results">
         <div class="column gap-4">
            <div class="row-wrap gap-4">
               <UFormField label="Status">
                  <USelect v-model="admin.statusFilter" :items="publishOpts" @update:modelValue="statusChanged"/>
               </UFormField>
               <UFormField label="Source">
                  <USelect v-model="admin.sourceFilter" :items="sourceOpts" />
               </UFormField>
               <UFormField label="Date Created">
                  <!-- note: locale="en-CA" is needed to get yyyy-mm-dd formatted dates -->
                  <UInputDate range v-model="admin.createdFilter" highlight separator-icon="i-lucide-arrow-right" locale="en-CA"
                     :ui="{ segment: 'focus:bg-brand-blue-alt-300 group-hover:focus:bg-brand-blue-alt-300' }"/>
               </UFormField>
               <UFormField label="Date Published">
                  <UInputDate range v-model="admin.publishedFilter" highlight separator-icon="i-lucide-arrow-right" locale="en-CA"
                     :ui="{ segment: 'focus:bg-brand-blue-alt-300 group-hover:focus:bg-brand-blue-alt-300' }"/>
               </UFormField>
            </div>
            <div class="row-between items-center">
               <span><b>IMPORTANT</b>: Date ranges require complete 'yyyy-mm-dd' values for both 'to' and 'from'.</span>
               <UButton label="Apply Filter" icon="i-lucide-filter" @click="applyFilter" />
            </div>
         </div>
      </UCard>

      <div class="bg-white border border-brand-grey-100 rounded-md column">
         <h2 v-if="admin.searchCompleted == false" class="bg-brand-grey-200 font-bold rounded-t-md p-4 sm:px-2 px-2 py-2 border-b border-brand-grey-100">
            Recent Activity
         </h2>
         <div class="bg-brand-red-A text-white row-center gap-2 p-2 rounded-md" v-if="admin.total >= system.maxSearchHits">
            <UIcon class="size-6" name="i-lucide-triangle-exclamation-point"/>
            <span class="font-bold">Results are capped at {{ system.maxSearchHits }} hits. Please narrow your search.</span>
         </div>
         <div v-if="admin.total > 0" class="row-between p-2 border-b items-center">
            <span>Total works: {{ admin.total }}</span>
            <div class="row-left gap-4">
               <UPagination color="neutral" variant="ghost" show-edges
                  v-model:page="admin.currPage" :items-per-page="admin.limit" 
                  :total="admin.total" @update:page="pageChanged"
               />
               <USelect v-model="admin.limit" :items="[25,50,100]" @change="perPageChanged" />
            </div>
         </div>
  
         <UTable :data="admin.hits" :columns="columns" v-model:sorting="sorting" :empty="`No matching works found for '${admin.query}'`" 
            sticky class="h-[calc(100vh-510px)]" >
         >
            <template #source-cell="{ row }">
               <div v-if="row.original.source=='sis'" class="capitalize">{{ row.original.source }}</div>
               <div v-else-if="row.original.source=='libra-oa'">Libra-OA</div>
               <div v-else class="capitalize">{{ row.original.source }}</div>
            </template>
            <template #created-header="{ column }">
               <UButton color="neutral" variant="ghost" :icon="sortIcon(column)" @click="sortClicked(column)"> 
                  <span class="text-start">{{ column.columnDef.header }}</span>
               </UButton>
            </template>
            <template #created-cell="{ row }">
               {{ $formatDateTime(row.original.created) }}
            </template>
            <template #modified-header="{ column }">
               <UButton color="neutral" variant="ghost" :icon="sortIcon(column)" @click="sortClicked(column)"> 
                  <span class="text-start">{{ column.columnDef.header }}</span>
               </UButton>
            </template>
            <template #modified-cell="{ row }">
               <div v-if="row.original.modified">{{ $formatDateTime(row.original.modified) }}</div>
               <div v-else class="italic">N/A</div>
            </template>
            <template #published-header="{ column }">
               <UButton color="neutral" variant="ghost" :icon="sortIcon(column)" @click="sortClicked(column)"> 
                  <span class="text-start">{{ column.columnDef.header }}</span>
               </UButton>
            </template>
            <template #published-cell="{ row }">
               <div v-if="row.original.published">{{ $formatDateTime(row.original.published) }}</div>
               <div v-else class="italic">N/A</div>
            </template>
            <template #title-cell="{ row }">
               <div v-if="row.original.title">{{ row.original.title }}</div>
               <div v-else class="italic">Undefined</div>
            </template>
            <template #actions-cell="{ row }">
               <div  class="column gap-2">
                  <UButton label="Edit Work" color="secondary" size="sm" :to="`/admin/etd/${row.original.id}`"/>
                  <AuditsModal :workID="row.original.id" :workTitle="row.original.title"/>
                  <UButton v-if="row.original.author.computeID" :label="`Become User ${row.original.author.computeID}`" color="secondary"
                     size="sm" @click="admin.becomeUser(row.original.author.computeID)"
                  />
                  <a v-if="row.original.published" class="row-center gap-2" target="_blank" aria-describedby="new-window"
                     :href="`./public_view/${row.original.id}`">
                     <div>Public View</div>
                     <UIcon name="i-lucide-external-link" class="size-5"/>
                  </a>
               </div>
            </template>
         </UTable>
      </div>
   </div>

    <UModal v-model:open="editMime" :modal="true" :dismissible="false" :close="false" title="Supported Mime Types" @leave="editMime=false">
      <template #body>
         <div class="row-left items-center gap-2">
            <UInput v-model="newMime" class="flex-1" />   
            <UButton label="Add" icon="i-lucide-plus" @click="addMimeTypeClicked()" />
         </div>
         <div class="row-wrap items-center gap-2 mt-4">
            <UButton v-for="mime in system.mimeTypes" :label="mime" class="rounded-full" 
               color="secondary" size="sm" icon="i-lucide-circle-x" @click="removeMimeType(mime)"/>
         </div>
      </template>
      <template #footer>
         <UButton label="Cancel" color="secondary" @click="editMime=false"/>
         <UButton label="Update" @click="updateMimeTypes()"/>
      </template>
    </UModal>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useAdminStore } from "@/stores/admin"
import { useSystemStore } from "@/stores/system"
import WaitSpinner from '@/components/WaitSpinner.vue'
import AuditsModal from '@/components/AuditsModal.vue'

const admin = useAdminStore()
const system = useSystemStore()

const newMime = ref("")
const editMime = ref(false)

const sorting = ref([])
const columns = [
   { accessorKey: 'source', header: 'Source', meta: { class: { th: 'w-[100px]!', td: 'w-[100px]!' } } }, 
   { accessorKey: 'id', header: 'ID', meta: { class: { th: 'w-[230px]!', td: 'w-[230px]!' } } }, 
   { accessorKey: 'created', header: 'Created'},
   { accessorKey: 'modified', header: 'Modified'},
   { accessorKey: 'published', header: 'Published'},
   { id: 'author', header: 'Author', accessorFn: (row) => `${row.author.lastName}, ${row.author.firstName}`},
   { accessorKey: 'title', header: 'Title'},
   { id: 'actions', header: "Actions" }
]

const publishOpts = computed(() => {
   return[ {label: "Any", value: "any"}, {label: "Draft", value: "draft"}, {label: "Published", value: "published"} ]
})
const sourceOpts = computed(() => {
   return[ {label: "Any", value: "any"}, {label: "SIS", value: "sis"}, {label: "Optional", value: "optional"} ]
})

onMounted( () => {
   if (admin.searchCompleted == false) {
      admin.getRecentActivity()
   }
})

const editMimeTypesClicked = (() => {
   system.getMimeTypes()
   editMime.value=true
})

const removeMimeType = ((t)=> {
    system.mimeTypes =  system.mimeTypes.filter( mt => mt != t) 
})

const addMimeTypeClicked = (() => {
   system.mimeTypes.push( newMime.value )
   newMime.value = ""
})

const updateMimeTypes = (()=> {
   admin.updateMimeTypes( system.mimeTypes )
   editMime.value = false
})

const statusChanged = (() => {
   if (admin.statusFilter == 'draft' ) {
      admin.publishedFilter.from = null
      admin.publishedFilter.to = null
   }
})

const applyFilter = (() => {
   if (admin.isCreatedFilterValid == false || admin.isPublishedFilterValid == false) {
      system.toastError("Incomplete date range", "Please specify both to and from dates in the date filter")
      return
   }
   admin.search()
})

const perPageChanged = (() => {
   admin.currPage = 1
   pageChanged()
})
const pageChanged = (() => {
   admin.search()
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
   admin.sortField = column.id
   admin.sortOrder = "asc"
   if (isSorted === "asc") {
      admin.sortOrder = "desc"   
   }
   admin.search()
   column.toggleSorting(column.getIsSorted() === 'asc')
})

const searchKeyPressed = ((event) => {
   admin.sortField = ""
   admin.sortOrder = ""
   admin.offset = 0
   admin.searchCompleted = false
   if (event.keyCode == 13) {
      admin.search()
   }
})
</script>

<style lang="scss" scoped>
// .admin {
//    margin: 0 auto 50px;
//    min-height: 600px;
//    text-align: left;
//    display: flex;
//    flex-direction: column;
//    gap: 20px;

//    h1 {
//       display: flex;
//       flex-flow: row wrap;
//       justify-content: space-between;
//       gap: 10px;
//       padding-bottom: 0;
//    }

//    div.filter-content {
//       display: flex;
//       flex-direction: column;
//       gap: 20px;
//       padding-top: 10px;
//       .row {
//          display: flex;
//          flex-flow: row wrap;
//          justify-content: flex-start;
//          align-items: baseline;
//          gap: 25px;
//       }
//       .filter, .range {
//          display: flex;
//          flex-flow: row wrap;
//          justify-content: flex-start;
//          align-items: baseline;
//          gap: 10px;
//          label {
//             white-space: nowrap;;
//          }
//       }
//       .footer {
//          display: flex;
//          flex-flow: row wrap;
//          justify-content: space-between;
//          align-items: baseline;
//       }
//    }

//    h2 {
//       margin: 0;
//    }

   
//    a.public-view {
//       display: flex;
//       flex-flow: row nowrap;
//       gap: 5px;
//       align-items: center;
//       justify-content: center;
//       margin-top: 10px;
//    }

//    .cap-note {
//       text-align: center;
//       display: flex;
//       flex-flow: row nowrap;
//       gap: 10px;
//       justify-content: center;
//       align-items: center;
//       background-color: $uva-red-A;
//       color: white;
//       font-weight: bold;
//       padding: 5px;
//       border-radius: 0.3rem;
//       i {
//          font-weight: bold;
//          font-size: 1.25rem
//       }
//    }

//    .search {
//       display: flex;
//       flex-flow: row wrap;
//       align-items: center;
//       justify-content: flex-start;
//       margin-top: 20px;
//       label {
//          display: flex;
//          flex-flow: row wrap;
//          gap: 10px;
//          justify-content: flex-start;
//          align-items: baseline;
//       }
//       .p-select {
//          width: 130px;
//          text-align: center;
//       }
//       .search-input {
//          display: flex;
//          flex-flow: row nowrap;
//          justify-content: flex-start;
//          align-items: center;
//          gap: 0;
//          flex-grow: 1;
//          input {
//             border-radius: 0.3rem 0 0 0.3rem;
//             border-right:0;
//          }
//          button {
//             border-radius:  0 0.3rem 0.3rem 0;
//          }
//          .query {
//             flex-grow: 1;
//          }
//       }
//    }

//    .none {
//       text-align: center;
//       font-size: 1.25em;
//       color: $uva-grey-A;
//       font-style: italic;
//       padding: 20px;
//    }
//    .na {
//       color: $uva-grey-A;
//       font-style: italic;
//    }
//    .acts {
//       display: flex;
//       flex-direction: column;
//       align-items: stretch;
//       justify-content: flex-start;
//       gap: 0.5rem;
//    }
// }
// .add-mime {
//    display: flex;
//    flex-flow: row nowrap;
//    gap: 10px;
//    margin-bottom: 15px;
// }
// .types {
//    display: flex;
//    flex-flow: row wrap;
//    gap: 10px;
// }
</style>