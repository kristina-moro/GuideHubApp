<template>
  <v-container class="main-form d-flex center fill-width" style="place-content: center;" fluid>
    <v-card hover class="search-form elevation-4">
      <v-form class="d-flex  center text-text_color" ref="form" @submit.prevent="onSearch" v-model="valid">
        <div class="search-form-markup">

          <v-text-field hover class="search-input" v-model="region" label="Where" variant="plain" required
            persistent-placeholder placeholder="Where are you going?" @keydown.tab.capture="openDatePickerMenu"
            tabindex="0" />
          
          <v-menu v-model="departureMenu" :close-on-content-click="false">
            <template #activator="{ props }">
              <v-row v-bind:="props" style="align-self: center;">
                <v-col>
                  <v-text-field persistent-placeholder v-model="formattedDepartureDate" label="Start date" readonly
                    variant="plain" placeholder="Choose date" @keydown.tab.prevent="focusTrekkersInput" tabindex="0"
                    required />

                </v-col>
                <v-col>
                  <v-text-field persistent-placeholder v-model="formattedReturnDate" label="Finish date" variant="plain"
                    tabindex="0" readonly placeholder="Choose date" required />
                </v-col>
              </v-row>
            </template>
            <v-card>
              <v-date-picker label="select" style="width: 100%;" v-model="dates" :min="nowDate" multiple="range" range
                tabindex="0" show-adjacent-months />

              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="text" @click="focusTrekkersInput">
                  Save
                </v-btn>
              </v-card-actions>

            </v-card>
          </v-menu>

          <v-text-field @focus="departureMenu = false" persistent-placeholder class="search-input" v-model="trekkers"
            ref="trekkersInput" label="Trekkers" variant="plain" type="number" min="1" required placeholder="Trekkers"
            style="padding-right: 1rem;" />

          <v-btn class="search-input-button" icon circle color="primary" @click="onSearch" type="submit">
            <v-icon>$magnify</v-icon>
          </v-btn>

        </div>

        <div class="search-form-touch-screen-markup">

          <v-dialog v-model="dialog" transition="dialog-bottom-transition" fullscreen>
            <template v-slot:activator="{ props: activatorProps }">
              <v-card link hover class="search-form-touch-screen-minicard" v-bind="activatorProps">
                <span v-if="!region && !trekkers && !formattedDepartureDate && !formattedReturnDate"
                  style="place-self: center;">
                  <v-icon>$magnify</v-icon>
                  Where do you want to go?
                </span>

                <div v-else style="display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto;">

                  <v-icon  style="align-self: center;  margin-left: 0.25rem; ">$magnify</v-icon>

                  <div style="display: grid; grid-template-columns: auto; grid-template-rows: 1fr 1fr;padding-left: 0.25rem; padding-bottom: 0.25rem;  ">

                    <v-label class="cursor-pointer" style="font-size: 12px;">{{ (region ?? 'Anywhere') + ((trekkers &&
                      ', ' + trekkers + ' ' + getTrekkersPlur()) ?? '') }}</v-label>
                    <span>{{ formattedDepartureDate && formattedReturnDate ? formattedDepartureDate + " • " +
                      formattedReturnDate : 'Anytime' }}</span>

                  </div>
                </div>

              </v-card>
            </template>

            <v-card>

              <div class="search-form-touch-dialog">

                <v-text-field hover v-model="region" label="Trek region" variant="plain" persistent-placeholder
                  placeholder="Where are you going?" />

                <v-divider></v-divider>

                <v-label style="font-size: 12px; margin-top: 1rem; ">Select dates</v-label>


                <v-date-picker style="margin-top: -1rem; margin-bottom: 1rem;" no-title
                  class="search-form-touch-data-picker" label="select" width="auto" height="auto" v-model="dates"
                  :min="nowDate" multiple="range" range show-adjacent-months>

                  <template v-slot:header></template>
                  <template v-slot:title></template>

                </v-date-picker>

                <v-divider></v-divider>

                <v-number-input control-variant="split" variant="plain" label="Trekkers" style="padding-top: 2rem;"
                  persistent-placeholder v-model="trekkers"></v-number-input>
              </div>

              <v-card-actions>
                <v-btn color="primary" @click="dialog = false">
                  SEARCH
                </v-btn>
              </v-card-actions>

            </v-card>
          </v-dialog>
        </div>

      </v-form>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, computed, useTemplateRef, VueElement } from 'vue'
import dayjs from 'dayjs'
import pluralize from 'pluralize'

export default defineComponent({
  name: 'SearchForm',
  props: {
    // Define your props here with types
    initialFrom: {
      type: String,
      required: false,
      default: '',
    },
    initialTo: {
      type: String,
      required: false,
      default: '',
    },
  },
  setup() {
    const form = ref<{ validate: () => boolean } | null>(null)
    const valid = ref<boolean>(false)
    const region = ref<string | null>(null)
    const trekkers = ref<number | null>(null)
    const departureDate = ref<string | null>(null)
    const returnDate = ref<string | null>(null)
    const departureMenu = ref<boolean>(false)
    const returnMenu = ref<boolean>(false)
    const dates = ref<string[]>([])
    const trekkersInput = useTemplateRef<VueElement>('trekkersInput')
    const dialog = ref<boolean>(false)


    function focusTrekkersInput() {
      departureMenu.value = false
      trekkersInput.value!.focus()
    }

    function openDatePickerMenu() {
      departureMenu.value = true
    }

    function preventInput(event: KeyboardEvent) {
      region.value = event.key + "  " + event.code
    }

    const formattedDepartureDate = computed<string>(() => {
      return dates.value.length > 1
        ? dayjs(dates.value[0]).format('DD MMMM YYYY')
        : '';
    });

    const formattedReturnDate = computed<string>(() => {
      return dates.value.length > 1
        ? dayjs(dates.value.slice(-1)[0]).format('DD MMMM YYYY')
        : '';
    });

    const onSearch = (): void => {
      if (form.value?.validate()) {
        const searchData = {
          region: region.value,
          trekkers: trekkers.value,
          departureDate: dates.value.length > 1
            ? dayjs(dates.value[0]).format('YYYY-MM-DD')
            : null,
          returnDate: dates.value.length > 1
            ? dayjs(dates.value.slice(-1)[0]).format('YYYY-MM-DD')
            : null,
        };

        console.log(searchData)

        // Add your search logic here, e.g., sending data to a server
      }
    };

    return {
      form,
      valid,
      region,
      trekkers,
      departureDate,
      returnDate,
      departureMenu,
      returnMenu,
      formattedDepartureDate,
      formattedReturnDate,
      onSearch,
      dates,
      nowDate: Date.now(),
      focusTrekkersInput,
      openDatePickerMenu,
      preventInput,
      dialog,
      notifications: false,
      sound: true,
      widgets: false,
      getTrekkersPlur: () => (pluralize as any).default('trekker', trekkers.value),
    };
  },

});
</script>

<style scoped lang="scss">
@use '@/styles/settings';

.parent-with-full-opacity>div {
  opacity: 1 !important;
}

.search-form-touch-dialog {
  display: grid;
  grid-template-columns: auto;

  padding: 2rem;
}

.search-form-touch-data-picker {
  width: 100%;
}

.search-form-touch-screen-minicard {
  display: grid;
  align-content: center;
  height: 4rem;
  padding-left: 0.5rem;
  padding-right: 1rem;
}

.search-form-markup {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr auto;
  width: 100%;
  padding-left: 2rem;
  padding-top: 0.5rem;
  padding-bottom: 0rem;
  padding-right: 0.5rem;
  height: 4rem;
}

.search-form-touch-screen-markup {
  display: none;
}

.search-input {
  align-self: center;
}

.search-input-button {
  display: block;
}

.search-form {
  // margin-top: -3.75rem;
  border-radius: 50px;
}

.search-hidden-button {
  display: none;
}

@include settings.mobile {
  

  .search-input-button {
    display: none;
  }

  .search-hidden-button {
    display: block;
    margin-top: 1rem;
  }

  .search-form {
    border-radius: 50px;
    width: 100%;
    max-width: 30rem;
  }

  .search-form-markup {
    display: none;
  }

  .search-form-touch-screen-markup {
    display: grid;
    width: 100%;
    grid-template-columns: auto;
  }
}
</style>