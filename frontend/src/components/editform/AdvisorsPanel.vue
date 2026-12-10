<template>
   <UCard variant="subtle">
      <template #title>
         <span>Advisors</span>
         <span v-if="user.isAdmin == false">*<span class="ml-1.5 font-normal text-brand-grey-A">(required)</span></span>
      </template>
      <div class="column gap-4">
         <div class="text-brand-red-A" v-if="etdRepo.work.advisors.length == 0 && user.isAdmin==false">
            At least one advisor is required
         </div>
         <div v-for="(item, index) in etdRepo.work.advisors" class="column gap-4">
            <div v-if="index==0" class="italic">Lookup a UVA Computing ID to automatically fill the remaining fields for an advisor.</div>
            <div class="row-between gap-4 w-full items-end">
               <div class="column gap-2">
                  <label class="font-bold" :for="`work.advisors[${index}].computeID`">Computing ID</label>
                  <UFieldGroup class="items-center w-fit">
                     <UInput v-model="advisorLookup[index]" :name="`work.advisors[${index}].computeID`" :id="`work.advisors[${index}].computeID`"/>
                     <UButton label="Lookup Advisor"  color="secondary" @click="checkAdvisorID(index)"/>
                  </UFieldGroup>
               </div>
               <UButton v-if="etdRepo.work.advisors.length > 1 || user.isAdmin" color="error" :label="removeAdvisorLabel(index)" @click="removeAdvisor(index)"/>
            </div>
            <Message v-if="etdRepo.work.advisors[index].msg" severity="error" size="small" variant="simple">{{ etdRepo.work.advisors[index].msg }}</Message>
            <div class="row-between gap-4">
               <LabeledInput label="First Name" :name="`work.advisors[${index}].firstName`" :required="true" v-model="item.firstName"
                  @change="emit('change')" :error="firstNameError(index)" class="flex-1"/> 
               <LabeledInput label="Last Name" :name="`work.advisors[${index}].lastName`" :required="true" v-model="item.lastName" 
                  @change="emit('change')" :error="lastNameError(index)" class="flex-1"/>   
            </div>
            <div class="row-between gap-4">
               <LabeledInput label="Department" :name="`work.advisors[${index}].department`" v-model="item.department" class="flex-1"/>   
               <LabeledInput label="Institution" :name="`work.advisors[${index}].institution`" v-model="item.institution" class="flex-1"/>   
            </div>
         </div>
         <div class="row-right">
            <UButton label="Add Advisor" @click="addAdvisor" :disabled="addAdvisorDisabled"/>
         </div>
      </div>
   </UCard>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import LabeledInput from '@/components/editform/LabeledInput.vue'
import Message from 'primevue/message'
import { useETDStore } from "@/stores/etd"
import { useUserStore } from "@/stores/user"
import axios from 'axios'

const etdRepo = useETDStore()
const user = useUserStore()

const advisorLookup = ref([])

const emit = defineEmits( ['change'])

const props = defineProps({
   errors: {
      type: Array,
      required: true 
   }
})

const firstNameError = ( (idx) => {
   if (props.errors[idx]) {
      return props.errors[idx].firstName
   }
   return null
})
const lastNameError = ( (idx) => {
   if (props.errors[idx]) {
      return props.errors[idx].lastName
   }
   return null
})

onMounted( async () => {
   etdRepo.work.advisors.forEach( a => {
      advisorLookup.value.push( a.computeID )
   })
})

const  addAdvisor = (() => {
   etdRepo.work.advisors.push({computeID: "", firstName: "", lastName: "", department: "", institution: ""})
   emit('change')
})

const  removeAdvisor = ((index) => {
   etdRepo.work.advisors.splice(index,1)
   emit('change')
})

const addAdvisorDisabled = computed(() => {
   if ( etdRepo.work.advisors.length == 0) return false
   let lastIdx = etdRepo.work.advisors.length -1
   return etdRepo.work.advisors[lastIdx].lastName == ""
})

const removeAdvisorLabel = ( (index) => {
   if ( etdRepo.work.advisors[index].computeID != "" ) {
      return `Remove ${etdRepo.work.advisors[index].computeID}`
   }
   return "Remove Advisor"
})

const checkAdvisorID = ((idx) => {
   etdRepo.work.advisors[idx].msg = ""
   let cID = advisorLookup.value[idx]
   axios.get(`/api/users/lookup/${cID}`).then(r => {
      if ( etdRepo.work.author.computeID == r.data.cid) {
         etdRepo.work.advisors[idx].msg = cID +" is the author and cannot be an advisor"
         return
      }

      let existing = etdRepo.work.advisors.find( a => a.computeID == r.data.cid)
      if (existing) {
         etdRepo.work.advisors[idx].msg = cID+" is already an advisor"
         return
      }

      let department = ""
      if ( r.data.department && r.data.department.length > 0 ) {
         department = r.data.department[0]
      }
      let adv = {computeID: r.data.cid, firstName: r.data.first_name, lastName: r.data.last_name, department: department, institution: "University of Virginia"}
      etdRepo.work.advisors.splice(idx, 1, adv)
      // THis is no longer necessary
      // // set firs/last name in the form state data so validation works
      // etdForm.value.setFieldValue(`work.advisors[${idx}].firstName`, adv.firstName)
      // etdForm.value.setFieldValue(`work.advisors[${idx}].lastName`, adv.lastName)
      
      emit("change")
     
   }).catch( () => {
      etdRepo.work.advisors[idx].msg = cID+" is not a valid computing ID"
   })
})
</script>

<style lang="scss" scoped>
</style>