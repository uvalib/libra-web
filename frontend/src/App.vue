<template>
   <ConfirmDialog position="top" />

   <UApp :toaster="toaster">
      <UHeader mode="slideover" id="uva-header" title="UVA Library" to="https://library.virginia.edu">
         <div class="impersonate" v-if="admin.isImpersonating">
            <span>
               You ({{admin.originalAdminID }}) are impersonating user: {{ user.displayName }} ({{ user.email }})
            </span>
            <Button icon="pi pi-sign-out" label="Back to Admin" @click="admin.endImpersonate()"/>
         </div>
         <template #title>
            <UvaLibraryLogo class="w-55"/>
         </template>

          <!-- this is the main menu. shows up in the center of the header if size allows -->
         <UNavigationMenu v-if="user.isSignedIn" highlight content-orientation="vertical" :items="libraMenu" 
            
         />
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
               <div class="text-xs text-right">Online Archive of University of Virginia Scholarship</div>
            </div>   
         </template>
      </UHeader>

      <UMain>
         <RouterView  v-if="configuring == false"/>
         <div v-else class="authenticating">Authenticating...</div>
         <span id="new-window" tabindex="-1" class="screen-reader-text">opens in a new window</span>
      </UMain>

      <LibraryFooter />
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
import { useToast } from "primevue/usetoast"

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
      let userMenu =
      {
         label: `${user.firstName} ${user.lastName}`, icon: "i-lucide-user", children: [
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
//  h1 {
//    padding: 1.75rem 0;
//    position: relative;
//    font-weight: 700;
//    color: $uva-brand-blue;
//    margin: 0 ;
//    font-size: 1.5em;
// }
// h2 {
//    color: $uva-brand-blue;
//    text-align: left;
//    font-size: 1.3em;
//    margin: 50px 0 17px 0;
// }
// select {
//    padding: 0.5em;
//    border-radius: 0.3rem;
//    border-color: #cbd5e1;
//    font-size: 1rem;
//    color: #334155;
// }

// a {
//    color: $uva-brand-blue-100;
//    font-weight: 500;
//    text-decoration: none;
//    &:hover {
//       text-decoration: underline;
//       color: $uva-brand-blue-200;
//    }
// }

// a:focus, input:focus, select:focus, textarea:focus, button.pool:focus, .pre-footer a:focus  {
//    outline: 2px dotted $uva-brand-blue-100;
//    outline-offset: 3px;
// }
// a:focus {
//    border-radius: 0.3rem;
// }
// footer, div.main-header {
//    a:focus {
//       outline: 2px dotted $uva-grey-200;
//       outline-offset: 3px;
//    }
// }

header {
   background-color: $uva-brand-blue;
   color: white;
   text-align: left;
   position: relative;
   box-sizing: border-box;
   .impersonate {
      background: $uva-blue-alt-300;
      padding: 10px;
      color: $uva-text-color-dark;
      display: flex;
      flex-flow: row wrap;
      justify-content: space-between;
      align-items: center;

   }
   .main-header {
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      justify-content: space-between;
      align-content: stretch;
      align-items: center;
      gap: 10px;
   }
   p.version {
      margin: 5px 0 0 0;
      font-size: 0.5em;
      text-align: right;
   }
}
// .authenticating {
//    min-height:600px;
//    margin-top:5%;
//    font-size: 1.5rem;
//    font-weight: bold;
// }
@media only screen and (min-width: 768px) {
   .main-header {
      padding: 1vw 20px 5px 10px;
      div.library-link {
         width: 250px;
         order: 0;
         flex: 0 1 auto;
         align-self: flex-start;
      }
      div.site-link {
         order: 0;
         text-align: right;
         .sub {
            display: block;
            font-size: 0.9em;
         }
      }
   }
}
@media only screen and (max-width: 768px) {
   .main-header {
      padding: 1vw 2vw;
      div.library-link {
         width: 250px;
         flex: 0 1 auto;
         align-self: flex-start;
      }
      div.site-link {
         text-align: right;
         img {
            width: 60%;
         }
         .sub {
            display: block;
            font-size: 0.85em;
         }
      }
   }
}
</style>
