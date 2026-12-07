<template>
   <div class="w-[95%] lg:w-[75%] mx-auto">
      <h1>Deposit Registration</h1>
      <div class="p-10 bg-white border border-brand-grey-100 rounded-md column gap-6">
         <div class="row-left gap-2 items-center">
            <label id="program-sel" class="font-bold w-22 text-right">Program:</label>
            <USelect v-model="program" class="grow" :items="system.optPrograms" ariaLabelledby="program-sel" placeholder="Select a program" />
         </div>
         <div class="row-left gap-2 items-center">
            <label id="degree-sel" class="font-bold w-22 text-right">Degree:</label>
            <USelect v-model="degree" class="grow" :items="system.optDegrees" ariaLabelledby="degree-sel" placeholder="Select a degree" />
         </div>
         <UCard title="Registrants">
            <div class="column gap-2">
               <div class="note" id="add-help">
                  Add one or more computing IDs to register. IDs can be separated by spaces, commas or newlines. Click 'Validate'
                  to validate the IDs and add them to the registration list.
               </div>
               <UTextarea v-model="computeID" id="user-input" rows="3" @update:modelValue="idChanged" class="w-full" placeholder="Computing IDs"
                  aria-label="Computing IDs" aria-describedby="add-help"
               />
               <UButton label="Validate" class="w-fit ml-auto" color="secondary" @click="lookup" :loading="working" />
      
               <div class="text-brand-red-B italic w-full border border-brand-red p-2 bg-brand-red-100 rounded-sm" v-for="err in userErrors">{{ err }}</div>
               <div class="row-wrap gap-4">
                  <div v-for="u in users" class="bg-brand-grey-300 row-left items-center gap-2 border border-brand-grey-100 rounded-full pl-2 pr-1 py-1">
                     <div class="text-sm" @click="removeUser(u.computeID)">{{ u.computeID }} - {{ u.lastName }}, {{ u.firstName }}</div>
                     <UButton icon="i-lucide-x" color="error" class="rounded-full" size="sm" :aria-label="`remove ${u.computeID}`" @click="removeUser(u.computeID)"/>
                  </div>
               </div>
            </div>
         </UCard>
         <div class="row-between">
            <b v-if="users.length == 1">There is {{ users.length }} pending registration</b>
            <b v-else>There are {{ users.length }} pending registrations</b>
            <UButton label="Create Registrations" @click="submitRegistrations" :disabled="submitDisabled"/>
         </div>
      </div>
   </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useSystemStore } from "@/stores/system"
import { useRegistrarStore } from "@/stores/registrar"
import axios from 'axios'

const system = useSystemStore()
const registrar = useRegistrarStore()

const program = ref("")
const degree = ref("")
const computeID = ref("")
const userErrors = ref([])
const users = ref([])
const working = ref(false)

onBeforeRouteLeave(() => {
   if (users.value.length > 0) {
      const exit = window.confirm('You have pending registrations that will be lost if you leave. Are you sure?')
      if (!exit) return false
   }
})

const submitDisabled = computed( () => {
   return program.value == "" || degree.value == "" || users.value.length == 0
})

const idChanged = (() => {
   userErrors.value=[]
})

const removeUser = ( (cID) => {
   console.log( "remove "+cID)
   const idx = users.value.findIndex( u => u.computeID == cID)
   if (idx > -1 ) {
      users.value.splice(idx,1)
   }
})

const lookup = ( () => {
   let normalized = computeID.value.replace(/\n|\s+/g, ',').trim()
   normalized = normalized.replace(/,+/g, ',')
   let request = [ normalized ]
   if ( normalized.includes(",")) {
      request = normalized.split(",")
   }

   if (normalized.length==0) {
      userErrors.value = ["Please enter one or more computing IDs"]
      return
   }

   working.value = true
   userErrors.value = []
   request.forEach( computeID => {
      if (computeID.length == 0) return
      axios.get(`/api/users/lookup/${computeID}`).then(r => {
         const idx = users.value.findIndex( u => u.computeID.toLowerCase() == r.data.cid.toLowerCase())
         if ( idx == -1) {
            let user = {
               computeID: r.data.cid.toLowerCase(), firstName: r.data.first_name, lastName:
               r.data.last_name, email: r.data.email }
            users.value.push( user )
         } else {
            userErrors.value.push(`${computeID} already added`)
         }
      }).catch( () => {
         userErrors.value.push(`${computeID} is not a valid compute ID`)
      })
   })
   computeID.value = ""
   working.value = false
})

const submitRegistrations = ( async ( ) => {
   await registrar.addRegistrations(program.value, degree.value, users.value)
   if (system.error == "") {
      system.toastMessage("Registration success", "All specified users have been registered.")
      program.value = ""
      degree.value = ""
      computeID.value = ""
      userErrors.value = []
      users.value = []
   }
})
</script>

<style lang="scss" scoped>
</style>