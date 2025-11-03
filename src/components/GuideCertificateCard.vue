<template>
   <v-card class="certificate-card  pa-5 rounded-xl text-text_color" variant="flat" color="tertiary" @click="onCertificateClick(certificate.id)">
       <div style="display: grid; grid-template-columns: 35% auto; height: 90px;">
           <v-img cover :src="`data:image/png;base64,${certificate.issuerLogo}`"  style="width: 5rem;" />
           <p style="font-weight: 600; line-height: 1.4; margin-left: 0.3rem; width: 10rem;">{{certificate.issuer}}</p>
       </div>

       <div style="display: grid; grid-template-columns: auto 10%; margin-top: 8px;">
           <div>
               <p style="font-weight: 600;"> {{ certificate.qualification }} </p>
               <p style="font-weight: 400; font-size: small; color: #282828;"> {{ certificate.issued }} </p>
           </div>
           <div style="margin-top: 10px;">
               <v-img :src="arrowImage"  />
           </div>
       </div>
   </v-card>


</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { Certificate } from '@/types/Certificate'
import arrowPic from '@/assets/arrow-right-bottom.svg'

export default defineComponent({
    name: 'GuideCertificateCard',
    props: {
        certificate: {
            type: Object as () => Certificate,
            required: true,
        },
    },
    emits: ['show-carousel'],
    data() {
        return {
          arrowImage: arrowPic,
          isExpanded: false
        }
      },
    methods: {
        onCertificateClick(id: number) {
          this.$emit('show-carousel', id)
        }
      }
})
</script>


<style scoped lang="scss">
@use '@/styles/settings';

$gap: 1rem;

.certificate-card {
  align-items: center;
  padding: 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: box-shadow 0.3s;
  justify-self: center;
  margin-bottom: 2rem;
  gap: 2rem;
}

</style>
