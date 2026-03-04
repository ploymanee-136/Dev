<template>
  <div class="admin-bg pa-8" style="min-height: 100vh;">

    <!-- Header -->
    <div class="mb-10">
      <div class="text-overline header-overline mb-1">
        ADMIN WORKFLOW
      </div>
      <h1 class="text-h4 font-weight-bold text-blue-grey-darken-4">
        Evaluation Assignment Manager
      </h1>
      <p class="text-body-2 text-blue-grey-lighten-1">
        จัดการความสัมพันธ์ผู้ประเมินและผู้รับการประเมินแบบเป็นขั้นตอน
      </p>
    </div>

    <!-- STEP 1 -->
    <v-card class="admin-card rounded-xl pa-6 mb-6">
      <div class="step-title">
        <v-icon color="blue-darken-2" class="me-2">mdi-numeric-1-circle</v-icon>
        เลือกรอบการประเมิน
      </div>

      <v-select
        v-model="selectedPeriod"
        :items="periods"
        item-title="name_th"
        item-value="id"
        variant="outlined"
        rounded="lg"
        density="comfortable"
        color="blue"
        :loading="loading"
        class="mt-4 max-width"
      />
    </v-card>

    <!-- STEP 2 -->
    <v-card class="admin-card rounded-xl pa-6 mb-6">
      <div class="step-title">
        <v-icon color="blue-darken-2" class="me-2">mdi-numeric-2-circle</v-icon>
        เลือกคู่การประเมิน
      </div>

      <v-row class="mt-4">
        <v-col cols="12" md="6">
          <v-autocomplete
            v-model="form.evaluator_id"
            :items="evaluators"
            item-title="name_th"
            item-value="id"
            label="กรรมการ (Evaluator)"
            variant="outlined"
            rounded="lg"
            clearable
          >
            <template #item="{ props, item }">
              <v-list-item v-bind="props" :subtitle="item.raw.role" />
            </template>
          </v-autocomplete>
        </v-col>

        <v-col cols="12" md="6">
          <v-autocomplete
            v-model="form.evaluatee_id"
            :items="evaluatees"
            item-title="name_th"
            item-value="id"
            label="ผู้รับการประเมิน (Evaluatee)"
            variant="outlined"
            rounded="lg"
            clearable
            :custom-filter="filterByDept"
          >
            <template #item="{ props, item }">
              <v-list-item
                v-bind="props"
                :subtitle="item.raw.dept_name || 'ไม่ระบุแผนก'"
              />
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>

      <v-divider class="my-6" />

      <v-btn
        size="large"
        class="main-btn text-none font-weight-bold"
        :color="isEditing ? 'amber-darken-2' : 'blue-darken-2'"
        :disabled="!isValidForm || loading"
        :loading="submitting"
        @click="saveAssignment"
      >
        {{ isEditing ? 'Update Assignment' : 'Confirm Assignment' }}
      </v-btn>

      <v-btn
        v-if="isEditing"
        variant="text"
        class="ms-4 text-none"
        @click="cancelEdit"
      >
        Cancel
      </v-btn>
    </v-card>

    <!-- STEP 3 -->
    <v-card class="admin-card rounded-xl pa-6">
      <div class="step-title mb-4">
        <v-icon color="blue-darken-2" class="me-2">mdi-numeric-3-circle</v-icon>
        รายการที่จับคู่แล้ว
      </div>

      <v-text-field
        v-model="search"
        prepend-inner-icon="mdi-magnify"
        placeholder="ค้นหาการจับคู่"
        variant="outlined"
        density="compact"
        class="mb-4 max-width"
      />

      <v-divider />

      <v-list v-if="filteredAssignments.length">
        <v-list-item
          v-for="item in filteredAssignments"
          :key="item.id"
          class="assignment-item"
        >
          <v-list-item-title class="font-weight-bold">
            {{ item.evaluator_name }}
            <v-icon size="18" class="mx-2">mdi-arrow-right</v-icon>
            {{ item.evaluatee_name }}
          </v-list-item-title>

          <v-list-item-subtitle>
            {{ item.evaluatee_dept || 'ไม่ระบุแผนก' }}
          </v-list-item-subtitle>

          <template #append>
            <v-btn
              icon="mdi-pencil-outline"
              variant="text"
              size="small"
              @click="editAssignment(item)"
            />
            <v-btn
              icon="mdi-delete-outline"
              variant="text"
              size="small"
              color="red-lighten-2"
              @click="removeAssignment(item.id)"
            />
          </template>
        </v-list-item>
      </v-list>

      <div v-else class="empty-state">
        <v-icon size="48">mdi-link-off</v-icon>
        <div>ยังไม่มีข้อมูลการจับคู่</div>
      </div>
    </v-card>

    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor === 'success' ? 'blue-darken-2' : 'red-darken-2'"
      rounded="lg"
    >
      {{ snackbarText }}
    </v-snackbar>

  </div>
</template>

<script setup>
/* ===== LOGIC เดิมทั้งหมด ไม่แก้ ===== */
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

definePageMeta({ middleware: 'auth' })

const periods = ref([])
const evaluators = ref([])
const evaluatees = ref([])
const assignments = ref([])

const selectedPeriod = ref(null)
const form = ref({ evaluator_id: null, evaluatee_id: null })
const search = ref('')
const loading = ref(false)
const submitting = ref(false)

const isEditing = ref(false)
const editingId = ref(null)

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const filteredAssignments = computed(() => {
  if (!selectedPeriod.value) return []
  return assignments.value.filter(a =>
    a.period_id === selectedPeriod.value &&
    `${a.evaluator_name}${a.evaluatee_name}`.toLowerCase().includes(search.value.toLowerCase())
  )
})

const isValidForm = computed(() =>
  selectedPeriod.value && form.value.evaluator_id && form.value.evaluatee_id
)

const filterByDept = (t, q, i) =>
  (i.raw.name_th || '').toLowerCase().includes(q.toLowerCase()) ||
  (i.raw.dept_name || '').toLowerCase().includes(q.toLowerCase())

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})

const fetchData = async () => {
  loading.value = true
  try {
    const h = getAuthHeader()
    const [p, e1, e2, a] = await Promise.all([
      axios.get('http://localhost:7000/api/admin/periods', h),
      axios.get('http://localhost:7000/api/admin/users/evaluators', h),
      axios.get('http://localhost:7000/api/admin/users/evaluatees', h),
      axios.get('http://localhost:7000/api/admin/assignments', h),
    ])
    periods.value = p.data
    evaluators.value = e1.data
    evaluatees.value = e2.data
    assignments.value = a.data
  } finally {
    loading.value = false
  }
}

const saveAssignment = async () => {
  submitting.value = true
  try {
    const payload = { ...form.value, period_id: selectedPeriod.value }
    if (isEditing.value)
      await axios.put(`http://localhost:7000/api/admin/assignments/${editingId.value}`, payload, getAuthHeader())
    else
      await axios.post('http://localhost:7000/api/admin/assignments', payload, getAuthHeader())

    const res = await axios.get('http://localhost:7000/api/admin/assignments', getAuthHeader())
    assignments.value = res.data
    cancelEdit()
    snackbarText.value = 'บันทึกสำเร็จ'
    snackbar.value = true
  } finally {
    submitting.value = false
  }
}

const editAssignment = (item) => {
  isEditing.value = true
  editingId.value = item.id
  form.value = { evaluator_id: item.evaluator_id, evaluatee_id: item.evaluatee_id }
  selectedPeriod.value = item.period_id
}

const cancelEdit = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { evaluator_id: null, evaluatee_id: null }
}

const removeAssignment = async (id) => {
  await axios.delete(`http://localhost:7000/api/admin/assignments/${id}`, getAuthHeader())
  assignments.value = assignments.value.filter(a => a.id !== id)
}

onMounted(fetchData)
</script>

<style scoped>
.admin-bg {
  background: linear-gradient(135deg, #f9fbff, #eef5ff);
}

.admin-card {
  background: #fff;
  border: 1px solid #e3f2fd;
  box-shadow: 0 16px 32px rgba(33,150,243,.06);
}

.step-title {
  font-weight: 800;
  color: #37474f;
  display: flex;
  align-items: center;
}

.max-width {
  max-width: 420px;
}

.assignment-item {
  border-bottom: 1px solid #f1f5f9;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #90a4ae;
}
</style>