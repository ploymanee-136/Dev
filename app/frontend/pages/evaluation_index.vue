  <script setup>
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '~/stores/auth'
  import { computed, onMounted } from 'vue'

  const router = useRouter()
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  // ดึงข้อมูลรายการประเมิน
  const { data: assignments, pending, error, refresh } = await useAsyncData(
    'evaluator-assignments',
    () => $fetch(`${config.public.apiBase}/api/evaluator/assignments`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
  )

  const items = computed(() => assignments.value || [])

  // รีเฟรชข้อมูลทุกครั้งที่หน้าจอถูกแสดง (เพื่อให้สถานะเปลี่ยนจาก 'กำลังดำเนินการ' เป็น 'ประเมินแล้ว' ทันทีที่กลับมา)
  onMounted(() => {
    refresh()
  })

  const selectEvaluatee = (id) => {
    router.push(`/assess-hybrid?id=${id}`)
  }

  // ฟังก์ชันกำหนดรูปแบบตามสถานะ
  const getStatusDetails = (status) => {
    switch (status) {
      case 'completed':
        return { 
          color: 'emerald-darken-1', 
          bg: 'bg-emerald-50', 
          text: 'ประเมินแล้ว', 
          icon: 'mdi-check-decagram',
          btnText: 'ดูผลการตรวจ',
          btnColor: 'grey-lighten-4'
        }
      case 'in_progress':
        return { 
          color: 'orange-darken-2', 
          bg: 'bg-orange-50', 
          text: 'กำลังดำเนินการ', 
          icon: 'mdi-progress-clock',
          btnText: 'ประเมินต่อ',
          btnColor: 'indigo-accent-4'
        }
      default:
        return { 
          color: 'blue-grey-lighten-1', 
          bg: 'bg-slate-50', 
          text: 'รอดำเนินการ', 
          icon: 'mdi-account-clock-outline',
          btnText: 'เริ่มการประเมิน',
          btnColor: 'indigo-accent-4'
        }
    }
  }
  </script>

<template>
  <v-container fluid class="dashboard-wrapper pa-6 pa-md-10">
    
    <header class="d-flex align-center justify-space-between mb-10">
      <div>
        <v-chip size="x-small" color="indigo-accent-4" variant="flat" class="mb-2 px-3 font-weight-bold">
          EVALUATION SYSTEM v2.0
        </v-chip>
        <h1 class="text-h4 font-weight-black text-slate-900">
          รายการประเมินบุคลากร
        </h1>
        <p class="text-body-2 text-slate-500 mt-1">
          กรุณาเลือกรายชื่อผู้รับการประเมินเพื่อดำเนินการให้คะแนนสมรรถนะ
        </p>
      </div>

      <v-btn
        icon="mdi-cached"
        variant="tonal"
        color="indigo"
        class="refresh-btn"
        :loading="pending"
        @click="refresh"
      />
    </header>

    <v-row v-if="items.length > 0">
      <v-col
        v-for="item in items"
        :key="item.id"
        cols="12" sm="6" lg="4" xl="3"
      >
        <v-card class="eval-card overflow-hidden" flat border @click="selectEvaluatee(item.id)">
          
          <div :class="['status-badge', getStatusDetails(item.status).bg]">
            <v-icon :color="getStatusDetails(item.status).color" size="16" class="mr-1">
              {{ getStatusDetails(item.status).icon }}
            </v-icon>
            <span :class="`text-caption font-weight-black text-${getStatusDetails(item.status).color}`">
              {{ getStatusDetails(item.status).text }}
            </span>
          </div>

          <v-card-text class="pa-8 text-center">
            <v-avatar size="100" class="avatar-gradient mb-5">
              <span class="text-h4 font-weight-black text-indigo-darken-4">
                {{ item.evaluatee_name?.charAt(0) }}
              </span>
            </v-avatar>

            <h3 class="text-h6 font-weight-black text-slate-800 mb-1">
              {{ item.evaluatee_name }}
            </h3>
            <p class="text-caption text-indigo-accent-4 font-weight-bold mb-6">
              {{ item.position || 'ตำแหน่งบุคลากร' }}
            </p>

            <v-divider class="mb-6" />

            <div class="info-list">
              <div class="info-item">
                <v-icon size="18" color="slate-400">mdi-office-building-marker</v-icon>
                <span>{{ item.department || 'ไม่ระบุฝ่าย' }}</span>
              </div>
              <div class="info-item mt-2">
                <v-icon size="18" color="slate-400">mdi-calendar-text</v-icon>
                <span>{{ item.period_name || 'รอบการประเมิน 2569' }}</span>
              </div>
            </div>
          </v-card-text>

          <v-divider />
          <v-btn
            block flat height="60"
            class="action-btn text-none font-weight-black"
            :color="getStatusDetails(item.status).btnColor"
          >
            {{ getStatusDetails(item.status).btnText }}
            <v-icon end size="20" class="ml-2">mdi-arrow-right-circle</v-icon>
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <div v-else-if="pending" class="text-center py-16">
      <v-progress-circular indeterminate color="indigo" size="50" />
    </div>
    <div v-else class="empty-state">
      <v-icon size="80" color="indigo-lighten-4">mdi-account-search-outline</v-icon>
      <h3 class="mt-4 text-h6 font-weight-bold text-slate-600">ไม่พบข้อมูลผู้รับการประเมิน</h3>
    </div>

  </v-container>
</template>

<style scoped>
.dashboard-wrapper { background-color: #f8fafc; min-height: 100vh; }
.text-slate-900 { color: #0f172a; }
.text-slate-500 { color: #64748b; }
.text-slate-600 { color: #475569; }

.eval-card {
  border-radius: 28px !important;
  background: white !important;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0 !important;
}
.eval-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.08) !important;
  border-color: #4f46e5 !important;
}

.status-badge {
  position: absolute;
  top: 18px; right: 18px;
  padding: 6px 14px;
  border-radius: 14px;
  display: flex; align-items: center;
}

.bg-emerald-50 { background-color: #ecfdf5; }
.bg-orange-50 { background-color: #fff7ed; }
.bg-slate-50 { background-color: #f8fafc; }

.avatar-gradient {
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  border: 4px solid white;
  box-shadow: 0 8px 16px rgba(0,0,0,0.05);
}

.info-item { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 0.9rem; color: #475569; }
.empty-state { display: flex; flex-direction: column; align-items: center; padding: 100px; opacity: 0.6; }
</style>