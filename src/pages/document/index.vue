<template>
	<view class="rf-category">
		<!--顶部搜索导航栏-->
		<!-- <view class="input-box">
			<view class="iconfont iconzhuyedefuben"  :class="'text-'+themeColor.name" @tap.stop="toHome"></view>
			<input
				@tap.stop="toSearch"
				disabled
				:value="hotSearchDefault || '请输入关键字'"
				style="color:#888;"
				placeholder-style="color:#ccc;"
			/>
			<view class="iconfont iconsousuo2" @tap.stop="toSearch"></view>
		</view> -->
		<view>
			<text>{{ patientInfo.Name }}</text>
			<text>{{ patientInfo.BedNo }}</text>
			<text>{{ patientInfo.PhysiSexName }}</text>
		</view>
		<uni-section title="选择文书" type="line">
			<!-- <view class="uni-px-5 uni-pb-5">
				    <uni-data-select
						v-if="range.length > 0"
						v-model="value"
						:localdata="range"
						@change="change"
						:clear="false"
					></uni-data-select>
			</view> -->
			<view class="uni-list-cell">
				<view class="uni-list-cell-left">
					当前选择
				</view>
				<view class="uni-list-cell-db">
					<picker @change="bindPickerChange" :value="value" :range="documentList">
						<view class="uni-input">{{documentList[value]}}</view>
					</picker>
				</view>
			</view>
		</uni-section>
		<view
			class="category-list"
			@touchmove.stop.prevent="moveHandle"
			>
			<!--右侧子导航-->
			<scroll-view scroll-y="true">
				 <!-- <view v-if="showDocumentIndex===0">
					<inspectRecord></inspectRecord>
				 </view>
				<view v-else-if="showDocumentIndex===1">
				  <HeartElectricityRecord ></HeartElectricityRecord>
				</view>
				<view v-else-if="showCategoryIndex===2">
				  <document3 ></document3>
				</view> -->
				<!-- <inspectRecord></inspectRecord> -->
				 <HeartElectricityRecord ></HeartElectricityRecord>
			</scroll-view>
		</view>
		<!--加载动画-->
		<!-- <rfLoading isFullScreen :active="loading"></rfLoading> -->
		<!-- 规格-模态层弹窗 -->
		<view
			class="popup spec show"
			v-if="specClass === 'show'"
			@touchmove.stop.prevent="stopPrevent"
			@tap="hideSpec"
		>
			<!-- 遮罩层 -->
			<view class="mask" @tap="hideSpec"></view>
		</view>
	</view>
</template>
<script>

import rfSearchBar from '@/components/rf-search-bar';
import inspectRecord from './inspectRecord.vue';
import HeartElectricityRecord from './heartElectricityRecord.vue';
import document2 from './document2.vue';
import document3 from './document3.vue';
import { mapMutations } from 'vuex';
import {documentList} from './options.js'

export default {
	components: {
		rfSearchBar,
		inspectRecord,
		HeartElectricityRecord,
		document2,
		document3
	},
	data() {
		return {
			hotSearchDefault: '请输入关键字', // 搜索默认关键字
			value: 0,
			showDocumentIndex: 0, // 文书index
			documentList: documentList.map(item=>item.text), // 分类列表
			specClass: 'none', // 规格弹窗
			search: {},
			loading: true,
			patientInfo:{},
		};
	},
	computed: {
	},
	filters: {

	},
	// 每次页面显示 执行该方法
	onLoad(options) {
        if(options.patientInfo) {
            this.patientInfo = JSON.parse(options.patientInfo)
        }
	},
	methods: {
		hideSpec() {
			this.specClass = 'hide';
			setTimeout(() => {
				this.specClass = 'none';
			}, 250);
		},

		// 跳转至商品列表
		navTo(route) {
			this.$mRouter.push({ route });
		},
		// 数据初始化
		async initData() {
			this.search = uni.getStorageSync('search') || {};
			this.hotSearchDefault = this.search.hot_search_default || '请输入关键字';
		},

		// 分类切换显示
		showCategory(index) {
			this.showCategoryIndex = index;
		},
		// 跳转至搜索详情页
		toSearch() {
			this.$mRouter.push({
				route: `/pages/index/search/search?data=${JSON.stringify(this.search)}`
			});
		},

		change(e) {
			console.log('单选值:', e);
			console.log("value", this.value)
		},

		bindPickerChange(e) {
            this.value = e.detail.value
        },
	}
};
</script>
<style lang="scss">
page {
	background-color: $color-white;
}
.rf-category {
	background-color: $color-white;
	/*  #ifdef  APP-PLUS  */
	padding-top: calc(20upx + var(--status-bar-height));
	/*  #endif  */
	/*模块分类*/
	.category-list {
		width: 100%;
		background-color: #fff;
		display: flex;
	}
    
	.uni-list-cell {
	  	border: 1px solid rgb(229, 229, 229)
	}
	.uni-section {
		margin-bottom: 20upx;
	}
	.input-box {
		height: 60upx;
		position: relative;
		display: flex;
		align-items: center;
		margin: 10upx 20upx;
		.iconfont {
			width: 60upx;
			font-size: 48upx;
			font-weight: 500;
		}
		.iconsousuo2 {
			z-index: 999;
			display: flex;
			align-items: center;
			position: absolute;
			top: 0;
			right: 0;
			width: 60upx;
			height: 60upx;
			font-size: 34upx;
			color: #c0c0c0;
		}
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
}
</style>
