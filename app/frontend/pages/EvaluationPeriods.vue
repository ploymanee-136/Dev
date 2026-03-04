<template>
  <v-app>
    <v-main class="bg-grey-lighten-5">

      <!-- TOP BAR -->
      <v-app-bar flat color="white">
        <v-app-bar-title class="font-weight-bold">
          Evaluation Periods
        </v-app-bar-title>
      </v-app-bar>

      <!-- CONTENT -->
      <v-container fluid class="pa-4 content">

        <!-- HEADER -->
        <div class="mb-4">
          <div class="text-caption text-grey">Administration</div>
          <h2 class="text-h6 font-weight-bold mt-1">
            รอบการประเมินผล
          </h2>
        </div>

        <!-- CREATE BUTTON -->
        <v-btn
          block
          size="large"
          color="grey-darken-4"
          prepend-icon="mdi-plus"
          class="mb-5 rounded-xl font-weight-bold"
          @click="openDialog()"
        >
          สร้างรอบการประเมิน
        </v-btn>

        <!-- LIST -->
        <v-row dense>
          <v-col cols="12" v-for="item in periods" :key="item.id">
            <v-card rounded="xl" class="pa-4 mb-2">

              <div class="d-flex justify-space-between align-start">
                <div>
                  <div class="text-subtitle-2 font-weight-bold">
                    {{ item.name_th }}
                  </div>
                  <div class="text-caption text-grey">
                    รหัส: {{ item.code }} • ปี {{ item.buddhist_year }}
                  </div>
                </div>

                <v-chip
                  size="small"
                  label
                  class="font-weight-bold"
                  :color="item.is_active ? 'green-darken-2' : 'grey-lighten-2'"
                  :class="item.is_active ? 'text-white' : 'text-grey-darken-2'"
                >
                  {{ item.is_active ? 'ACTIVE' : 'INACTIVE' }}
                </v-chip>
              </div>

              <v-divider class="my-3" />

              <!-- DATE -->
              <div class="d-flex justify-space-between text-center">
                <div class="flex-1">
                  <div class="text-caption text-grey">เริ่ม</div>
                  <div class="text-body-2 font-weight-medium">
                    {{ formatDate(item.start_date) }}
                  </div>
                </div>

                <v-icon size="18" color="grey">mdi-arrow-right</v-icon>

                <div class="flex-1">
                  <div class="text-caption text-grey">สิ้นสุด</div>
                  <div class="text-body-2 font-weight-medium">
                    {{ formatDate(item.end_date) }}
                  </div>
                </div>
              </div>

              <v-divider class="my-3" />

              <!-- ACTIONS -->
              <div class="d-flex justify-space-between align-center">
                <div>
                  <v-btn
                    icon
                    size="small"
                    variant="text"
                    @click="openDialog(item)"
                  >
                    <v-icon>mdi-pencil</v-icon>
                  </v-btn>

                  <v-btn
                    icon
                    size="small"
                    variant="text"
                    color="red"
                    @click="deletePeriod(item.id)"
                  >
                    <v-icon>mdi-delete</v-icon>
                  </v-btn>
                </div>

                <v-switch
                  v-model="item.is_active"
                  inset
                  density="compact"
                  color="green-darken-2"
                  hide-details
                  @update:model-value="toggleStatus(item)"
                />
              </div>

            </v-card>
          </v-col>
        </v-row>

      </v-container>

      <!-- DIALOG (FULL SCREEN MOBILE) -->
      <v-dialog v-model="dialog" fullscreen>
        <v-card>

          <v-app-bar flat>
            <v-btn icon @click="dialog = false">
              <v-icon>mdi-close</v-icon>
            </v-btn>
            <v-app-bar-title class="font-weight-bold">
              {{ isEditing ? 'Edit Period' : 'New Period' }}
            </v-app-bar-title>
          </v-app-bar>

          <v-container class="pa-4">
            <v-form ref="formRef" v-model="valid">
              <v-text-field
                v-model="formModel.name_th"
                label="ชื่อรอบการประเมิน"
                class="mb-3"
              />
              <v-text-field
                v-model="formModel.code"
                label="รหัสรอบ"
                class="mb-3"
              />
              <v-text-field
                v-model="formModel.buddhist_year"
                label="ปี พ.ศ."
                type="number"
                class="mb-3"
              />
              <v-text-field
                v-model="formModel.start_date"
                label="เริ่มวันที่"
                type="date"
                class="mb-3"
              />
              <v-text-field
                v-model="formModel.end_date"
                label="ถึงวันที่"
                type="date"
                class="mb-3"
              />
              <v-checkbox
                v-model="formModel.is_active"
                label="เปิดใช้งานทันที"
              />
            </v-form>
          </v-container>

          <v-divider />

          <v-card-actions class="pa-4">
            <v-btn block size="large" color="grey-darken-4" @click="savePeriod">
              บันทึกข้อมูล
            </v-btn>
          </v-card-actions>

        </v-card>
      </v-dialog>

    </v-main>
  </v-app>
</template>

<script setup>
const periods = ref([])          // ใช้ของเดิมคุณได้เลย
const dialog = ref(false)
const isEditing = ref(false)
const valid = ref(false)

const formModel = ref({
  name_th: '',
  code: '',
  buddhist_year: '',
  start_date: '',
  end_date: '',
  is_active: true
})

const openDialog = (item = null) => {
  isEditing.value = !!item
  if (item) Object.assign(formModel.value, item)
  dialog.value = true
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('th-TH')
}
</script>

<style scoped>
.content {
  max-width: 390px;
  margin: 0 auto;
}

.flex-1 {
  flex: 1;
}
</style>
