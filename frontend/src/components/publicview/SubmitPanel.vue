<template>
   <div class="bg-brand-yellow-100 border-2 border-brand-yellow-A p-4 column gap-4" v-if="etdRepo.isDraft">
      <div class="text-center font-bold text-lg">Submission Proof</div>
      <div>
         Before proceeding, we encourage you to review the information in this page.
         If you experience problems with your submission, please <a href="mailto:libra@virginia.edu">contact</a> us.
      </div>
      <UCheckbox v-model="agree" class="ml-6">
         <template #label>
            I have read and agree to the
            <a href="https://www.library.virginia.edu/libra/etds/etd-license" target="_blank" aria-describedby="new-window">Libra Deposit License</a>,
            including discussing my deposit access options with my faculty advisor.
         </template>
      </UCheckbox>
      <div class="row-left gap-4 mt-2 items-center">
         <RouterLink :to="user.homePage">Dashboard</RouterLink>
         <RouterLink :to="editThesisLink()">Edit thesis</RouterLink>
         <UButton label="Submit Thesis" size="sm" class="ml-auto" @click="submitThesis" :disabled="!agree"/>
      </div>
   </div>
   <div class="bg-brand-yellow-100 border-2 border-brand-yellow-A p-6 text-center" v-if="justPublished">
      Thank you for submitting your thesis. Be sure to take note of and use
      the Persistent Link when you refer to this work.
   </div>
</template>

<script setup>
import { ref } from 'vue'
import { useETDStore } from "@/stores/etd"
import { useUserStore } from "@/stores/user"
import { useConfirm } from "primevue/useconfirm"
import { useRoute } from 'vue-router'

const etdRepo = useETDStore()
const user = useUserStore()
const confirm = useConfirm()
const route = useRoute()

const justPublished = ref(false)
const agree = ref(false)

const editThesisLink = (() => {
   if (user.isAdmin) {
      return `/admin/etd/${route.params.id}`
   }
   return `/etd/${route.params.id}`
})

const submitThesis = ( () => {
   confirm.require({
      message: `This is your final step and you cannot change the document afterwards. Are you sure?`,
      header: 'Confirm Submission',
      icon: 'pi pi-question-circle',
      rejectClass: 'p-button-secondary',
      accept: async () => {
         await etdRepo.publish()
         if (system.error == "") {
            justPublished.value = true
         }
      },
   })
})
</script>

<style lang="scss" scoped>
</style>