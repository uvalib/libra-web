<template>
   <h1 class="text-center">Not Found</h1>
   <div class="text-center text-xl min-h-100 pt-5 column gap-5 items-center">
      <div>Sorry, the URL you requested could not be found!</div>
      <UButton label="Return to Home Page"  @click="homeClicked()" />
   </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
function homeClicked() {
   router.push("/")
}
</script>

<style scoped lang="scss">
</style>
