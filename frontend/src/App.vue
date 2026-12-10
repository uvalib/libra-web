<template>
   <UApp :toaster="toaster">
      <UHeader mode="slideover" title="UVA Library" to="https://library.virginia.edu">
          <template #top v-if="admin.isImpersonating">
            <div class="row-between w-full bg-brand-blue-alt-300 p-2 items-center">
               <span>
                  You ({{admin.originalAdminID }}) are impersonating user: {{ user.displayName }} ({{ user.email }})
               </span>
               <UButton icon="i-lucide-log-out" label="Back to Admin" @click="admin.endImpersonate()"/>
            </div>
          </template>
         
         <template #title>
            <UvaLibraryLogo class="w-55"/>
         </template>

          <!-- this is the main menu. shows up in the center of the header if size allows -->
         <UNavigationMenu v-if="user.isSignedIn" highlight content-orientation="vertical" :items="libraMenu" />

         <!-- hamburger menu slideover contents -->
         <template #content="{ close }">
            <div class="flex items-center justify-between bg-brand-blue text-white p-2 pl-3">
               <span>Menu</span>
               <UButton icon="i-lucide-x" variant="ghost" aria-label="Close menu" @click="close"
                  class="text-white hover:bg-brand-blue-alt hover:text-white focus-visible:outline-2 focus-visible:outline-white"
               />
            </div>
            <div class="p-2 overflow-y-auto">
               <UNavigationMenu v-if="user.isSignedIn" highlight orientation="vertical" content-orientation="vertical"  :items="libraMenu" />
            </div>
         </template>
         
         <template #right>
            <div class="column items-end gap-1">
               <router-link to="/">
                  <img src="@/assets/LibraETD.svg" alt="libra etd"/>
               </router-link>
               <div class="text-xs text-right text-white">Online Archive of University of Virginia Scholarship</div>
            </div>   
         </template>
      </UHeader>

      <UMain class="w-[95%] lg:w-[90%] mx-auto ">
         <RouterView  v-if="configuring == false"/>
         <WaitSpinner v-else :overlay="false" class="mt-20" message="Authenticating..."/>
         <span id="new-window" tabindex="-1" class="screen-reader-text">opens in a new window</span>
      </UMain>

      <LibraryFooter class="hidden lg:block"/>
   </UApp>

   <UModal v-model:open="system.showError" :modal="true" :dismissible="false" title="System Error" @leave="errorClosed">
      <template #body>
         <div style="text-align: left" v-html="system.error"></div>
      </template>
   </UModal>

</template>

<script setup>
import { onBeforeMount, ref, watch, computed } from 'vue'
import UvaLibraryLogo from "@/components/UvaLibraryLogo.vue"
import LibraryFooter from "@/components/LibraryFooter.vue"
import { RouterView, useRouter } from 'vue-router'
import { useSystemStore } from "@/stores/system"
import { useUserStore } from "@/stores/user"
import { useAdminStore } from "@/stores/admin"
import WaitSpinner from './components/WaitSpinner.vue'

const toast = useToast()
const router = useRouter()
const toaster = { duration: 5000, position: "top-center" }

const system = useSystemStore()
const user = useUserStore()
const admin = useAdminStore()
const configuring = ref(true)

watch(() => system.toast.show, (newShow) => {
   if ( newShow == true) {
      let color = "primary"
      if ( system.toast.error) {
        color = "error"
      }
      toast.add({
         title: system.toast.summary,
         description: system.toast.message,
         color: color
      })
      system.clearToastMessage()
   }
})

const libraMenu = computed( () => {
   let menu = []
   if ( user.isAdmin  || user.isRegistrar ) {
      let statusMenu = { 
         label: "Deposit Status", icon: "i-lucide-calendar-clock", 
         children: [
            {label: "SIS Deposits", icon: "i-lucide-graduation-cap", to: "/status/sis"},
            {label: "Optional Deposits", icon: "i-lucide-book", to: "/status/optional"},
         ]
      }
      if ( user.isAdmin ) {
         menu.push({label: "Dashboard", icon: "i-lucide-home",to: "/admin"})
         menu.push({label: "Deposit Registration", icon: "i-lucide-user-plus", to: "/register"})
         menu.push( statusMenu )
      } else if ( user.isRegistrar ) {
         menu.push({label: "Deposit Registration", icon: "i-lucide-user-plus", to: "/register"})
         menu.push( statusMenu )
      }
   } else {
      menu.push({label: "Dashboard", icon: "i-lucide-home", to: "/"})
   }

   if ( user.isAdmin || user.isRegistrar) {
      var userIcon = "i-lucide-user" 
      if ( user.isAdmin )  userIcon = "i-lucide-shield-user" 
      let userMenu =
      {
         label: `${user.firstName} ${user.lastName}`, icon: userIcon, children: [
            {label: "Sign out", icon: "i-lucide-log-out",  onSelect: ()=>signOut()}
         ]
      }
      menu.push(userMenu)
   } else {
      let userMenu = { label: `${user.firstName} ${user.lastName}`, icon: "i-lucide-user", children: [] }
      if ( user.orcid.id == "") {
         if ( !admin.isImpersonating ) {
            userMenu.children.push( {label: "Register or connect ORCID ID", to: system.orcidURL, target: "_blank"} )
         }
      } else {
         if ( !admin.isImpersonating ) {
            userMenu.children.push( {label: "Manage ORCID ID", to: system.orcidURL, target: "_blank", icon: "i-lucide-external-link"} )
         }
         userMenu.children.push( {label: user.orcid.id, to:  user.orcid.uri, target: "_blank"} )
      }

      userMenu.children.push( { label: "Sign out", icon: "i-lucide-log-out", onSelect: ()=>signOut()} )

      menu.push(userMenu)
   }
   return menu
})

const signOut = (() => {
   user.signOut()
   router.push("/signedout")
})


onBeforeMount( async () => {
   await system.getConfig()
   user.getORCID()
   configuring.value = false
})

const errorClosed = (() => {
   system.setError("")
   system.showError = false
})

</script>

<style lang="scss">
</style>
