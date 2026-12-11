<template>
   <div class="colum gap-2">
      <div class="row-between items-center">
         <h1>Libra ETD Work</h1>
         <span v-if="etdRepo.isDraft && !etdRepo.error" class="bg-brand-blue-alt-400 p-2 border rounded-md">DRAFT</span>
      </div>
      <div v-if="!etdRepo.error" class="help">
         View <a target="_blank" aria-describedby="new-window" href="https://www.library.virginia.edu/libra/etds/etds-checklist">ETD Submission Checklist</a> for help.
      </div>
   </div>
   <WaitSpinner v-if="etdRepo.working" :overlay="true" message="<div>Please wait...</div><p>Loading Work</p>" />
   <div v-else-if="etdRepo.error" class="text-center pt-10">
      <div class="text-2xl">Sorry, a system error has occurred!</div>
      <div>{{ etdRepo.error }}</div>
   </div>
   <div v-else class="column gap-4 mt-4 bg-white pb-4">
      <UAccordion :items="[{label: 'Metadata', value: 'metadata'}]" defaultValue="metadata">
         <template #trailing="{ open }">
            <div class="row-right gap-4">
               <CompleteIndicator :complete="metadataComplete" />
               <UIcon name="i-lucide-chevron-down" class="size-5 transition-transform duration-200" :class="{ 'rotate-180': open }" />
            </div>
         </template>
         <template #body="{ }">
            <ProgramPanel :admin="user.isAdmin" @changed="formChanged"/>
             <div class="mt-4 column gap-4">
               <LabeledInput label="Title" name="work.title" :required="true" @change="formChanged" :error="errors.title"
                  v-model="etdRepo.work.title" :readonly="etdRepo.source == 'sis' && user.isAdmin == false"
               />
               <UCard title="Author" variant="subtle">
                  <div class="row-wrap  gap-4">
                     <LabeledInput label="First Name" name="work.author.firstName" :required="true" v-model="etdRepo.work.author.firstName"
                        @change="formChanged" :error="errors.firstName" class="flex-1"/>   
                     <LabeledInput label="Last Name" name="work.author.lastName" :required="true" v-model="etdRepo.work.author.lastName" 
                        @change="formChanged" :error="errors.lastName" class="flex-1"/>  
                  </div>
               </UCard>
               <AdvisorsPanel :errors="errors.advisors" @change="formChanged" />  
               <LabeledInput label="Abstract" name="work.abstract" :required="true" v-model="etdRepo.work.abstract" type="textarea" 
                  @change="formChanged" :error="errors.abstract"/>
               <RepeatField title="Keywords" label="Keyword" name="keyword" @change="formChanged" help="Add one keyword or keyword phrase per line." v-model="etdRepo.work.keywords" />
               <LabeledInput label="Language" name="work.language" v-model="etdRepo.work.language" type="selectMenu" :options="system.languages" @change="formChanged"/>
               <RepeatField title="Related Links" label="Link" @change="formChanged" name="related"
                  help="A link to a website or other specific content (audio, video, PDF document) related to the work. Add one link per line."
                  v-model="etdRepo.work.relatedURLs"
               />
               <RepeatField title="Sponsoring Agencies" label="Agency" name="agency" @change="formChanged" v-model="etdRepo.work.sponsors" help="Add one agency per line."/>
               <LabeledInput label="Notes" name="work.notes" v-model="etdRepo.work.notes" type="textarea" @change="formChanged"/>
               <LabeledInput v-if="user.isAdmin" label="Admin Notes" name="work.adminNotes" v-model="etdRepo.work.adminNotes" type="textarea" @change="formChanged"/>
               <div class="column gap-2">
                  <LabeledInput label="Rights" name="licenseID" :required="true" v-model="etdRepo.licenseID" type="select" 
                     :options="licenses" @change="formChanged" :error="errors.licenseID"/>
                  <div class="italic">
                     Libra lets you choose an open license when you post your work, and will prominently display the
                     license you choose as part of the record for your work. See
                     <a href="https://creativecommons.org/share-your-work" target="_blank" aria-describedby="new-window">Choose a Creative Commons License</a>
                     for option details.
                  </div>
               </div>
             </div>
         </template>
      </UAccordion>
      
      <FilesPanel />
      <VisibilityPanel :error="errors.visibility" @change="formChanged"/>
      
   </div>
   <div v-if="!etdRepo.error && !etdRepo.working" class="mx-[calc(50%-50vw)] w-screen sticky left-0 
      bottom-0 bg-brand-grey-200/70 p-2 flex flex-row flex-wrap justify-between items-center gap-2 
      border border-brand-grey rounded-t-md backdrop-blur-sm" 
   >
      <span class="row-wrap gap-2">
         <template v-if="user.isAdmin">
            <UButton :disabled="!etdRepo.isPublished" label="Unpublish" color="error" @click="unpublishClicked" />
            <UButton :disabled="etdRepo.isPublished" label="Delete" color="error" @click="deleteClicked" />
         </template>
         <UButton label="Exit" color="secondary" @click="exitClicked" />
      </span>
      <span v-if="saveMessage" class="text-brand-green-B text-lg">{{ saveMessage }}</span>
      <span v-else>Last saved at {{ $formatDateTime(etdRepo.modifiedAt) }}</span>
      <UButton :disabled="previewDisabled"  color="success" @click="previewClicked" label="Review and submit" />
   </div>
</template>

<script setup>
import { ref, onBeforeMount, computed } from 'vue'
import { useSystemStore } from "@/stores/system"
import { useUserStore } from "@/stores/user"
import { useETDStore } from "@/stores/etd"
import { useAdminStore } from "@/stores/admin"
import { useConfirm } from "primevue/useconfirm"
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import { useIntervalFn } from '@vueuse/core'
import WaitSpinner from "@/components/WaitSpinner.vue"
import ProgramPanel from '@/components/ProgramPanel.vue'
import LabeledInput from '@/components/editform/LabeledInput.vue'
import RepeatField from '@/components/editform/RepeatField.vue'
import FilesPanel from '@/components/editform/FilesPanel.vue'
import VisibilityPanel from '@/components/editform/VisibilityPanel.vue'
import AdvisorsPanel from '@/components/editform/AdvisorsPanel.vue'
import CompleteIndicator from '@/components/CompleteIndicator.vue'

const confirm = useConfirm()
const router = useRouter()
const route = useRoute()
const system = useSystemStore()
const user = useUserStore()
const etdRepo = useETDStore()
const admin = useAdminStore()

const isDirty = ref(false)
const metadataComplete = ref(false)
const lastChangedAt = ref( new Date().getTime() )
const saveMessage = ref("")
const changedWhileSaving = ref(false)

const errors = ref({
   title: null,
   firstName: null,
   lastName: null,
   abstract: null,
   licenseID: null,
   visibility: null,
   advisors: [] // array will contain { lastName: "", firstName: "" } for each adcisor
})

useIntervalFn(() => {
   const nowMs = new Date().getTime()
   const delta = nowMs - lastChangedAt.value
   if ( delta > 3000 && isDirty.value ) {
      // if no recent activity and form is dirty, save it
      saveChanges()
   }
}, 1000)

const formChanged = (() => {
   if ( saveMessage.value != "") {
      changedWhileSaving.value = true
   }
   lastChangedAt.value = new Date().getTime()   
   isDirty.value = true
   validate() 
})

onBeforeRouteLeave( async () => {
   console.log("LEAVING EDIT PAGE...")
   if ( isDirty.value ) {
      console.log("SAVE CHANGES BEFORE ROUTE LEAVE")
      await saveChanges()
   }
})

onBeforeMount( async () => {
   if ( user.isSignedIn == false) {
      router.push("/forbidden")
      return
   }
   system.getMimeTypes()
   await etdRepo.getWork( route.params.id, "edit" )
   validate()
})

const previewDisabled = computed( () => {
   return ( isDirty.value || metadataComplete.value ==false || etdRepo.hasFiles==false || etdRepo.visibility == "")
})

const licenses = computed( () => {
   if ( user.isAdmin ) return system.licenses
   return system.licenses.filter( l => l.url != "https://creativecommons.org/licenses/by/2.0/")
})

const validate = (() => {
   metadataComplete.value = true
   errors.value.firstName = null
   if ( etdRepo.work.author.firstName == "" ) {
      metadataComplete.value = false
      errors.value.firstName = "First name is required"
   } 
   errors.value.lastName = null
   if ( etdRepo.work.author.lastName == "" ) {
      metadataComplete.value = false
      errors.value.lastName = "Last name is required"
   }
   errors.value.title = null
   if ( etdRepo.work.title == "" ) {
      metadataComplete.value = false
      errors.value.title = "Title is required"
   } 

   // FIXME
   errors.value.advisors = []
   if ( etdRepo.work.advisors.length == 0) {
      if ( user.isAdmin == false ) {
         // admins can override the advisor requirement
         metadataComplete.value = false
      }
   } else {
      etdRepo.work.advisors.forEach( (a) => {
         let advErr = {firstName: "", lastName: ""}
         if ( a.firstName == "") {
            metadataComplete.value = false
            advErr.firstName = 'Advisor first name is required'
         }
         if ( a.lastName == "") {
            metadataComplete.value = false
            advErr.lastName = 'Advisor last name is required'
         }
         errors.value.advisors.push( advErr )
      })
   }

   errors.value.abstract = null
   if ( etdRepo.work.abstract == "" ) {
      metadataComplete.value = false
      errors.value.abstract = "Abstract is required"
   }

   let licID = parseInt(etdRepo.licenseID)
   errors.value.licenseID = null
   if ( licID == 0 ) {
      metadataComplete.value = false
      errors.value.licenseID = "Rights are required"
   }

   errors.value.visibility = null
   if ( !etdRepo.visibility || etdRepo.visibility == "") {
      errors.value.visibility = "Visibility is required"
   }
})

const previewClicked = (() => {
    router.push(`/preview/${etdRepo.work.id}`)
})

const exitClicked = (async () => {
   router.push(user.homePage)
})

const unpublishClicked = ( () => {
   confirm.require({
      message: "Unpublish this work? It will no longer be visible to UVA or worldwide users. Are you sure?",
      header: 'Confirm Work Unpublish',
      icon: 'pi pi-question-circle',
      rejectClass: 'p-button-secondary',
      accept: (  ) => {
         admin.unpublish( etdRepo.work.id )
      },
   })
})

const deleteClicked = ( () => {
   confirm.require({
      message: "Delete this work? All data will be lost. This cannot be reversed. Are you sure?",
      header: 'Confirm Work Delete',
      icon: 'pi pi-question-circle',
      rejectClass: 'p-button-secondary',
      accept: (  ) => {
         admin.delete( etdRepo.work.id )
         router.push(user.homePage)
      },
   })
})

const saveChanges = ( async () => {
   saveMessage.value = "Saving changes..."
   let license = system.licenseDetail(etdRepo.licenseID)
   if (license) {
      etdRepo.work.license = license.label
      etdRepo.work.licenseURL = license.url
   }

   await etdRepo.update( )
   if ( system.showError == false ) {
      saveMessage.value = "Save complete"
      if ( changedWhileSaving.value == false ) {
         // if the user changed the form in the small window of time during the save, the 
         // changedWhileSaving flag is set. In this case, leave the dirty flag and edit time as is
         isDirty.value = false
         lastChangedAt.value = new Date().getTime()   
      } 
      changedWhileSaving.value = false
      validate()
      setTimeout( () =>  saveMessage.value = "", 2000)
   } else {
      return
   }
})
</script>

<style lang="scss" scoped>
</style>