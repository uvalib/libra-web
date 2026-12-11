<template>
   <div class="files">
      <h2 class="title">Files</h2>
      <span  v-if="etdRepo.visibility == 'embargo'" class="file-embargo">
         This item is restricted to abstract view only until {{ $formatDate(etdRepo.embargoReleaseDate) }}.
      </span>
      <span  v-else-if="etdRepo.visibility == 'uva'" class="file-embargo">
         This item is restricted to UVA until {{ $formatDate(etdRepo.embargoReleaseDate) }}.
      </span>
      <div class="file" v-for="file in etdRepo.work.files">
         <div class="name">{{ file.name }}</div>
         <div class="file-stat">Downloads: {{ file.downloads }}</div>
         <UButton label="Download" icon="i-lucide-cloud-download" color="secondary"
            :ariaLabel="`download file ${file.name}`" target="_blank"
            :to="`/public_view/${etdRepo.work.id}/download?file=${file.name}`"
         />
      </div>
   </div>
</template>

<script setup>
import { useETDStore } from "@/stores/etd"

const etdRepo = useETDStore()
</script>

<style lang="scss" scoped>
@media only screen and (min-width: 768px) {
   .files {
      margin-top: 280px;
      flex-basis: 30%;
   }
}

@media only screen and (max-width: 768px) {
}
div.files {
   font-family: 'Open Sans', sans-serif;
   background: white;
   text-align: left;
   display: flex;
   flex-direction: column;
   gap: 10px;
   padding: 20px;
   border: 1px solid $uva-grey-100;
   .title {
      font-weight: bold;
   }

   .file-stat {
      font-size: 0.9em;
   }

   .file-embargo {
      padding: 10px;
      font-style: normal;
      background: $uva-yellow-100;
      border: 1px solid $uva-yellow-A;
      border-radius: 4px;
   }

   .file {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-top: 15px;
      border-top: 1px solid $uva-grey-100;
   }
}

</style>
