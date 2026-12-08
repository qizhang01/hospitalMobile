<template>
	<view>
		<view class="example">
			<!-- 基础用法，不包含校验规则 -->
			<uni-forms ref="baseForm" :modelValue="baseFormData" :rules="rules" class="heart-electricity">
				<uni-forms-item label="血压mmHg" required>
					<uni-easyinput v-model="baseFormData.bloodPressure" type="number" placeholder="请输入血压" />
				</uni-forms-item>
				<uni-forms-item label="心率(次/分)" required>
					<uni-easyinput v-model="baseFormData.heartRate" type="number" placeholder="请输入心率" />
				</uni-forms-item>
				<uni-forms-item label="呼吸(次/分)" required>
					<uni-easyinput v-model="baseFormData.breathe" type="number" placeholder="请输入呼吸次数" />
				</uni-forms-item>
				<uni-forms-item label="氧饱和度(%)" required>
					<uni-easyinput v-model="baseFormData.oxygen" type="number" placeholder="请输入氧饱和度" />
				</uni-forms-item>
				<uni-forms-item label="签名">
					<uni-easyinput v-model="baseFormData.introduction" placeholder="请输入姓名" />
				</uni-forms-item>
				<uni-forms-item label="日期时间" required>
					<uni-datetime-picker type="datetime" return-type="timestamp" v-model="baseFormData.datetimesingle"/>
				</uni-forms-item>
			</uni-forms>
		</view>
			<!--加载动画-->
			<!-- <rfLoading isFullScreen :active="loading"></rfLoading> -->
			<!-- 规格-模态层弹窗 -->
		<view class="operate-button">
			<button type="primary" class="confirm-button" @tap.stop="submit">
				提交
			</button>
		</view>
	</view>
</template>

<script>
import uniDataSelect from '@dcloudio/uni-ui/lib/uni-data-select/uni-data-select.vue'
import uniSection from '@dcloudio/uni-ui/lib/uni-section/uni-section.vue'
import uniEasyinput from '@dcloudio/uni-ui/lib/uni-easyinput/uni-easyinput.vue'
export default {
	components: {
		uniSection,
		uniDataSelect,
		uniEasyinput
	},
	data() {
		return {
			loading: false,
			// 基础表单数据
			baseFormData: {
				bloodPressure: '',
				heartRate: '',
				breathe: '',
				oxygen: '',
				introduction: '',
				datetimesingle: 1627529992399
			},

			// 校验规则
			rules: {
				bloodPressure: {
					rules: [{
						required: true,
						errorMessage: '姓名不能为空'
					}]
				},
				heartRate: {
					rules: [{
						required: true,
						errorMessage: '年龄不能为空'
					}, {
						format: 'number',
						errorMessage: '年龄只能输入数字'
					}]
				}
			},
		};
	},
	computed: {
	},
	filters: {

	},
	// 每次页面显示 执行该方法
	onLoad() {

	},
	methods: {
      	input(e) {
			console.log('输入内容：', e);
		},

		submit(){

		}
	}
};
</script>
<style lang="scss">
    page {
        background-color: $color-white;
    }
    .input-box {
		height: 60upx;
		position: relative;
		display: flex;
		align-items: center;
		margin: 10upx 20upx;

		input {
			flex: 1;
			height: 60upx;
			background-color: #f5f5f5;
			padding-left: 28upx;
			border-radius: 30upx;
			color: #888;
			font-size: 28upx;
		}
	}
	.operate-button {
        position: fixed;
        bottom: 6px;
        left: 0px;
        z-index: 100;
        width: 100%;
    }
    .uni-section {
		margin-bottom: 20upx;
	}
</style>
