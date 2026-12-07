<template>
    <view class="container">
        <view v-if='!isInvolving'>
            <view>
                <!-- <view>排药操作: {{ this.scanCode}}</view> -->
                <view class="header-text">
                    <uni-steps :options="stepList" :active="stepList.findIndex(item=>item.title==currentStep)" />
                </view>
                <scroll-view scroll-y="true" style="height: 76vh;">
                    <view v-for="(item, index) in this.taskList" :key="item.patientInfo.PatientId">
                        <uni-card :is-shadow="true" style="margin: 15px 8px; padding:0px" :class="'bg-' + themeColor.name">
                            <view class="" >
                                <text class="item rf-bolder">{{ item.patientInfo.BedNo }}床 |</text>
                                <text class="item rf-bolder">{{ item.patientInfo.Name }}</text>
                                <!-- <text class="item rf-bolder">{{ item.patientInfo.BedNo }}床 |</text> -->
                                <!-- <text class="item">{{ item.patientInfo.PhysiSexName }} |</text>
                                <text class="item">{{ getAgeByBirthdate(item.patientInfo.BirthDate) }} |</text>
                                <text>MRN {{ item.patientInfo.Mrn }}</text> -->
                            </view>
                        </uni-card>
                        <uni-card  v-for="(task, index) in item.task" :key="task.barcode" :title="task.barcode" :extra="task.freq + '  ' + task.plan_time.slice(5, 16).replace('T', ' ')" style="margin: 15px 8px; padding:0px">
                            <view
                                class="progress-info"
                                v-for="(item, index) in task.medicines"
                                :key="index"
                            >   
                                <text class="rf-bolder">{{ item.order_name }}</text>
                                <view>
                                    <text >{{ item.dosage }}{{ item.dosage_unit }}</text>
                                    <text style="margin-left: 10upx;">{{ item.quantity }}{{ item.unit }}</text>
                                </view>
                            </view>
                        </uni-card>
                    </view>
                </scroll-view>
            </view>
            <view class="operate-group">
                <text class="cu-warning" v-if="currentStep=='执行'">
                    该药品还未执行, 请扫描病人腕带, 核对患者并执行
                </text>
                <text v-else class="cu-load">可继续扫描或者继续排药</text>
                <button type="primary" class="confirm-button" @tap.stop="operate" v-if="currentStep" :disabled="disabled">
                    {{currentStep}}{{ "("+taskLength+')' }}
                </button>
            </view>
        </view>

        <view v-else>
            <view class="header-text">请填写巡视信息</view>
            <uni-section title="滴速 (滴/分)"  type="line" class="input-area">
                <uni-easyinput class="uni-mt-5" trim="all" v-model="inputValue1" placeholder="请输入内容" type='number'></uni-easyinput>
            </uni-section>
            <uni-section title="备注"  type="line" class="input-area">
                <uni-easyinput class="uni-mt-5" trim="all" v-model="inputValue2" placeholder="请输入内容"></uni-easyinput>
            </uni-section>
            <view class="single-line-group" >
                <button type="primary"  @tap.stop="finish"  style="width: 200upx;">
                    结束
                </button>
                <button  @tap.stop="save"  style="width: 200upx;">
                    保存滴速
                </button>
            </view>
            <!-- <uni-icons type="checkbox-filled" size="30" color=""></uni-icons> -->
        </view>

        <rfLoading isFullScreen :active="loading"></rfLoading>
    </view>
</template>

<script>
import rfLoadMore from '@/components/rf-load-more/rf-load-more';
import { mapState } from 'vuex';
import {taskUrl, getInpatientTasksById} from '@/api/login'
import logger from '@/utils/logger'

export default {
	components: {
		rfLoadMore,
	},
	data() {
		return {
           patientInfo:  null,
           loading: false,
           stepsCodeList: [],
           currentStep: '',
           inputValue1: '',
           inputValue2: '',
           isInvolving: false,
           Wristband: '',
           stepList: [],
		};
	},
    computed: {
        ...mapState(['cachePatientsList', 'scanCode','workflows', 'taskList', 'taskStateMap']),
        disabled(){
            if(this.currentStep.includes('执行')){
                if(this.patientInfo.Wristband!=this.Wristband){
                    return true
                }
            }
            return false
        },

        taskLength(){
            let len = 0
            for(let i=0; i<this.taskList.length; i++ ){
                len = len + this.taskList[i].task.length
            }
            return len
        }
    },
     
    watch: {
        scanCode: {
            async handler(newVal, oldVal){
                if(newVal) {
                    const stringCode = newVal + ''
                    if(/^WD(\d{5,6})/.test(stringCode)){
                        logger.info('scanCode by wristband', stringCode)
                        this.Wristband = stringCode.slice(2)
                        //腕带
                        if(this.taskList.length==0){
                            logger.info('scanCode by wristband, but no taskList', '请先扫描药品二维码')
                            return this.$mHelper.toast('请先扫描药品二维码');
                        } else if(this.patientInfo.Wristband!=this.Wristband) {   
                            logger.info('scanCode by wristband, but wristband mismatch', {
                                patientInfoWristband: this.patientInfo.Wristband,
                                Wristband: this.Wristband
                            });
                            this.$mHelper.toast(`腕带不是此患者`);
                        }else if( this.patientInfo.Wristband==this.Wristband){
                            if(this.currentStep=='执行'){
                                logger.info('scanCode by wristband, execute step', this.patientInfo.PatientId)
                                //首先查询是否有正在执行中的药品，有的话先结束
                                await this.getExcutingInfo(this.patientInfo.PatientId)
                                this.operate()
                            }
                        }
                    }else {
                        //瓶贴
                        logger.info('scanCode by bottleLabel', stringCode)
                        this.getInfo(stringCode)
                    }
                }
            },
            immediate: true
        }
    },

	onLoad(options) {
        this.$mStore.commit('clearTaskList'); 
        // this.getInfo('00249376672026091408001')
	},

    mounted() {
	},

	methods: {
        
        async getInfo(code){
            // this.loading = true
            const res = await this.$http.get(taskUrl + `?code=${code}`)
            if(res){
                // this.loading = false
                this.handleResponse(res)
            }
        },
        
        getStepList(stepString){
            const steps = stepString.split('->')
            return steps.map(item=>{
                return {
                    title: item=='配药'?'加药': item
                }
            })
        },

        handleResponse(res){
            if(!res.steps || res.steps.length==0){
                return this.$mHelper.toast('该药品已经执行完毕, 请勿重复操作.');
            }
            if(this.currentStep=='执行'){
                return this.$mHelper.toast('执行状态下，只能允许操作一个二维码');
            }
            if(this.patientInfo && this.patientInfo.PatientId!=res.inpatient && this.currentStep!='收药'){
                return this.$mHelper.toast('扫描的二维码不是同一个人, 请核对.');
            }

            const idList = []
            this.taskList.forEach(item=>{
                const tempList = item.task.map(el=>el.id)
                idList.push(...tempList)
            })
            if(idList.includes(res.id)){
                return this.$mHelper.toast('该药品已经在列表中');
            }

            if(!this.patientInfo && this.currentStep!='收药'){                   
                this.patientInfo = this.cachePatientsList.filter(item=> item.PatientId==res.inpatient)[0]

                if(this.patientInfo.Allergy && this.patientInfo.Allergy.length>0){
                    uni.vibrateLong({
                        success: function () {
                            this.$mHelper.toast('该患者有药品过敏记录');
                        },
                        fail: function (err) {
                            console.log('震动失败', err);
                        }
                    });
                }
            }

            if(this.currentStep=='收药'){
                logger.info('收药操作 by inpatient', res.inpatient)
                this.patientInfo = this.cachePatientsList.filter(item=> item.PatientId==res.inpatient)[0]
            }

            if(!this.currentStep){
                this.stepsCodeList=res.steps.map(item=>item.code)
                this.currentStep = res.steps[0].name
                uni.setNavigationBarTitle({
                    title: this.currentStep 
                });
                this.isInvolving = this.currentStep=='结束'
            }else {
                let isSameStep = this.currentStep == res.steps[0].name
                if(!isSameStep){
                    logger.warn('扫描的二维码不是同一个步骤', this.taskStateMap.get(res.state).name);
                    return this.$mHelper.toast(`状态: ${this.taskStateMap.get(res.state).name}, 不能进行此操作`);
                }
            }
            
            const data = {
                patientInfo: this.patientInfo,
                type: this.currentStep=='收药'? 'diffPatient': 'samePatient',
                task: res
            }

            this.$mStore.commit('addTaskList', data);
            this.stepList = this.getStepList( this.workflows.get(res.workflow))
        },

        getAgeByBirthdate(birthDate){
            if(birthDate){
                const today = new Date()
                return today.getFullYear() - Number(birthDate.slice(0,4))
            }else {
                return ''
            }
        },
        
        handleSumbitSuccess(){
            if(this.currentStep=='执行' && this.stepList.includes('结束')) this.isInvolving = true
            this.reset()
        },

        reset(){
            this.$mStore.commit('clearTaskList'); 
            this.Wristband = ''
            this.patientInfo=null
            this.stepsCodeList=[]
            this.loading = false
            this.stepList=[]
            this.currentStep = ''
        },

        operate(){
            this.loading = true
            const allTaskList = this.taskList.map(item=>item.task).flat()
            logger.info('operate by allTaskList', allTaskList)
            const requestList = allTaskList.map(task=>this.$http.post(taskUrl + `/${task.id}/${this.stepsCodeList[0]}`))
            logger.info('operate by requestList', requestList)
            Promise.all(requestList).then(res=>{
                logger.info('operate success', res)
                this.$mHelper.toast(`${this.currentStep}成功`);
                this.handleSumbitSuccess()
            }).catch((err)=>{
                logger.error('operate error', err)
                this.$mHelper.toast(err);
                this.loading = false
            })
        },

        async finish(){
            this.loading = true
            logger.info('拔针完成操作 by taskList id', this.taskList[0].task[0].id)
            const res = await this.$http.post(taskUrl + `/${this.taskList[0].task[0].id}/finish`).catch(err=>{
                logger.error('拔针完成 error', err)
                this.loading = false
            })
            if(res){
                logger.info('拔针完成 success', res)
                this.$mHelper.toast('拔针完成');
                this.reset()
                this.isInvolving = false
            }
        },
        
        async save(){
            this.loading = true
            const res = await this.$http.post(taskUrl + `/${this.taskList[0].task[0].id}/inspect`,{
                drop_per_min: this.inputValue1,
                remark: this.inputValue2
            })
            if(res){
                logger.info('保存成功', res)
                this.$mHelper.toast('保存成功');
                this.loading = false
            }
        },

        async getExcutingInfo(inpatient){
            logger.info('getExcutingInfo by inpatient', inpatient)
            const res = await this.$http.get(getInpatientTasksById(inpatient)+ '?active=true')
            logger.info('getExcutingInfo result', res)
            const filterItem = res.filter(item=>item.state==51)
            if(filterItem.length > 0){
                const id = filterItem[0].id
                logger.info('automate finish by id', id)
                await this.$http.post(taskUrl + `/${id}/finish`).then(res=>{
                    logger.info('automate finish success', res)
                }).catch(err=>{
                    logger.error('automate finish error', err)
                })
            }
        }
	}
};
</script>
<style lang="scss">

page {
    background: white;
    height: 100%;
}

.tip-text {
    color: grey;
}
.header-text {
    text-align: center;
    padding: 20upx 10upx;
}

.progress-info,
.drug-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.container {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 98%;
}
.operate-group {
    text-align: center;
}

.isCurrentStep {
    color: #007aff;
    font-weight: bolder;
}

.single-line-group {
    display: flex;
    flex-direction: row;
    margin-top: 30upx;
}
.input-area {
    padding: 20upx 20upx;
}
.cu-warning {
    color: #007aff;
}
</style>