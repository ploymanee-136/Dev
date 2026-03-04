<template>
  <v-container fluid class="admin-bg pa-6" style="min-height:100vh">

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
      location="top"
      elevation="24"
    >
      <div class="d-flex align-center">
        <v-icon class="me-2">{{ snackbar.icon }}</v-icon>
        {{ snackbar.text }}
      </div>
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar.show = false"> Close </v-btn>
      </template>
    </v-snackbar>

    <div class="mb-6">
      <div class="text-overline header-overline">ADMINISTRATION</div>
      <h1 class="text-h5 font-weight-bold">User Management</h1>
      <p class="text-caption text-blue-grey-lighten-1">
        จัดการข้อมูลผู้ใช้งาน กำหนดสิทธิ์ และสถานะ
      </p>
    </div>

    <v-row>
      <v-col cols="12" md="7">
        <v-card class="admin-card rounded-xl" :loading="loading">
          <v-card-title class="font-weight-bold">
            Users ({{ users.length }})
          </v-card-title>

          <v-divider />

          <v-list lines="two">
            <v-list-item
              v-for="u in users"
              :key="u.id"
              @click="edit(u)"
              class="user-item"
            >
              <template #prepend>
                <v-avatar color="blue-grey-lighten-4">
                  <v-icon>mdi-account</v-icon>
                </v-avatar>
              </template>

              <v-list-item-title class="font-weight-bold">
                {{ u.name_th }}
              </v-list-item-title>

              <v-list-item-subtitle>
                {{ u.email }}
              </v-list-item-subtitle>

              <template #append>
                <v-chip
                  size="x-small"
                  label
                  :color="u.status === 'active' ? 'blue-darken-2' : 'grey-lighten-2'"
                  :class="u.status === 'active' ? 'text-white' : 'text-grey'"
                >
                  {{ u.status }}
                </v-chip>

                <v-btn
                  icon
                  size="small"
                  variant="text"
                  @click.stop="remove(u.id)"
                >
                  <v-icon color="red">mdi-delete-outline</v-icon>
                </v-btn>
              </template>
            </v-list-item>
          </v-list>

          <div v-if="!users.length && !loading" class="empty-state">
            <v-icon size="48">mdi-account-off-outline</v-icon>
            <div>No users found</div>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="5">
        <v-card class="admin-card rounded-xl pa-4">
          <div class="d-flex align-center mb-4">
            <v-icon class="me-2" color="blue-darken-2">
              {{ isEditing ? 'mdi-account-edit' : 'mdi-account-plus' }}
            </v-icon>
            <span class="font-weight-bold">
              {{ isEditing ? 'Edit User' : 'Create New User' }}
            </span>
          </div>

          <v-divider class="mb-4" />

          <v-text-field v-model="formModel.email" label="Email" variant="outlined" />
          <v-text-field v-model="formModel.name_th" label="Full Name" variant="outlined" />
          <v-select
            v-model="formModel.role"
            label="Role"
            :items="['admin','evaluatee','evaluator']"
            variant="outlined"
          />
          <v-select
            v-model="formModel.status"
            label="Status"
            :items="['active','disabled']"
            variant="outlined"
          />
          <v-text-field
            v-model="formModel.password_hash"
            label="Password"
            :type="visible ? 'text' : 'password'"
            :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="visible = !visible"
            variant="outlined"
          />

          <v-btn
            block
            color="blue-darken-2"
            class="mt-4 text-none font-weight-bold"
            @click="save"
            :loading="loading"
          >
            {{ isEditing ? 'Update User' : 'Create User' }}
          </v-btn>

          <v-btn
            v-if="isEditing"
            block
            variant="text"
            class="text-none mt-2"
            @click="add"
          >
            Clear Form
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <v-btn
      class="fab-btn"
      icon="mdi-plus"
      color="blue-darken-2"
      size="large"
      @click="add"
    />
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

const users = ref([])
const loading = ref(false)
const visible = ref(false)

// --- เพิ่มส่วน State สำหรับ Snackbar ---
const snackbar = ref({
  show: false,
  text: '',
  color: 'success',
  icon: 'mdi-check-circle'
})

const showNotify = (text, type = 'success') => {
  snackbar.value.text = text
  snackbar.value.color = type === 'success' ? 'green-darken-2' : 'red-darken-2'
  snackbar.value.icon = type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'
  snackbar.value.show = true
}
// ------------------------------------

const formModel = ref({
  id:null,
  email:'',
  name_th:'',
  role:'evaluatee',
  status:'active',
  password_hash:''
})

const isEditing = computed(() => !!formModel.value.id)

const fetchData = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const { data } = await axios.get(
      'http://localhost:7000/api/admin/users',
      { headers:{ Authorization:`Bearer ${token}` } }
    )
    users.value = data
  } catch (error) {
    showNotify('Failed to fetch data', 'error')
  } finally {
    loading.value = false
  }
}

const add = () => {
  formModel.value = {
    id:null,
    email:'',
    name_th:'',
    role:'evaluatee',
    status:'active',
    password_hash:''
  }
}

const edit = (u) => {
  formModel.value = { ...u, password_hash:'' }
}

const save = async () => {
  const token = localStorage.getItem('token')
  const headers = { Authorization:`Bearer ${token}` }
  const url = 'http://localhost:7000/api/admin/users'

  loading.value = true
  try {
    if (isEditing.value) {
      await axios.put(`${url}/${formModel.value.id}`, formModel.value, { headers })
      showNotify('User updated successfully!')
    } else {
      await axios.post(url, formModel.value, { headers })
      showNotify('User created successfully!')
    }
    fetchData()
    add()
  } catch (error) {
    showNotify(error.response?.data?.message || 'Something went wrong', 'error')
  } finally {
    loading.value = false
  }
}

const remove = async (id) => {
  if (!confirm('Delete user?')) return
  const token = localStorage.getItem('token')
  try {
    await axios.delete(
      `http://localhost:7000/api/admin/users/${id}`,
      { headers:{ Authorization:`Bearer ${token}` } }
    )
    showNotify('User deleted successfully!')
    fetchData()
  } catch (error) {
    showNotify('Failed to delete user', 'error')
  }
}

onMounted(fetchData)
</script>

<style scoped>
/* สไตล์เดิมทั้งหมดคงไว้ */
.admin-bg { background: linear-gradient(135deg,#f9fbff,#eef5ff); }
.admin-card { background:#fff; border:1px solid #e3f2fd; box-shadow:0 16px 32px rgba(33,150,243,.06); }
.header-overline { letter-spacing:3px; color:#90a4ae; }
.user-item { cursor:pointer; }
.user-item:hover { background:#f5f9ff; }
.empty-state { text-align:center; padding:40px; color:#90a4ae; }
.fab-btn { position:fixed; bottom:24px; right:24px; }
</style>