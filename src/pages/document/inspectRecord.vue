<template>
    <view>
        <view>
            <uni-section title="日期" type="line">
                <view class="uni-px-5 uni-pb-5">
                    <uni-datetime-picker type="date" :clear-icon="false" v-model="single" @maskClick="maskClick" />
                </view>
            </uni-section>
            <uni-section title="时间"  type="line">
                <view class="uni-list-cell-db">
                    <picker @change="bindPickerChange" :value="index" :range="timePeriodOptions">
                        <view class="uni-input">{{timePeriodOptions[index]}}</view>
                    </picker>
                </view>
            </uni-section>
            <uni-section title="病情"  type="line">
                <uni-data-checkbox v-model="diseaseOption" :localdata="inspectDiseaseOptionList" class="check-list-item"/>
            </uni-section>
            
            <!--加载动画-->
            <!-- <rfLoading isFullScreen :active="loading"></rfLoading> -->
            <!-- 规格-模态层弹窗 -->
        </view>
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
import uniDataCheckbox from '@dcloudio/uni-ui/lib/uni-data-checkbox/uni-data-checkbox.vue'
import {inspectTimeperiodOptionList, inspectDiseaseOptionList} from './options.js'
export default {
	components: {
uniDataCheckbox,
uniSection,
uniDataSelect,
	},
	data() {
		return {
			single: '',
            index: 0,
            timePeriodOptions: inspectTimeperiodOptionList.map(item=>item.title),
            diseaseOption: '',
            inspectDiseaseOptionList: inspectDiseaseOptionList
		};
	},
	computed: {
	},
	filters: {

	},
	// 每次页面显示 执行该方法
	onLoad(options) {

	},
	methods: {
        maskClick(e){
            console.log('maskClick事件:', e);
        },

        bindPickerChange: function(e) {
            console.log('picker发送选择改变,携带值为', e.detail.value)
            this.index = e.detail.value
        },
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
