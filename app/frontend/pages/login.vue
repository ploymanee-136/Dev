<template>
  <v-app>
    <v-main class="auth-bg">
      <v-container class="fill-height" fluid>
        <v-row align="center" justify="center">
          <v-col cols="12" sm="9" md="6" lg="4">

            <v-card class="auth-card pa-8 rounded-xl" elevation="0">

              <div class="text-center mb-8">
                <div class="auth-icon mb-4">
                  <v-icon size="36" color="blue-lighten-4">
                    mdi-account-circle-outline
                  </v-icon>
                </div>

                <h2 class="text-h4 font-weight-bold text-blue-darken-3">
                  {{ isLogin ? 'Welcome Back' : 'Create Account' }}
                </h2>

                <p class="text-body-2 text-blue-grey-lighten-1 mt-2">
                  {{ isLogin
                    ? 'เข้าสู่ระบบเพื่อใช้งานระบบประเมินผล'
                    : 'กรอกข้อมูลเพื่อเริ่มต้นใช้งานระบบ'
                  }}
                </p>
              </div>

              <v-window v-model="step">

                <v-window-item :value="1">
                  <v-form @submit.prevent="handleLogin">

                    <v-text-field
                      v-model="loginData.email"
                      label="Email"
                      prepend-inner-icon="mdi-email-outline"
                      variant="outlined"
                      rounded="lg"
                      color="blue"
                      class="mb-4"
                    />

                    <v-text-field
                      v-model="loginData.password"
                      label="Password"
                      prepend-inner-icon="mdi-lock-outline"
                      :append-inner-icon="showPass ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
                      :type="showPass ? 'text' : 'password'"
                      @click:append-inner="showPass = !showPass"
                      variant="outlined"
                      rounded="lg"
                      color="blue"
                      class="mb-6"
                    />

                    <v-btn
                      block
                      size="x-large"
                      class="auth-btn text-none font-weight-bold"
                      type="submit"
                      :loading="loading"
                    >
                      Sign In
                    </v-btn>

                    <div class="text-center mt-6">
                      <span class="text-caption text-blue-grey">ยังไม่มีบัญชี?</span>
                      <v-btn
                        variant="text"
                        class="text-none font-weight-bold ml-1"
                        color="blue"
                        @click="step = 2"
                      >
                        สมัครใช้งาน
                      </v-btn>
                    </div>

                  </v-form>
                </v-window-item>

                <v-window-item :value="2">
                  <v-form @submit.prevent="handleRegister">

                    <v-text-field
                      v-model="regData.email"
                      label="Email"
                      prepend-inner-icon="mdi-email-outline"
                      variant="outlined"
                      rounded="lg"
                      color="blue"
                      class="mb-3"
                    />

                    <v-text-field
                      v-model="regData.password"
                      label="Password"
                      prepend-inner-icon="mdi-lock-outline"
                      type="password"
                      variant="outlined"
                      rounded="lg"
                      color="blue"
                      class="mb-3"
                    />

                    <v-text-field
                      v-model="regData.name_th"
                      label="ชื่อ–นามสกุล (ภาษาไทย)"
                      prepend-inner-icon="mdi-account-outline"
                      variant="outlined"
                      rounded="lg"
                      color="blue"
                      class="mb-3"
                    />

                    <v-row dense>
                      <v-col cols="12" sm="6">
                        <v-select
                          v-model="regData.department_id"
                          :items="data_departments"
                          item-title="name_th"
                          item-value="id"
                          label="แผนก"
                          variant="outlined"
                          rounded="lg"
                          color="blue"
                          :loading="loadingData"
                        />
                      </v-col>

                      <v-col cols="12" sm="6">
                        <v-select
                          v-model="regData.org_group_id"
                          :items="org_groups"
                          item-title="name_th"
                          item-value="id"
                          label="กลุ่มงาน"
                          variant="outlined"
                          rounded="lg"
                          color="blue"
                          :loading="loadingData"
                        />
                      </v-col>
                    </v-row>

                    <v-btn
                      block
                      size="x-large"
                      class="auth-btn text-none font-weight-bold mt-5"
                      type="submit"
                      :loading="loading"
                    >
                      Register
                    </v-btn>

                    <div class="text-center mt-6">
                      <v-btn
                        variant="text"
                        prepend-icon="mdi-arrow-left"
                        color="blue-grey"
                        class="text-none"
                        @click="step = 1"
                      >
                        กลับไปหน้าเข้าสู่ระบบ
                      </v-btn>
                    </div>

                  </v-form>
                </v-window-item>

              </v-window>

            </v-card>

            <p class="text-center text-caption text-blue-grey-lighten-2 mt-6">
              © 2026 Vocational Evaluation System
            </p>

          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <v-dialog v-model="statusDialog.success" max-width="400" persistent>
      <v-card class="rounded-xl pa-4 text-center">
        <v-card-text>
          <v-icon color="green-lighten-1" size="64" class="mb-4">
            mdi-check-circle-outline
          </v-icon>
          <h3 class="text-h5 font-weight-bold text-green-darken-1 mb-2">
            ดำเนินการสำเร็จ
          </h3>
          <p class="text-body-1 text-blue-grey-darken-1">
            {{ statusDialog.message }}
          </p>
        </v-card-text>
        <v-card-actions class="pb-4">
          <v-btn
            block
            variant="flat"
            color="green-darken-1"
            size="large"
            class="rounded-lg font-weight-bold text-none"
            @click="onSuccessConfirm"
          >
            ตกลง
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="statusDialog.error" max-width="400" persistent>
      <v-card class="rounded-xl pa-4 text-center">
        <v-card-text>
          <v-icon color="red-lighten-1" size="64" class="mb-4">
            mdi-alert-circle-outline
          </v-icon>
          <h3 class="text-h5 font-weight-bold text-red-darken-1 mb-2">
            เกิดข้อผิดพลาด
          </h3>
          <p class="text-body-1 text-blue-grey-darken-1">
            {{ statusDialog.message }}
          </p>
        </v-card-text>
        <v-card-actions class="pb-4">
          <v-btn
            block
            variant="flat"
            color="red-darken-1"
            size="large"
            class="rounded-lg font-weight-bold text-none"
            @click="statusDialog.error = false"
          >
            ลองใหม่อีกครั้ง
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-app>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '~/stores/auth'
import { useRouter } from 'vue-router'

definePageMeta({ layout: false })

const step = ref(1)
const showPass = ref(false)
const loading = ref(false)
const loadingData = ref(false)
const isLogin = computed(() => step.value === 1)

const authStore = useAuthStore()
const router = useRouter()

const data_departments = ref([])
const org_groups = ref([])

const loginData = reactive({ email: '', password: '' })
const regData = reactive({
  email: '',
  password: '',
  name_th: '',
  department_id: null,
  org_group_id: null
})

// จัดการสถานะ Dialog ทั้งหมดในที่เดียว
const statusDialog = reactive({
  success: false,
  error: false,
  message: '',
  actionType: '' // เพื่อแยกว่าสำเร็จจาก login หรือ register
})

const fetchDropdownData = async () => {
  loadingData.value = true
  try {
    const [deptRes, orgRes] = await Promise.all([
      axios.get('http://localhost:7000/api/users/departments_show_all'),
      axios.get('http://localhost:7000/api/users/org_groups_show_all')
    ])
    data_departments.value = deptRes.data.data_departments
    org_groups.value = orgRes.data.data_org_groups
  } catch (error) {
    // ใช้ Dialog บอก error แทน
    statusDialog.message = 'ไม่สามารถโหลดข้อมูลหน่วยงานได้'
    statusDialog.error = true
  } finally {
    loadingData.value = false
  }
}

onMounted(fetchDropdownData)

const handleLogin = async () => {
  loading.value = true
  try {
    const response = await axios.post('http://localhost:7000/api/auth/login', {
      email: loginData.email,
      password: loginData.password
    })
    authStore.setAuth(response.data.token, response.data.user)
    
    // ตั้งค่าแสดง Dialog สำเร็จ
    statusDialog.message = 'เข้าสู่ระบบสำเร็จ ยินดีต้อนรับกลับมา'
    statusDialog.actionType = 'login'
    statusDialog.success = true

  } catch (error) {
    statusDialog.message = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง'
    statusDialog.error = true
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  loading.value = true
  try {
    await axios.post('http://localhost:7000/api/users/create', { ...regData })
    
    // ตั้งค่าแสดง Dialog สำเร็จ
    statusDialog.message = 'สร้างบัญชีผู้ใช้ของคุณเรียบร้อยแล้ว'
    statusDialog.actionType = 'register'
    statusDialog.success = true

  } catch (error) {
    statusDialog.message = 'การลงทะเบียนล้มเหลว กรุณากรอกข้อมูลให้ครบถ้วน'
    statusDialog.error = true
  } finally {
    loading.value = false
  }
}

// ฟังก์ชันทำงานหลังจากกดปุ่ม "ตกลง" ใน Dialog สำเร็จ
const onSuccessConfirm = () => {
  statusDialog.success = false
  
  if (statusDialog.actionType === 'login') {
    const role = authStore.user?.role
    if (role === 'admin') router.push('/AssignmentManager')
    else if (role === 'evaluatee') router.push('/EvidenceSubmission')
    else if (role === 'evaluator') router.push('/evaluation_index')
    else router.push('/')
  } else if (statusDialog.actionType === 'register') {
    step.value = 1
  }
}
</script>

<style scoped>
.auth-bg {
  background: linear-gradient(135deg, #f8fbff, #e3f2fd);
}

.auth-card {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #e3f2fd;
  box-shadow: 0 20px 40px rgba(33, 150, 243, 0.08);
}

.auth-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e3f2fd, #bbdefb);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: auto;
}

.auth-btn {
  background: linear-gradient(135deg, #42a5f5, #1e88e5);
  color: white;
}

.auth-btn:hover {
  filter: brightness(1.05);
}
</style>