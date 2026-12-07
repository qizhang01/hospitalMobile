<template>
	<view class="container product-list">
		<view class="rf-header-screen">
			<view class="rf-screen-top">
				<view class="rf-top-item rf-icon-ml" :class="[tabIndex==0? `text-${themeColor.name} rf-bold`:'']" data-index="0" @tap="screen">
					<text>{{selectedAdviceName}}</text>
					<text class="iconfont" :class="tabIndex==0?'iconshang':'iconxia'"></text>
				</view>
				<view class="rf-top-item" :class="[tabIndex == 1?`text-${themeColor.name} rf-bold`:'']" @tap="screen" data-index="1">
					<text>{{ selectedPeriodName }}</text>
					<text class="iconfont" :class="tabIndex==1?'iconshang':'iconxia'"></text>
				</view>
				<view class="rf-top-item" :class="[tabIndex == 2?`text-${themeColor.name} rf-bold`:'']" @tap="screen" data-index="2">
					<text>{{ selectedStatusName }}</text>
					<text class="iconfont " :class="tabIndex==2?'iconshang':'iconxia'"></text>
				</view>
				<view class="rf-top-item" :class="[tabIndex == 3?`text-${themeColor.name} rf-bold`:'']" @tap="screen" data-index="3">
					<text>{{ selectedTotalName }}</text>
					<text class="iconfont " :class="tabIndex==3?'iconshang':'iconxia'"></text>
				</view>
				<!--下拉选择列表--综合-->
				<view class="rf-dropdownlist" :class="[selectH>0?'rf-dropdownlist-show':'']" :style="{height:selectH+'upx'}">
					<view class="rf-dropdownlist-item rf-icon-middle" :class="[item.selected?'rf-bold':'']" v-for="(item,index) in dropdownList" :key="index" @tap.stop="dropdownItem" :data-index="index">
						<text class="rf-ml rf-middle">{{item.name}}</text>
						<text class="iconfont icongouxuan" :class="'text-' + themeColor.name" v-if="item.selected"></text>
					</view>
				</view>
				<view class="rf-dropdownlist-mask" :class="[selectH>0?'rf-mask-show':'']" @tap.stop="hideDropdownList"></view>
				<!--下拉选择列表--综合-->
			</view>
		</view>
		<view class="product-list-wrapper">
                <view>
                    <text class="rf-right">{{ patientInfo.BedNo }} 床</text> 
                    <text class="rf-right">{{ patientInfo.Name }}</text>
                </view>
                <view class="advice-line">
                    <block v-for="(item, index) in adviceList" :key="index">
                        <rfOriginadviceList :patientMedicineInfo="item" :isOdd="index%2==0"></rfOriginadviceList>
                    </block>
                </view>
		</view>
		<!-- <rf-load-more
			:status="loadingType"
			v-if="productList.length > 0"
		></rf-load-more> -->
		<rf-empty
			:info="errorInfo || '该分类暂无数据'"
			v-if="adviceList.length === 0 && !loading"
		></rf-empty>
		<!--页面加载动画-->
		<rfLoading isFullScreen :active="loading"></rfLoading>
	</view>
</template>
<script>
	import rfOriginadviceList from './rf-originadvice-list';
	import rfLoadMore from '@/components/rf-load-more/rf-load-more';
	import {doctorAdviceList, periodList, stopList, allOptionsList} from '@/pages/doctorTipsTab/infoList.js'
    import { mapState } from 'vuex';
    import {taskUrl, inpatientUrl} from '@/api/login'
	import logger from '@/utils/logger'

    const allSupplyCode=allOptionsList.map(item=>item.code)
	/* eslint-disable */
	export default {
        computed: mapState(['patientInfo']),
		components: {
			rfOriginadviceList,
			rfLoadMore,
		},
		filters: {
			filterTotalSales (val) {
				if (val > 10000) {
					val = `${(val / 10000).toFixed(2)}w`;
				}
				return val;
			}
		},
		data() {
			return {
			  	keyword: '',
			 	errorInfo: '',
				loadingType: 'more',
				loading: true,
				tabIndex: 0, //顶部筛选索引
				selectedAdviceName: "药品医嘱",
				selectedPeriodName: '长期',
				selectedStatusName: '未停',
				selectedTotalName: '全部',
				selectH: 0,
				dropdownList: [],
				doctorAdviceList,
				periodList,
                stopList,
                allOptionsList,
				adviceList: [],
				pageIndex: 1,
                cacheAdviceList: []
			}
		},
		onLoad(options) {
            this.getoriginAdviceList()
		},
		// 下拉刷新
		onPullDownRefresh() {
		},
		// 加载更多
		onReachBottom() {

		},
		methods: {
			hideDropdownList() {
				this.selectH = 0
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
					this.selectedAdviceName = arr[index].name;
				}else if(this.tabIndex===1){
                    this.periodList = arr
					this.selectedPeriodName = arr[index].name;
				}else if(this.tabIndex===2){
                    this.stopList = arr
					this.selectedStatusName = arr[index].name;
                }else if(this.tabIndex===3){
                    this.allOptionsList= arr
                    this.selectedTotalName = arr[index].name;
                }
                this.adviceList = this.filter(this.cacheAdviceList);
				this.selectH = 0;
			},
            
            filter(data){
				// selectedTotalName: '全部',
                let filterList = data
                if(this.selectedPeriodName=='长期'|| this.selectedPeriodName=='临时'){
                    filterList = filterList.filter(item=>item.long_once.includes(this.selectedPeriodName))
                }

                if(this.selectedStatusName=='未停'){
                    filterList = filterList.filter(item=>item.status=='在用')
                }else if(this.selectedStatusName=='已停'){
                    filterList = filterList.filter(item=>item.status=='停止')
                }else if(this.selectedStatusName=='已撤销'){
                    filterList = filterList.filter(item=>item.status!=='停止'&& item.status!=='在用')
                }

                if(this.selectedTotalName=='全部'){

                }else if(this.selectedTotalName=='其他'){
                    filterList = filterList.filter(item=>!allSupplyCode.includes(item.supply))
                }else {
                    const code = allOptionsList.filter(item=>item.name==this.selectedTotalName)[0].code
                    filterList = filterList.filter(item=>item.supply==code)
                }
                
                return filterList
            },

			screen(e) {
				let index = parseInt(e.currentTarget.dataset.index, 10);
				if (index === 0) {
					this.dropdownList = this.doctorAdviceList
				} else if (index === 1) {
					this.dropdownList = this.periodList
				} else if (index === 2) {
                    this.dropdownList = this.stopList
				} else if (index === 3) {
                    this.dropdownList = this.allOptionsList
				}
				this.selectH = this.dropdownList.length * 80;
				this.tabIndex = index;
			},

			async getoriginAdviceList(type) {
				logger.log('getoriginAdviceList by patientId', this.patientInfo.PatientId)
                const res = await this.$http
                    .get(`${inpatientUrl}/${this.patientInfo.PatientId}/orders`).catch(err=>{
						logger.error('getoriginAdviceList error', err)
						this.loading = false;
					})
                    
                if(res){
                    logger.log('getoriginAdviceList by patientId', res)
                    this.loading = false;
                    if (type === 'refresh') {
                        uni.stopPullDownRefresh();
                    }
                    this.loadingType = res.length === 10 ? 'more' : 'nomore';
                    const result = res.map(item=>{
                        return {
                            ...item,
                            dosage: item.orders[0].dosage
                        }
                    })
                    this.adviceList = this.filter(result);
                    this.cacheAdviceList = result
                }
			},
			// 跳转详情
			navTo(route) {
				this.$mRouter.push({ route });
			},


		},
	}
</script>
<style lang="scss">
	page {
		background: $page-color-base;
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
	.rf-attr-safearea {
		height: 100upx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		/*padding-bottom: env(safe-area-inset-bottom);*/
	}
	.rf-safearea-bottom {
		width: 100%;
		height: env(safe-area-inset-bottom);
	}
	.rf-attr-btnbox::before {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		left: 0;
		border-top: 1upx solid #eaeef1;
		-webkit-transform: scaleY(0.5);
		transform: scaleY(0.5);
	}

	.product-list {
		padding-bottom: env(safe-area-inset-bottom);
		/* 隐藏scroll-view滚动条*/
		::-webkit-scrollbar {
			width: 0;
			height: 0;
			color: transparent;
		}
        .product-list-wrapper{
            padding-top: 100upx;
            .rf-right{
                margin: 20upx;
                color: #0081ff;
            }
            
        }
		/*screen*/
		.rf-header-screen {
			width: 100%;
			background: $color-white;
			position: fixed;
			z-index: 99;
			.rf-screen-top,
			.rf-screen-bottom {
				border: none;
				display: flex;
				align-items: center;
				justify-content: space-between;
				font-size: 28upx;
				color: #333;
			}
			.rf-screen-top {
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
			.rf-screen-bottom {
				height: 100upx;
				padding: 0 30upx;
				box-sizing: border-box;
				font-size: 24upx;
				align-items: center;
				overflow: hidden;
			}
			.rf-bottom-text {
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}
			.rf-bottom-item {
				flex: 1;
				width: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 0 12upx;
				box-sizing: border-box;
				margin-right: 20upx;
				white-space: nowrap;
				height: 60upx;
				border-radius: 40upx;
			}
			.rf-bottom-item:last-child {
				margin-right: 0;
			}
			.rf-bold {
				font-weight: bold;
			}
			.rf-active {
				color: $base-color;
			}

			.rf-ml {
				margin-left: 6upx;
			}

			.rf-middle {
				vertical-align: middle;
			}
		}
	}


        .text-red-color:nth-child(odd) {
            color: black;
        }
    
</style>
