<template>
  <div class="admin-bg pa-8" style="min-height:100vh">

    <!-- HEADER -->
    <div class="mb-8 d-flex align-center justify-space-between">
      <div>
        <div class="text-overline header-overline">ADMINISTRATION</div>
        <h1 class="text-h4 font-weight-bold text-blue-grey-darken-4">
          Vocational Categories
        </h1>
        <p class="text-body-2 text-blue-grey-lighten-1">
          จัดการหมวดหมู่วิชาชีพและกลุ่มงานในระบบ
        </p>
      </div>

      <div class="d-flex ga-2">
        <v-btn
          color="blue-darken-2"
          prepend-icon="mdi-plus"
          class="text-none font-weight-bold rounded-lg"
          size="large"
          @click="add"
        >
          เพิ่มหมวดหมู่
        </v-btn>

        <v-btn
          icon="mdi-logout"
          variant="text"
          color="red-darken-1"
          size="large"
          @click="logout"
        />
      </div>
    </div>

    <!-- SEARCH -->
    <v-text-field
      v-model="search"
      prepend-inner-icon="mdi-magnify"
      placeholder="ค้นหาหมวดหมู่..."
      variant="outlined"
      density="comfortable"
      class="mb-6 max-width"
    />

    <v-row>

      <!-- CATEGORY CARDS -->
      <v-col
        v-for="c in categories"
        :key="c.id"
        cols="12"
        sm="6"
        md="4"
      >
        <v-card class="category-card rounded-xl pa-4">
          <div class="d-flex justify-space-between align-center">
            <v-chip
              size="small"
              label
              class="font-weight-bold"
              color="blue-grey-lighten-4"
            >
              {{ c.code }}
            </v-chip>

            <div>
              <v-btn
                icon
                size="small"
                variant="text"
                @click="edit(c.id)"
              >
                <v-icon>mdi-pencil-outline</v-icon>
              </v-btn>
              <v-btn
                icon
                size="small"
                variant="text"
                @click="remove(c.id)"
              >
                <v-icon color="red">mdi-delete-outline</v-icon>
              </v-btn>
            </div>
          </div>

          <div class="mt-4 font-weight-bold text-grey-darken-3">
            {{ c.name_th }}
          </div>

          <div class="text-caption text-grey mt-1">
            สร้างเมื่อ
            {{
              new Date(c.created_at).toLocaleDateString(
                'th-TH',
                { day:'2-digit', month:'short', year:'numeric' }
              )
            }}
          </div>
        </v-card>
      </v-col>

      <!-- EMPTY -->
      <v-col cols="12" v-if="!categories.length && !loading">
        <div class="empty-state">
          <v-icon size="64">mdi-folder-outline</v-icon>
          <div>ไม่พบข้อมูลหมวดหมู่</div>
        </div>
      </v-col>

    </v-row>

    <!-- SIDE FORM -->
    <v-dialog
      v-model="dialog"
      persistent
      location="right"
      width="420"
    >
      <v-card class="side-form pa-6">

        <div class="d-flex align-center mb-4">
          <v-icon class="me-2" color="blue-darken-2">
            {{ isEditing ? 'mdi-folder-edit' : 'mdi-folder-plus' }}
          </v-icon>
          <span class="text-h6 font-weight-bold">
            {{ isEditing ? 'Edit Category' : 'New Category' }}
          </span>
        </div>

        <v-divider class="mb-6" />

        <v-text-field
          v-model="formModel.code"
          label="รหัสหมวดหมู่"
          variant="outlined"
        />

        <v-text-field
          v-model="formModel.name_th"
          label="ชื่อหมวดหมู่ (ภาษาไทย)"
          variant="outlined"
        />

        <v-btn
          block
          color="blue-darken-2"
          class="mt-6 text-none font-weight-bold"
          @click="save"
        >
          {{ isEditing ? 'Update Category' : 'Save Category' }}
        </v-btn>

        <v-btn
          block
          variant="text"
          class="text-none mt-2"
          @click="dialog = false"
        >
          Cancel
        </v-btn>

      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
/* ===== LOGIC เดิมทั้งหมด ไม่แก้ ===== */
import { onMounted, ref, shallowRef, toRef } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const search = ref('')
const loading = ref(false)

function createNewRecord() {
  return { code: '', name_th: '' }
}

const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const isEditing = toRef(() => !!formModel.value.id)
const categories = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    const { data } = await axios.get("http://localhost:7000/api/users/list_all")
    categories.value = data.list
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  await fetchData()
})

function add() {
  formModel.value = createNewRecord()
  dialog.value = true
}

async function edit(id) {
  const found = categories.value.find(c => c.id === id)
  if (found) {
    formModel.value = { ...found }
    dialog.value = true
  }
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}

async function remove(id) {
  if (!confirm("Confirm deletion?")) return
  loading.value = true
  try {
    await axios.delete(`http://localhost:7000/api/cat/catdelete/${id}`)
    await fetchData()
  } finally {
    loading.value = false
  }
}

async function save() {
  try {
    if (isEditing.value) {
      await axios.put("http://localhost:7000/api/cat/updateCatigory", formModel.value)
    } else {
      await axios.post("http://localhost:7000/api/cat/createCatigory", formModel.value)
    }
    await fetchData()
    dialog.value = false
  } catch (error) {
    console.error(error)
  }
}
</script>

<style scoped>
.admin-bg {
  background: linear-gradient(135deg,#f9fbff,#eef5ff);
}

.header-overline {
  letter-spacing:3px;
  color:#90a4ae;
}

.max-width {
  max-width:320px;
}

.category-card {
  border:1px solid #e3f2fd;
  box-shadow:0 12px 28px rgba(33,150,243,.06);
  transition:.2s;
}

.category-card:hover {
  transform:translateY(-2px);
}

.side-form {
  height:100vh;
  border-radius:0;
}

.empty-state {
  text-align:center;
  padding:60px;
  color:#90a4ae;
}
</style>