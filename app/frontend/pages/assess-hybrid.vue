<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const authStore = useAuthStore()

// --- 🚩 เพิ่มตัวแปรสำหรับควบคุมป๊อปอัพ (Snackbar) ---
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const assignmentId = route.query.id 
const selectedIdx = ref(0) 
const evaluationData = ref([])
const assignmentInfo = ref({})

const { data: apiResponse } = await useFetch(
  `${config.public.apiBase}/api/evaluator/assessments/${assignmentId}`, 
  { headers: { Authorization: `Bearer ${authStore.token}` } }
)

watch(apiResponse, (newVal) => {
  if (newVal) {
    assignmentInfo.value = newVal.assignment_info || {}
    const list = []
    newVal.form_data?.forEach(topic => {
      topic.indicators.forEach(item => {
        if (item.files && item.files.length > 0) {
          list.push({ 
            ...item, 
            topicTitle: topic.title, 
            topicCode: topic.code,
            score: item.score || null,
            note: item.note || ''
          })
        }
      })
    })
    evaluationData.value = list
  }
}, { immediate: true })

const currentItem = computed(() => evaluationData.value[selectedIdx.value] || null)

const openFile = (fileUrl) => {
  if (!fileUrl) return;
  window.open(fileUrl, '_blank', 'noopener,noreferrer');
}

// ฟังก์ชันบันทึกผล (ปรับปรุงการแจ้งเตือน)
const submitEvaluation = async () => {
  try {
    const payload = { 
      assignment_id: Number(assignmentId),
      // 🚩 ส่งสถานะ 'completed' ไปทุกครั้งที่บันทึก เพื่อให้ฝั่ง Dashboard รู้ว่ามีการขยับแล้ว
      // หรือถ้าอยากให้ละเอียด อาจส่ง 'in_progress' ในข้อแรกๆ และ 'completed' ในข้อสุดท้าย
      status: 'completed', 
      results: evaluationData.value.map(i => ({
        indicator_id: i.id, 
        score: i.score, 
        notes: i.note || '' 
      }))
    }
p
    await $fetch(`${config.public.apiBase}/api/evaluator/submit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: payload
    })

    // ✅ แสดง Snackbar บอกว่าสำเร็จ
    snackbarText.value = 'บันทึกข้อมูลเรียบร้อยแล้ว ✨'
    snackbar.value = true

    // ✅ เลื่อนไปข้อถัดไป (ถ้ามี) แต่ไม่เด้งกลับหน้าหลัก
    if (selectedIdx.value < evaluationData.value.length - 1) {
      setTimeout(() => {
        selectedIdx.value++
      }, 500)
    }
  } catch (err) {
    snackbarText.value = 'เกิดข้อผิดพลาด: ' + (err.data?.error || 'เซิร์ฟเวอร์ขัดข้อง')
    snackbar.value = true
  }
}
</script>

<template>
  <v-app class="app-container">
    <v-main class="d-flex pa-0 overflow-hidden">
      
      <aside class="modern-sidebar">
        <div class="sidebar-header">
          <v-btn icon="mdi-arrow-left" variant="text" color="indigo" @click="router.back()" class="mb-4" />
          <h2 class="sidebar-title">การตรวจประเมิน</h2>
          <p class="sidebar-subtitle">หัวข้อที่มีหลักฐานแนบ</p>
        </div>
        <div class="sidebar-content custom-scroll">
          <v-list bg-color="transparent" class="px-4 pb-10">
            <v-list-item
              v-for="(ind, idx) in evaluationData" :key="ind.id"
              @click="selectedIdx = idx"
              :active="selectedIdx === idx"
              rounded="xl"
              class="mb-3 nav-card"
            >
              <div class="d-flex py-2">
                <div class="status-dot mt-1" :class="ind.score ? 'bg-success' : 'bg-grey-lighten-2'"></div>
                <div class="nav-text-container">
                  <span class="nav-code">{{ ind.topicCode }}</span>
                  <div class="nav-label">{{ ind.name }}</div>
                </div>
              </div>
            </v-list-item>
          </v-list>
        </div>
      </aside>

      <div class="workspace-panel flex-grow-1 overflow-y-auto">
        <v-fade-transition mode="out-in">
          <div :key="selectedIdx" v-if="currentItem" class="content-wrapper">
            
            <div class="header-box mb-10">
              <div class="title-group">
                <v-chip class="custom-chip mb-3" color="indigo" variant="flat" size="small">{{ currentItem.topicCode }}</v-chip>
                <div class="text-h6 text-indigo-accent-3 font-weight-bold mb-1">{{ currentItem.topicTitle }}</div>
                <h1 class="main-title">{{ currentItem.name }}</h1>
              </div>
            </div>

            <v-row>
              <v-col cols="12" lg="8">
                <v-card flat class="main-card pa-10 shadow-sm border">
                  <div class="d-flex align-center mb-8">
                    <div class="icon-circle mr-4">
                      <v-icon color="indigo" size="28">mdi-folder-open-outline</v-icon>
                    </div>
                    <span class="text-h5 font-weight-black">เอกสารหลักฐาน</span>
                  </div>
                  
                  <v-row>
                    <v-col v-for="file in currentItem.files" :key="file.id" cols="12" sm="6">
                      <div class="file-item-card" @click="openFile(file.url)">
                        <div class="file-icon">
                          <v-icon color="red-accent-2" size="36">mdi-file-pdf-box</v-icon>
                        </div>
                        <div class="file-info overflow-hidden">
                          <div class="file-name text-truncate">{{ file.name }}</div>
                          <div class="file-action">คลิกเพื่อตรวจสอบ</div>
                        </div>
                      </div>
                    </v-col>
                  </v-row>
                </v-card>
              </v-col>

              <v-col cols="12" lg="4">
                <v-card flat class="main-card pa-8 sticky-card shadow-xl border-indigo">
                  <div class="d-flex align-center mb-8">
                    <v-icon color="indigo" class="mr-2">mdi-star-circle-outline</v-icon>
                    <span class="text-h6 font-weight-black">บันทึกผลการตรวจ</span>
                  </div>
                  
                  <div class="score-container mb-10">
                    <div v-for="n in 4" :key="n"
                      class="score-item"
                      :class="{ 'is-active': currentItem.score === n }"
                      @click="currentItem.score = n"
                    >
                      {{ n }}
                    </div>
                  </div>

                  <v-textarea
                    v-model="currentItem.note"
                    label="ข้อเสนอแนะเพิ่มเติม"
                    placeholder="พิมพ์ความคิดเห็นของผู้ประเมิน..."
                    variant="outlined"
                    rounded="xl"
                    rows="3.5"
                    color="indigo-accent-4"
                    bg-color="#fafafa"
                    hide-details
                    class="mb-6"
                  ></v-textarea>

                  <v-btn 
                    block 
                    size="x-large" 
                    height="72"
                    rounded="xl" 
                    color="indigo-accent-4" 
                    class="save-action-btn shadow-indigo" 
                    @click="submitEvaluation"
                  >
                    <v-icon start>mdi-content-save-check</v-icon>
                    บันทึกผลการตรวจ
                  </v-btn>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </v-fade-transition>
      </div>
    </v-main>

    <v-snackbar
      v-model="snackbar"
      :timeout="3000"
      :color="snackbarColor"
      rounded="pill"
      elevation="24"
      class="mb-8"
    >
      <div class="d-flex align-center justify-center font-weight-bold">
        <v-icon start class="mr-2">mdi-check-circle</v-icon>
        {{ snackbarText }}
      </div>
    </v-snackbar>

  </v-app>
</template>

<style scoped>
/* [Style เหมือนเดิมที่คุณให้มา] */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');

.app-container {
  background: #f8fafc;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.modern-sidebar {
  width: 420px;
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}
.sidebar-header { padding: 48px 32px 24px; }
.sidebar-title { font-size: 1.85rem; font-weight: 900; color: #1e1b4b; letter-spacing: -0.5px; }
.sidebar-subtitle { font-size: 0.9rem; color: #64748b; font-weight: 500; }

.nav-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid transparent; padding: 12px 16px !important; }
.nav-card.v-list-item--active {
  background: #eff6ff !important;
  border-color: #3b82f6 !important;
  transform: translateX(4px);
}
.nav-code { font-size: 0.75rem; font-weight: 800; color: #3b82f6; text-transform: uppercase; margin-bottom: 4px; display: block; }
.nav-label { 
  font-size: 1rem; 
  font-weight: 700; 
  color: #1e293b; 
  line-height: 1.5;
  white-space: normal;
}

.content-wrapper { padding: 60px; max-width: 1600px; margin: 0 auto; width: 100%; }
.main-title { font-size: 3.2rem; font-weight: 900; color: #0f172a; line-height: 1.1; letter-spacing: -1px; }

.main-card { background: white !important; border-radius: 40px !important; border: 1px solid #e2e8f0 !important; }
.icon-circle { background: #eef2ff; padding: 12px; border-radius: 16px; }

.file-item-card {
  display: flex; align-items: center; padding: 24px; background: #f8fafc;
  border: 2px solid #f1f5f9; border-radius: 24px; cursor: pointer; transition: 0.2s;
}
.file-item-card:hover { border-color: #3b82f6; background: white; transform: translateY(-4px); box-shadow: 0 12px 20px rgba(0,0,0,0.05); }
.file-icon { background: white; padding: 14px; border-radius: 18px; margin-right: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.04); }
.file-name { font-weight: 800; color: #1e293b; font-size: 1rem; }
.file-action { font-size: 0.8rem; color: #3b82f6; font-weight: 700; margin-top: 4px; }

.score-container { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.score-item {
  aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
  background: white; border: 2px solid #e2e8f0; border-radius: 24px;
  font-size: 1.8rem; font-weight: 900; color: #94a3b8; cursor: pointer; transition: 0.3s;
}
.score-item.is-active {
  background: #4f46e5; color: white; border-color: #4f46e5;
  box-shadow: 0 12px 24px rgba(79, 70, 229, 0.4); transform: scale(1.05);
}

.save-action-btn { font-size: 1.2rem !important; font-weight: 900 !important; letter-spacing: 0.5px; }
.shadow-indigo { box-shadow: 0 15px 30px rgba(79, 70, 229, 0.35) !important; }
.border-indigo { border: 2px solid #eef2ff !important; }

.sticky-card { position: sticky; top: 40px; }
.status-dot { width: 12px; height: 12px; border-radius: 50%; margin-right: 16px; flex-shrink: 0; }
.custom-scroll::-webkit-scrollbar { width: 5px; }
.custom-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
</style>