<template>
   <ConfirmDialog position="top" />

   <UApp :toaster="toaster">
      <header id="libra-header">
         <div class="impersonate" v-if="admin.isImpersonating">
            <span>
               You ({{admin.originalAdminID }}) are impersonating user: {{ user.displayName }} ({{ user.email }})
            </span>
            <Button icon="pi pi-sign-out" label="Back to Admin" @click="admin.endImpersonate()"/>
         </div>
         <div class="main-header">
            <UvaLibraryLogo class="w-55"/>
            <div class="column items-end gap-1">
               <router-link to="/">
                  <img src="@/assets/LibraETD.svg" alt="libra etd"/>
               </router-link>
               <div class="text-sm">Online Archive of University of Virginia Scholarship</div>
            </div>
         </div>
         <div class="user-header" v-if="user.isSignedIn">
            <MenuBar />
         </div>
      </header>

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
import { onBeforeMount, ref, watch } from 'vue'
import UvaLibraryLogo from "@/components/UvaLibraryLogo.vue"
import LibraryFooter from "@/components/LibraryFooter.vue"
import MenuBar from "@/components/MenuBar.vue"
import { RouterView } from 'vue-router'
import { useSystemStore } from "@/stores/system"
import { useUserStore } from "@/stores/user"
import { useAdminStore } from "@/stores/admin"
import { useToast } from "primevue/usetoast"

const toast = useToast()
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


onBeforeMount( async () => {
   await system.getConfig()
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
