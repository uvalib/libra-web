<template>
   <h1 class="text-center">Signed Out</h1>
   <div class="text-xl min-h-100 pt-5 column gap-5 items-center">
      <p>You have successfuly signed out of LibraETD.</p>
      <UButton @click="signinClick" label="Sign in with NetBadge"/>
   </div>
</template>

<script setup>
function signinClick() {
   window.location.href = "/authenticate"
}
</script>

<style scoped lang="scss">
</style>
