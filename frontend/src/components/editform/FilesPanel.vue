<template>
   <WaitSpinner v-if="etdRepo.fileChange" :overlay="true" message="<div>Please wait...</div><p>File operation is in progress</p>" />
   <UAccordion :items="[{label: 'Files', value: 'files'}]" defaultValue="files">
      <template #trailing="{ open }">
         <div class="row-right gap-4">
            <CompleteIndicator :complete="etdRepo.hasFiles" />
            <UIcon name="i-lucide-chevron-down" class="size-5 transition-transform duration-200" :class="{ 'rotate-180': open }" />
         </div>
      </template>
      <template #body="{ }">
         <div class="column gap-4">
            <div class="column gap-4" v-if="etdRepo.work.files.length > 0">
               <div v-for="(file) in etdRepo.work.files" class="p-4 column gap-4 border border-brand-grey-100 rounded-md">
                  <div class="column gap-1">
                     <div>{{ file.name }}</div>
                     <div>Uploaded on {{ $formatDateTime(file.createdAt) }}</div>
                  </div>

                  <div class="row-wrap gap-2" v-if="rename != file.name">
                     <UButton icon="i-lucide-circle-x" label="Delete" color="error" @click="deleteFileClicked(file.name)"/>
                     <UButton icon="i-lucide-cloud-download" label="Download" color="secondary"
                        @click="etdRepo.downloadFile(file.name)" :loading="etdRepo.downloading == file.name"
                     />
                     <UButton icon="i-lucide-file-edit" label="Rename" color="secondary" @click="renameClicked(file.name)"/>
                     <!-- <FileUpload  v-if="user.isAdmin"  ref="replace" name="replacment" chooseLabel="Replace" chooseIcon="pi pi-refresh"
                        :chooseButtonProps="{
                           severity: 'secondary',
                           size: 'small'
                        }"
                        :customUpload="true" mode="basic"
                        @select="replaceClicked(file.name)"
                        @uploader="startReplacementUpload($event)"
                        :withCredentials="true" :auto="true"
                        :showUploadButton="false" :showCancelButton="false"
                        :accept="fileTypesAccepted"
                     /> -->
                     <UFileUpload v-model="uploadFile" color="secondary" variant="button" @update:modelValue="startReplacementUpload" :accept="fileTypesAccepted">
                        <!-- <template #actions="{ open }">
                           <UButton
                           label="Select images"
                           icon="i-lucide-upload"
                           color="neutral"
                           variant="outline"
                           @click="open()"
                           />
                        </template> -->
                     </UFileUpload>
                  </div>
                  <div class="row-wrap gap-2 items-center" v-else>
                     <UInput v-model="newName" placeholder="New Name" class="flex-1" autofocus @keyup.enter="doRename()" @beforeinput="filterNameChars"/>
                     <span v-if="newNameExt">.{{ newNameExt }}</span>
                     <UButton icon="i-lucide-trash" class="rounded-full" color="secondary" aria-label="cancel" @click="rename=false"/>
                     <UButton icon="i-lucide-check" class="rounded-full" color="secondary" aria-label="rename" @click="doRename()" :disabled="newName.length < 3"/>
                  </div>  
               </div>
            </div>

            <UFileUpload v-model="uploadFile" label="Drop your file here" @update:modelValue="startUpload"
               layout="list" :fileImage="false" position="inside" :accept="fileTypesAccepted"
            />
         </div>
      </template>
   </UAccordion>
</template>

<script setup>
import FileUpload from 'primevue/fileupload'
import { useETDStore } from "@/stores/etd"
import { useUserStore } from "@/stores/user"
import { useSystemStore } from "@/stores/system"
import { computed, ref } from 'vue'
import axios from 'axios'
import WaitSpinner from '@/components/WaitSpinner.vue'
import { useConfirm } from "@/composables/useConfirm"

const etdRepo = useETDStore()
const user = useUserStore()
const system = useSystemStore()
const rename = ref("")
const newName = ref("")
const newNameExt = ref("")
const replaceFile = ref("") // FIXME
const uploadFile = ref()

const filterNameChars = (e) => {
   if (e.data && !/^[A-Za-z0-9_-]+$/.test(e.data)) {
      e.preventDefault()
   }
}

const fileTypesAccepted = computed( () => {
   if (!user.isAdmin) {
      return system.mimeTypes.join(",")
   }
   return null
})

const replaceClicked = (( origFileName ) => {
   // called with the replace button is clicked. Track the name of the file
   // associated with the replace button as that name  will be used to override
   // the name of the uploaded replacement file
   replaceFile.value = origFileName
})

const startReplacementUpload = ( async ( event ) => {  
   const file = event.files[0]

   // if extensions are different confirm the replacement
   if ( replaceFile.value.toLowerCase().split(".").pop() != file.name.toLowerCase().split(".").pop() ) {
      const msg = `Replacement file '${file.name}' has a different extension than the orignal file '${replaceFile.value}'. Are you sure?`
      const resp = await useConfirm("Confirm Replacement", msg, "Replace")
      if (resp) {
         await etdRepo.replaceFile(replaceFile.value, file)
         replaceFile.value = ""
      } 
   } else {
      // same extension; just replace
      await etdRepo.replaceFile(replaceFile.value, file)
      replaceFile.value = ""
   }
})

const startUpload = ( () => {
   if ( uploadFile.value.name.indexOf(".") == -1) {
      system.toastError("Filename Error", "An extension is required for any files you upload")
      return
   }

   const file = uploadFile.value
   uploadFile.value = null
   etdRepo.fileChange = true
   let formData = new FormData()

   // find the highest index prefix on all files. Make the new filename prefix be 1 greater than this numbner
   let fileIdx = 0
   let fileNames = etdRepo.work.files.map( f => f.name )
   fileNames.forEach( fn => {
       let bits = fn.split("_")
       if (bits.length > 0) {
         let id =  parseInt(bits[0],10)
         if (id > fileIdx) {
            fileIdx = id
         }
      }
   })
   fileIdx++

   const today = new Date()
   const year = today.getFullYear()
   const degree = etdRepo.work.degree.split(" (")[0]
   const ext = file.name.split('.').pop()
   const newFileName = `${fileIdx}_${user.lastName}_${user.firstName}_${year}_${degree}.${ext}`
   formData.append('file', file, newFileName)
   axios.post(`/api/works/${etdRepo.work.id}/files`, formData, {
      headers: {
         'Content-Type': 'multipart/form-data',
      }
   }).then(( resp ) => {
      etdRepo.addFile( resp.data )
   }).catch((error) => {
      system.toastError("Upload failed", error)
   }).finally( () => {
      etdRepo.fileChange = false
   })
})

const renameClicked = ( (name) => {
   rename.value = name
   newName.value = ""
   newNameExt.value = ""
   if ( name.indexOf(".") > -1) {
      newNameExt.value = name.split(".").pop()
   }
})

const doRename = ( () => {
   let fulNewlName = newName.value
   if (newNameExt.value != "" ) {
      fulNewlName += "."+newNameExt.value
   }

   let exists = false
   etdRepo.work.files.some( f => {
      if (f.name.toLowerCase() == fulNewlName.toLowerCase() ) {
         exists = true
      }
      return exists 
   })
   if (exists) {
      system.setError(`A file with the name ${fulNewlName} already exists.` )
   } else {
      etdRepo.renameFile(rename.value, fulNewlName)
      newName.value = ""
      newNameExt.value = ""
      rename.value = ""
   }
})

const deleteFileClicked = ( async (name) => {
   const msg = `Delete file ${name}?`
   const resp = await useConfirm("Confirm Delete", msg, "Delete")
   if (resp) {
       etdRepo.removeFile(name)
   } 
})
</script>

<style lang="scss" scoped>
ul.pending {
   list-style: none;
   margin: 0 0 15px 0;
   padding: 0 0 0 5px;
   li {
      display: flex;
      flex-flow: row nowrap;
      gap: 10px;
      justify-content: flex-start;
      align-items: center;
      margin: 10px 0;
   }
   .pending-file {
      .filename {
         margin-right: 10px;
      }
   }
}

.p-fileupload {
   margin-top: 5px;
}
.section {
   display: flex;
   flex-direction: column;
   gap: 10px;
}
.files {
   display: flex;
   flex-direction: column;
   gap: 15px;
   .uploaded {
      display: flex;
      flex-direction: column;
      gap: 10px;
   }
   .acts {
      display: flex;
      flex-flow: row wrap;
      gap: 10px;
      align-items: self-end;
   }
   .rename {
      display: flex;
      flex-flow: row wrap;
      gap: 10px;
      .rename-entry {
         flex-grow: 1;
         display: flex;
         flex-flow: row nowrap;
         align-items: center;
         input {
            margin-right: 5px;
            flex-grow: 1;
         }
      }
   }
}
</style>