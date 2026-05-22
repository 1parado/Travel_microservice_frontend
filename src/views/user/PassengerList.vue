<template>
  <section class="theme-page passenger-list-container">
    <div class="passenger-header">
      <div>
        <p class="eyebrow">Passengers</p>
        <h1>&#24120;&#29992;&#20056;&#23458;</h1>
        <span>&#31649;&#29702;&#20986;&#34892;&#20154;&#20449;&#24687;&#65292;&#19979;&#21333;&#26102;&#21487;&#24555;&#36895;&#36873;&#25321;</span>
      </div>
      <el-button type="primary" round class="add-button" @click="showAddDialog">
        &#26032;&#22686;&#20056;&#23458;
      </el-button>
    </div>

    <div class="passenger-table-card">
      <el-table :data="passengers" v-loading="loading" empty-text="&#26242;&#26080;&#24120;&#29992;&#20056;&#23458;">
        <el-table-column prop="name" label="&#22995;&#21517;" min-width="130">
          <template #default="{ row }">
            <strong class="name-text">{{ row.name }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="&#31867;&#22411;" min-width="110">
          <template #default="{ row }">
            <el-tag :type="getPassengerTypeTag(row.type)" round>{{ passengerTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="idCard" label="&#35777;&#20214;&#21495;&#30721;" min-width="220">
          <template #default="{ row }">
            <span class="id-card-text">{{ row.idCard }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="&#25163;&#26426;&#21495;" min-width="150" />
        <el-table-column label="&#40664;&#35748;" min-width="100">
          <template #default="{ row }">
            <el-tag v-if="row.isDefault" type="success" size="small" round>&#40664;&#35748;</el-tag>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="&#25805;&#20316;" width="260" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button link type="primary" @click="editPassenger(row)">&#32534;&#36753;</el-button>
              <el-button link type="danger" @click="removePassenger(row)">&#21024;&#38500;</el-button>
              <el-button link type="success" v-if="!row.isDefault" @click="setAsDefault(row)">&#35774;&#20026;&#40664;&#35748;</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '&#32534;&#36753;&#20056;&#23458;' : '&#26032;&#22686;&#20056;&#23458;'" width="520px" class="passenger-dialog">
      <el-form :model="form" label-width="100px" :rules="rules" ref="formRef">
        <el-form-item label="&#22995;&#21517;" prop="name">
          <el-input v-model="form.name" placeholder="&#35831;&#36755;&#20837;&#22995;&#21517;" />
        </el-form-item>
        <el-form-item label="&#35777;&#20214;&#21495;&#30721;" prop="idCard">
          <el-input v-model="form.idCard" placeholder="&#35831;&#36755;&#20837;&#35777;&#20214;&#21495;&#30721;" />
        </el-form-item>
        <el-form-item label="&#20056;&#23458;&#31867;&#22411;" prop="type">
          <el-select v-model="form.type" placeholder="&#35831;&#36873;&#25321;&#31867;&#22411;" style="width: 100%">
            <el-option label="&#25104;&#20154;" value="ADULT" />
            <el-option label="&#20799;&#31461;" value="CHILD" />
            <el-option label="&#23398;&#29983;" value="STUDENT" />
          </el-select>
        </el-form-item>
        <el-form-item label="&#25163;&#26426;&#21495;" prop="phone">
          <el-input v-model="form.phone" placeholder="&#35831;&#36755;&#20837;&#25163;&#26426;&#21495;" />
        </el-form-item>
        <el-form-item label="&#35774;&#20026;&#40664;&#35748;">
          <el-switch v-model="form.isDefault" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">&#21462;&#28040;</el-button>
          <el-button type="primary" @click="submitForm">&#30830;&#35748;</el-button>
        </span>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPassengers, addPassenger, updatePassenger, deletePassenger, setDefaultPassenger, type Passenger, type PassengerRequest } from '../../api/passenger'

const passengers = ref<Passenger[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const currentId = ref<number | null>(null)

const form = reactive<PassengerRequest>({
  name: '',
  idCard: '',
  type: 'ADULT',
  phone: '',
  isDefault: false
})

const rules = {
  name: [{ required: true, message: '\u8bf7\u8f93\u5165\u59d3\u540d', trigger: 'blur' }],
  idCard: [{ required: true, message: '\u8bf7\u8f93\u5165\u8bc1\u4ef6\u53f7\u7801', trigger: 'blur' }],
  type: [{ required: true, message: '\u8bf7\u9009\u62e9\u7c7b\u578b', trigger: 'change' }]
}

const typeMap: Record<string, string> = {
  ADULT: '\u6210\u4eba',
  CHILD: '\u513f\u7ae5',
  STUDENT: '\u5b66\u751f'
}

onMounted(() => {
  loadPassengers()
})

async function loadPassengers() {
  loading.value = true
  try {
    const res = await getPassengers()
    passengers.value = res.data.data
  } catch (error) {
    ElMessage.error('\u52a0\u8f7d\u4e58\u5ba2\u5217\u8868\u5931\u8d25')
  } finally {
    loading.value = false
  }
}

function passengerTypeText(type: string) {
  return typeMap[type] || type || '-'
}

function getPassengerTypeTag(type: string) {
  switch (type) {
    case 'ADULT': return 'primary'
    case 'CHILD': return 'success'
    case 'STUDENT': return 'warning'
    default: return 'info'
  }
}

function showAddDialog() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function editPassenger(row: Passenger) {
  isEdit.value = true
  currentId.value = row.id
  form.name = row.name
  form.idCard = row.idCard
  form.type = row.type
  form.phone = row.phone
  form.isDefault = row.isDefault
  dialogVisible.value = true
}

function resetForm() {
  form.name = ''
  form.idCard = ''
  form.type = 'ADULT'
  form.phone = ''
  form.isDefault = false
  currentId.value = null
}

async function submitForm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (isEdit.value && currentId.value) {
          await updatePassenger(currentId.value, form)
          ElMessage.success('\u66f4\u65b0\u6210\u529f')
        } else {
          await addPassenger(form)
          ElMessage.success('\u6dfb\u52a0\u6210\u529f')
        }
        dialogVisible.value = false
        loadPassengers()
      } catch (error) {
        ElMessage.error('\u64cd\u4f5c\u5931\u8d25')
      }
    }
  })
}

async function removePassenger(row: Passenger) {
  try {
    await ElMessageBox.confirm('\u786e\u8ba4\u5220\u9664\u8be5\u4e58\u5ba2\u5417\uff1f', '\u63d0\u793a', { type: 'warning' })
    await deletePassenger(row.id)
    ElMessage.success('\u5220\u9664\u6210\u529f')
    loadPassengers()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('\u5220\u9664\u5931\u8d25')
  }
}

async function setAsDefault(row: Passenger) {
  try {
    await setDefaultPassenger(row.id)
    ElMessage.success('\u8bbe\u7f6e\u6210\u529f')
    loadPassengers()
  } catch (error) {
    ElMessage.error('\u8bbe\u7f6e\u5931\u8d25')
  }
}
</script>

<style scoped>
.passenger-list-container {
  padding-top: 34px;
}

.passenger-header {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px;
  max-width: 1120px;
  margin: 0 auto 22px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #1677ff;
  font-size: 13px;
  font-weight: 950;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.passenger-header h1 {
  margin: 0;
  color: #1d2b46;
  font-size: 36px;
  font-weight: 950;
  letter-spacing: -0.05em;
}

.passenger-header span {
  display: block;
  margin-top: 8px;
  color: #718096;
  font-weight: 700;
}

.add-button {
  min-width: 128px;
}

.passenger-table-card {
  max-width: 1120px;
  margin: 0 auto;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 24px 70px rgba(91, 125, 171, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.86);
  overflow: hidden;
  backdrop-filter: blur(24px) saturate(150%);
}

.passenger-table-card :deep(.el-table) {
  width: 100%;
  border-radius: 28px;
  background: transparent;
  --el-table-header-bg-color: rgba(248, 251, 255, 0.92);
  --el-table-tr-bg-color: transparent;
  --el-table-row-hover-bg-color: rgba(235, 244, 255, 0.72);
  --el-table-border-color: rgba(121, 139, 165, 0.12);
}

.passenger-table-card :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.passenger-table-card :deep(th.el-table__cell) {
  height: 58px;
  color: #4a5870;
  font-size: 14px;
  font-weight: 900;
  background: rgba(248, 251, 255, 0.92) !important;
}

.passenger-table-card :deep(td.el-table__cell) {
  height: 66px;
  color: #526078;
  font-size: 14px;
  font-weight: 700;
  border-bottom: 1px solid rgba(121, 139, 165, 0.1);
}

.name-text {
  color: #1d2b46;
  font-size: 15px;
  font-weight: 950;
}

.id-card-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #5f6e85;
}

.muted {
  color: #a0aec0;
}

.table-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: center;
}

.table-actions :deep(.el-button) {
  margin-left: 0;
  font-weight: 900;
}

.dialog-footer {
  display: inline-flex;
  gap: 10px;
}


.table-actions :deep(.el-button.is-link) {
  min-height: auto !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  font-weight: 900;
}

.table-actions :deep(.el-button--primary.is-link) {
  color: #1677ff !important;
}

.table-actions :deep(.el-button--danger.is-link) {
  color: #ef4444 !important;
}

.table-actions :deep(.el-button--success.is-link) {
  color: #22c55e !important;
}

.table-actions :deep(.el-button.is-link:hover) {
  opacity: 0.78;
  text-decoration: underline;
}

@media (max-width: 720px) {
  .passenger-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .passenger-header h1 {
    font-size: 30px;
  }
}
</style>
