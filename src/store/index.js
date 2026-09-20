import Vue from 'vue';
import Vuex from 'vuex';
import $mConstDataConfig from '@/config/constData.config';
import $mSettingConfig from '@/config/setting.config';

Vue.use(Vuex);
const ACCESSTOKEN = uni.getStorageSync('accessToken') || '';
const THEMECOLOR = uni.getStorageSync('themeColor');

const store = new Vuex.Store({
	state: {
		// 用户token
		accessToken: ACCESSTOKEN,
		// 用户信息
		userInfo: null,
		// 网络状态，用于下载提醒
		networkState: 'unknown',
		themeColor: THEMECOLOR,
		patientInfo: {},
        scanCode: '',
        cachePatientsList: [],
        supply: null,
        taskStateMap: null,
        employees: null,
        workflows: null,
        taskList: []
	},
	getters: {

		// 全局配置
		themeColor: state => {
			let theme = state.themeColor;
			if (!theme) {
				theme = $mConstDataConfig.themeList.filter((item) => item.name === ($mSettingConfig.styleType || 'rf'))[0];
			}
			return theme;
		},

		// 获取网络状态
		networkStatus: state => {
			return state.networkState;
		},
		// 判断用户是否登录
		hasLogin: state => {
			return !!state.accessToken;
		},
        scanCode: state => {
			return state.scanCode;
		},

        patientInfo: state=>{
            return state.patientInfo
        },

        userInfo : state =>{
            return state.userInfo
        },

        cachePatientsList: state =>{
            return state.cachePatientsList
        },

        supply: state=>{
            return state.supply
        },

        workflows: state=>{
            return state.workflows
        },

        taskList: state=>{
            return state.taskList
        }
	},
	mutations: {
		login(state, provider) {
			state.accessToken = provider.token;
			state.userInfo = provider;
			uni.setStorageSync('accessToken', provider.token);
			uni.setStorageSync('userInfo', provider);
		},
		logout(state) {
			state.accessToken = '';
			state.userInfo = null;
			uni.removeStorageSync('accessToken');
			uni.removeStorageSync('userInfo');
            state.cachePatientsList =[]
		},


		setNetworkState(state, provider) {
			state.networkState = provider;
		},


		setThemeColor(state, val) {
			state.themeColor = val;
			uni.setStorageSync('themeColor', val);
		},
        
		setPatientInfo(state, patientInfo){
           
           state.patientInfo = patientInfo;
		},

        setPatientList(state, patientList){
           state.cachePatientsList = patientList;
		},
        setScanCode(state, code){
            state.scanCode = code
        },
        
        setSupply(state, supply){
            const supplyMap = new Map()
            supply.forEach(item=>{
                supplyMap.set(item.code, item.name)
            })
            state.supply = supplyMap
        },
        setTaskState(state, taskState) {
            const map = new Map()
            taskState.forEach(item=>{
                map.set(item.id, item)
            })
            state.taskStateMap = map
        },
   
        setEmployees(state, employees) {
            const userMap = new Map()
            employees.forEach(item=>{
                userMap.set(item.id, item)
            })
            state.employees = userMap
        },

        setWorkflows(state, data) {
            const map = new Map()
            data.forEach(item=>{
                map.set(item.id, item.steps)
            })
            state.workflows = map
        },

        addTaskList(state, data) {
            if(data.type=='samePatient'){
                if(state.taskList[0]){
                    state.taskList = [{
                        patientInfo: data.patientInfo,
                        task: [...state.taskList[0].task, data.task]
                    }]
                }else {
                    state.taskList = [{
                        patientInfo: data.patientInfo,
                        task: [data.task]
                    }]
                }
            }else {
                const isExisted = false
                const result = []
                state.taskList.forEach(item=>{
                    if(item.patientInfo.PatientId==data.patientInfo.PatientId){
                        isExisted = true
                        result.push({
                            patientInfo: data.patientInfo,
                            task: [...item.task, data.task]
                        })
                    }else {
                        result.push(item)
                    }
                })

                if(!isExisted){
                    result.push({
                        patientInfo: data.patientInfo,
                        task: [data.task]
                    })
                }

                state.taskList  = result
            }
        },

        clearTaskList(state) {
            state.taskList = []
        }
	},
	actions: {
		networkStateChange({ commit }, info) {
			commit('setNetworkState', info);
		},
	}
});

export default store;
