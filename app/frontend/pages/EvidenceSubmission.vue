<template>
  <v-container fluid class="workspace-bg pa-4 pa-md-8" style="min-height:100vh">
    
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
      location="top right"
      rounded="lg"
      elevation="10"
    >
      <div class="d-flex align-center">
        <v-icon start size="24">{{ snackbar.icon }}</v-icon>
        <span class="font-weight-medium">{{ snackbar.message }}</span>
      </div>
      <template v-slot:actions>
        <v-btn icon="mdi-close" variant="text" @click="snackbar.show = false"></v-btn>
      </template>
    </v-snackbar>

    <v-overlay :model-value="loading" persistent class="align-center justify-center">
      <v-progress-circular indeterminate size="64" color="blue-darken-2"/>
    </v-overlay>

    <v-card flat class="header-card rounded-xl pa-5 mb-6">
      <v-row align="center">
        <v-col cols="12" md="8">
          <div class="text-overline text-blue-grey-lighten-2" style="letter-spacing:2px">
            EVIDENCE WORKSPACE
          </div>
          <h1 class="text-h5 text-md-h4 font-weight-black text-grey-darken-4">
            ส่งผลงานการประเมิน
          </h1>
          <p class="text-body-2 text-grey-lighten-1">
            รอบการประเมิน: 
            <span class="font-weight-bold text-grey-darken-3">
              {{ currentPeriodName || 'กำลังโหลด...' }}
            </span>
          </p>
        </v-col>

        <v-col cols="12" md="4">
          <v-card flat class="user-card d-flex align-center pa-3">
            <v-avatar color="blue-darken-2" size="42" class="mr-3">
              <span class="text-white font-weight-bold">{{ userInitials }}</span>
            </v-avatar>
            <div class="text-truncate">
              <div class="font-weight-bold text-grey-darken-4">
                {{ currentUser.name_th }}
              </div>
              <div class="text-caption text-grey">
                Department: {{ currentUser.dept_id || '-' }}
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-card>

    <v-row v-if="!loading">
      <v-col v-for="topic in evaluationData" :key="topic.id" cols="12">
        <v-card class="topic-card rounded-xl pa-4 mb-4">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="d-flex align-center">
              <v-icon
                :color="isTopicComplete(topic) ? 'success' : 'grey-lighten-1'"
                class="mr-2"
              >
                {{ isTopicComplete(topic) ? 'mdi-check-circle' : 'mdi-progress-clock' }}
              </v-icon>
              <span class="font-weight-bold text-subtitle-1 text-grey-darken-3">
                {{ topic.title_th }}
              </span>
            </div>
            <v-chip
              size="small"
              :color="isTopicComplete(topic) ? 'success' : 'blue-grey-lighten-4'"
              :class="isTopicComplete(topic) ? 'text-white' : 'text-blue-grey-darken-2'"
            >
              {{ getTopicProgress(topic) }}
            </v-chip>
          </div>

          <v-divider class="mb-4"/>

          <v-row>
            <v-col
              v-for="indicator in topic.indicators"
              :key="indicator.id"
              cols="12"
              md="6"
            >
              <v-card flat class="indicator-card pa-4">
                <div class="d-flex align-start mb-3">
                  <v-chip size="x-small" color="blue-darken-2" class="text-white mr-2">
                    {{ indicator.code }}
                  </v-chip>
                  <div>
                    <div class="font-weight-bold text-grey-darken-4">
                      {{ indicator.name_th }}
                    </div>
                    <div class="text-caption text-grey">
                      {{ indicator.description }}
                    </div>
                  </div>
                </div>

                <div v-if="indicator.uploaded_files?.length" class="mb-3">
                  <v-chip
                    v-for="file in indicator.uploaded_files"
                    :key="file.id"
                    size="small"
                    closable
                    color="blue-lighten-5"
                    class="mr-1 mb-1 text-blue-darken-3"
                    @click:close="deleteFile(file.id, indicator)"
                  >
                    <v-icon start size="14">mdi-file-check</v-icon>
                    {{ file.file_name }}
                  </v-chip>
                </div>

                <div class="d-flex flex-column ga-2">
                  <div class="d-flex ga-2 align-center">
                    <v-select
                      v-if="indicator.allowed_evidence.length > 1"
                      v-model="indicator.selectedEvidenceType"
                      :items="indicator.allowed_evidence"
                      item-title="name_th"
                      item-value="id"
                      label="เลือกประเภทหลักฐาน"
                      density="compact"
                      hide-details
                      variant="outlined"
                      class="flex-grow-0"
                      style="min-width:160px"
                    />

                    <v-file-input
                      v-model="indicator.tempFile"
                      :loading="uploadingId === indicator.id"
                      label="คลิกเพื่อเพิ่มไฟล์"
                      prepend-inner-icon="mdi-paperclip"
                      prepend-icon=""
                      hide-details
                      density="compact"
                      variant="outlined"
                      class="flex-grow-1"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar"
                    />
                  </div>

                  <v-expand-transition>
                    <div v-if="indicator.tempFile" class="d-flex ga-2 justify-end mt-1">
                      <v-btn
                        variant="text"
                        color="grey-darken-1"
                        size="small"
                        prepend-icon="mdi-close"
                        @click="indicator.tempFile = null"
                        :disabled="uploadingId === indicator.id"
                      >
                        ยกเลิก
                      </v-btn>
                      <v-btn
                        color="blue-darken-2"
                        size="small"
                        elevation="0"
                        prepend-icon="mdi-cloud-upload"
                        :loading="uploadingId === indicator.id"
                        @click="handleFileUpload(indicator)"
                      >
                        ยืนยันการอัปโหลด
                      </v-btn>
                    </div>
                  </v-expand-transition>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>

    <v-alert
      v-if="!loading && evaluationData.length === 0"
      type="info"
      variant="tonal"
      class="rounded-lg"
    >
      ไม่พบรายการประเมินที่เปิดรับในขณะนี้
    </v-alert>

  </v-container>
</template>

<script>
import axios from 'axios';

export default {
  name: "EvidenceSubmission",
  data() {
    return {
      currentUser: { name_th: 'User', role: '', dept_id: '', id: null },
      currentPeriodId: null,
      currentPeriodName: '',
      token: '',
      loading: true,
      uploadingId: null,
      evaluationData: [],
      forbiddenExtensions: ['.exe', '.bat', '.msi', '.php', '.js', '.com', '.scr', '.vbs'],
      snackbar: {
        show: false,
        message: '',
        color: 'success',
        icon: 'mdi-check-circle'
      }
    };
  },
  computed: {
    userInitials() {
      return this.currentUser.name_th ? this.currentUser.name_th.charAt(0) : 'U';
    }
  },
  mounted() {
    this.initPage();
  },
  methods: {
    // ฟังก์ชันแจ้งเตือนแบบ Popup สวยๆ
    showNotify(msg, type = 'success') {
      this.snackbar.message = msg;
      this.snackbar.color = type === 'success' ? 'green-darken-1' : 'red-accent-3';
      this.snackbar.icon = type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle';
      this.snackbar.show = true;
    },

    getTopicProgress(topic) {
      if (!topic.indicators) return '0/0';
      const completed = topic.indicators.filter(i => i.uploaded_files && i.uploaded_files.length > 0).length;
      return `${completed} / ${topic.indicators.length}`;
    },

    isTopicComplete(topic) {
      if (!topic.indicators) return false;
      const completed = topic.indicators.filter(i => i.uploaded_files && i.uploaded_files.length > 0).length;
      return completed === topic.indicators.length && topic.indicators.length > 0;
    },

    parseJwt(token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      } catch (e) { return {}; }
    },

    async initPage() {
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push('/login');
        return;
      }
      this.token = token;
      const userStr = localStorage.getItem('user_info');
      if (userStr) {
        try { this.currentUser = JSON.parse(userStr); } catch (e) {}
      }
      if (!this.currentUser.id) {
        const decoded = this.parseJwt(token);
        this.currentUser = {
          id: decoded.id || decoded.sub,
          name_th: decoded.name || decoded.username || 'ผู้ใช้งาน',
          dept_id: decoded.dept_id || '-',
          role: decoded.role || 'user'
        };
      }
      try {
        const periodRes = await axios.get('http://localhost:7000/api/evaluatee/current-period');
        this.currentPeriodId = periodRes.data.id;
        this.currentPeriodName = periodRes.data.period_name;
        await this.fetchEvaluationData();
      } catch (error) {
        this.loading = false;
      }
    },

    async fetchEvaluationData() {
      try {
        const response = await axios.get('http://localhost:7000/api/evaluatee/form-data', {
          headers: { Authorization: `Bearer ${this.token}` },
          params: { period_id: this.currentPeriodId }
        });
        this.evaluationData = response.data;
        this.processEvaluationData();
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        this.loading = false;
      }
    },

    processEvaluationData() {
      this.evaluationData.forEach(topic => {
        topic.indicators.forEach(ind => {
          ind.tempFile = null;
          if (ind.allowed_evidence && ind.allowed_evidence.length === 1) {
            ind.selectedEvidenceType = ind.allowed_evidence[0].id;
          } else {
            ind.selectedEvidenceType = null;
          }
        });
      });
    },

    // --- ส่วนจัดการอัปโหลดไฟล์พร้อมเช็คขนาดและแจ้งเตือน ---
    async handleFileUpload(indicator) {
      const file = Array.isArray(indicator.tempFile) ? indicator.tempFile[0] : indicator.tempFile;
      if (!file) return;

      // 1. ตรวจสอบขนาดไฟล์ไม่เกิน 10MB
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.showNotify(`ไฟล์ใหญ่เกินกำหนด! (อนุญาตไม่เกิน 10MB)`, 'error');
        indicator.tempFile = null;
        return;
      }

      // 2. ตรวจสอบนามสกุลไฟล์ต้องห้าม
      const fileName = file.name.toLowerCase();
      const isForbidden = this.forbiddenExtensions.some(ext => fileName.endsWith(ext));
      if (isForbidden) {
        this.showNotify(`ไม่อนุญาตให้อัปโหลดไฟล์นามสกุลนี้เพื่อความปลอดภัย`, 'error');
        indicator.tempFile = null;
        return;
      }

      // 3. ตรวจสอบการเลือกประเภทหลักฐาน
      if (!indicator.selectedEvidenceType) {
        this.showNotify('กรุณาเลือกประเภทหลักฐานก่อนกดอัปโหลด', 'error');
        return;
      }

      this.uploadingId = indicator.id;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('period_id', this.currentPeriodId);
      formData.append('evaluatee_id', this.currentUser.id);
      formData.append('indicator_id', indicator.id);
      formData.append('evidence_type_id', indicator.selectedEvidenceType);

      try {
        const res = await axios.post('http://localhost:7000/api/upload/file', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${this.token}`
          }
        });

        if (!indicator.uploaded_files) indicator.uploaded_files = [];
        indicator.uploaded_files.push({
          id: res.data.attachment_id || res.data.id || res.data.insertId,
          file_name: file.name
        });
        
        this.showNotify('อัปโหลดไฟล์สำเร็จแล้ว');
        indicator.tempFile = null;
      } catch (error) {
        const msg = error.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปโหลด';
        this.showNotify('อัปโหลดล้มเหลว: ' + msg, 'error');
      } finally {
        this.uploadingId = null;
      }
    },

    async deleteFile(fileId, indicator) {
      if (!confirm('ต้องการลบไฟล์นี้ใช่ไหม?')) return;
      try {
        await axios.delete(`http://localhost:7000/api/upload/file/${fileId}`, {
          headers: { Authorization: `Bearer ${this.token}` }
        });
        indicator.uploaded_files = indicator.uploaded_files.filter(f => f.id !== fileId);
        this.showNotify('ลบไฟล์เรียบร้อยแล้ว');
      } catch (error) {
        this.showNotify('ลบไฟล์ไม่สำเร็จ', 'error');
      }
    }
  }
};
</script>

<style scoped>
.workspace-bg {
  background: linear-gradient(135deg, #f9fbff, #eef5ff);
}
.header-card {
  background: #ffffff;
  border: 1px solid #e3f2fd;
}
.user-card {
  background: #f8fafc;
  border-radius: 12px;
}
.topic-card {
  background: #ffffff;
  border: 1px solid #e3f2fd;
  box-shadow: 0 10px 24px rgba(33, 150, 243, .06);
}
.indicator-card {
  background: #ffffff;
  border: 1px dashed #e0e0e0;
  border-radius: 12px;
  transition: all 0.2s ease;
}
.indicator-card:hover {
  background: #fdfdfd;
  border-color: #bbdefb;
}
.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>