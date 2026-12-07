<template>
	<view class="coupon-center">
			<view class="rf-header-screen">
				<view class="rf-screen-top">
					<view class="rf-top-item rf-icon-ml" :class="[tabIndex==0? `text-${themeColor.name} rf-bold`:'']" data-index="0" @tap="screen">
						<text>{{selectedName}}</text>
						<text class="iconfont" :class="tabIndex==0?'iconshang':'iconxia'"></text>
					</view>
					<view class="rf-top-item" :class="[tabIndex == 1?`text-${themeColor.name} rf-bold`:'']" @tap="screen" data-index="1">
						<text>{{ selectedGroupName }}</text>
						<text class="iconfont" :class="tabIndex==1?'iconshang':'iconxia'"></text>
					</view>
					<!--下拉选择列表--综合-->
					<view class="rf-dropdownlist" :class="[selectH>0?'rf-dropdownlist-show':'']" :style="{height:selectH+'upx'}">
						<view class="rf-dropdownlist-item rf-icon-middle" :class="[item.selected?'rf-bold':'']" v-for="(item,index) in dropdownList" :key="index" @tap.stop="dropdownItem" :data-index="index">
							<text class="rf-ml rf-middle">{{item.name}}</text>
							<text class="iconfont icongouxuan" :class="'text-' + themeColor.name" v-if="item.selected"></text>
						</view>
					</view>
					<view class="rf-dropdownlist-mask" :class="[selectH>0?'rf-mask-show':'']" @tap.stop="hideDropdownList"></view>
				</view>
			</view>

			<view class="sub-list valid">
				<view
					class="row"
					v-for="(item, index) in patientList"
					:key="index"
					@tap.stop="handleClick(item)"
				>
					<view class="carrier">
						<view class="title">
							<text class="cell-title rf-bolder">床位号: {{ item.BedNo }}</text>
						</view>
						<view class="term">
							<text>{{ item.Name }}</text>
							<text class="at_least">{{ item.AdmitSituation }}级</text>
							<text>
	                           {{ getAgeFromBirthDate(item.BirthDate) }}岁
							</text>
							<text>
	                            {{ item.PhysiSexName }}
							</text>
							<view>
								#{{ item.Wristband}}
							</view>
						</view>
						<view class="">
							<view class="info">
								<text>医保: {{ item.ChargeTypeName }}</text>
								<text class="at_least">医生: {{item.InhospDrName}}</text>
							</view>
							<text>入院时间: {{ getWardTime(item.AdmissionWardTime) }}</text>
							<view class="info">
								<text class="at_least">诊断: {{ item.DiagnosisName }}</text>
								<text class="at_least">住院时间{{getInhospitalDay(item.AdmissionTime)}}天</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			<rf-load-more
				:status="loadingType"
				v-if="patientList.length > 0"
			></rf-load-more>

		<rf-empty
			:info="errorInfo || '暂无患者信息'"
			v-if="patientList.length === 0 && !loading"
		></rf-empty>
		<!--页面加载动画-->
		<rfLoading isFullScreen :active="loading"></rfLoading>
	</view>
</template>

<script>

import rfLoadMore from '@/components/rf-load-more/rf-load-more';
import {selectList} from './infoList.js';
import { mapMutations , mapState,mapGetters} from 'vuex';
import {taskUrl, wardUrl} from '@/api/login'
import logger from '@/utils/logger'

export default {
	components: {
		rfLoadMore
	},

	data() {
		return {
			patientList: this.$store.state.cachePatientsList,
			loadingType: 'nomore',
			page: 1,
			loading: false,
			errorInfo: '',
			selectH: 0,
			dropdownList: [],
			selectedName: "其他筛选",
			selectedGroupName: "所有科室",
			tabIndex: 0,
			selectList,
			groupList: []
		};
	},
    
	onLoad(options) {

	},
    onShow(){
        this.initData();
    },
	// 下拉刷新
	onPullDownRefresh() {
		this.page = 1;
		this.patientList.length = 0;
	},
	// 加载更多
	onReachBottom() {
		if (this.loadingType === 'nomore') return;
		this.page++;
	},
	methods: {
		...mapMutations(['setPatientInfo']),
		// 数据初始化
		initData() {
            // this.setDepartmentList()
            this.setDepartmentList(this.patientList);
		},
		hideDropdownList() {
			this.selectH = 0
		},

		screen(e) {
			let index = parseInt(e.currentTarget.dataset.index, 10);
			if (index === 0) {
				this.dropdownList = this.selectList
			} else if (index === 1) {
				this.dropdownList = this.groupList
			} 
			this.selectH = this.dropdownList.length * 80;
			this.tabIndex = index;
		},

		dropdownItem(e) {
			let index = parseInt(e.currentTarget.dataset.index, 10);
			let arr = this.dropdownList;
			for (let i = 0; i < arr.length; i++) {
				if (i === index) {
					arr[i].selected = true;
				} else {
					arr[i].selected = false;
				}
			}
			this.dropdownList = arr;
			if(this.tabIndex===0){
				this.doctorAdviceList = arr
				this.selectedName = arr[index].name;
			}else if(this.tabIndex===1){
				this.periodList = arr
				this.selectedGroupName = arr[index].name;
                this.filter(this.selectedGroupName)
			}
			this.selectH = 0;
		},

        filter(selectedGroupName){
            const cachePatientsList=this.$store.state.cachePatientsList
            if(selectedGroupName=='所有科室'){
                this.patientList = cachePatientsList
            }else {
                this.patientList = cachePatientsList.filter(item=>{
                    return item.WardName==selectedGroupName
                })
            }
        },

	
		async getPatientList(type="", selectedValue="2901") {
			logger.info('getPatientList by wardsId',  selectedValue)
			const res = await this.$http
				.get(`${wardUrl}/${selectedValue}/inpatients`)
				
			 if(res){
				logger.info('getPatientList by wardsId', res)
				this.loading = false;
				if (type === 'refresh') {
					uni.stopPullDownRefresh();
				}
				this.loadingType = res.length === 10 ? 'more' : 'nomore';
				this.patientList = res;
			 }
		},

		navTo(route) {
			this.$mRouter.push({ route });
		},

		getAgeFromBirthDate( birthDate ){
        	//1941-11-03T00:00:00Z
			return new Date().getFullYear()- Number(birthDate.substr(0,4));
		},

		getWardTime(date){
            return date.substr(0, date.length - 4).replace("T"," ");
		},

		handleClick(item){
			this.navTo('/pages/patientInfoTab/patientDetail/index?Wristband='+ item.Wristband)	
		},

        getInhospitalDay(AdmissionTime){
            const today = new Date()
            const start = new Date(AdmissionTime.slice(0, 10))
            const diffInMs = Math.abs(today.valueOf() - start.valueOf());
            return Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
        },

        setDepartmentList(patientList){
            const result = [{
                id: 0,
                name: "所有科室",
                value: "all",
                selected: true
            }]
            const set = new Set()
            patientList.map(item=>{
                set.add(item.WardName)
            })
            Array.from(set).map((item, index)=>{
                result.push({
                    id: index +1,
                    name: item,
                    value: item,
                    selected: false
                })
            })

            this.groupList = result
        }
	}
};
</script>
<style lang="scss">
	.info {
		display: flex;
		width: 100%;
		justify-content: space-between;
	}
	.rf-dropdownlist {
		width: 100%;
		position: absolute;
		background: $color-white;
		border-bottom-left-radius: 24upx;
		border-bottom-right-radius: 24upx;
		overflow: hidden;
		box-sizing: border-box;
		padding-top: 10upx;
		padding-bottom: 26upx;
		left: 0;
		top: 88upx;
		visibility: hidden;
		transition: all 0.2s ease-in-out;
		z-index: 99;
		.icongouxuan {
			font-size: $font-lg;
			line-height: 88upx;
		}
	}
	.rf-dropdownlist-show {
		visibility: visible;
	}
	.rf-dropdownlist-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		z-index: -1;
		transition: all 0.2s ease-in-out;
		opacity: 0;
		visibility: hidden;
	}
	.rf-mask-show {
		opacity: 1;
		visibility: visible;
	}
	.rf-dropdownlist-item {
		color: #333;
		height: 70upx;
		font-size: 28upx;
		padding: 0 40upx;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.rf-header-screen {
		width: 100%;
		background: $color-white;
		position: fixed;
		// top: 45px;
		z-index: 99;
		.rf-screen-top
		{
			border: none;
			display: flex;
			align-items: center;
			justify-content: space-between;
			font-size: 28upx;
			color: #333;
			height: 88upx;
			line-height: 88upx;
			position: relative;
			background: $color-white;
		}

		.rf-top-item {
			height: 28upx;
			line-height: 28upx;
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			.iconfont {
				font-size: $font-lg + 4upx;
				font-weight: 500;
			}
		}
		.rf-bold {
			font-weight: bold;
		}

		.rf-ml {
			margin-left: 6upx;
		}

		.rf-middle {
			vertical-align: middle;
		}
	}
	.sub-list {
		padding-top: 100upx;
	}

</style>