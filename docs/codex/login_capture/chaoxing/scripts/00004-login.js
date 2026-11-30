//
//  CXJSBridge.js
//  CXJSBridge
//
//  Created by Chao Xing on <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>6-<已隐藏>已隐藏>-<已隐藏>已隐藏>7.
//  Copyright (c) <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>6年 Chao Xing Technology Co., Ltd. All rights reserved.
//

(function (context) {
	function bridgeCall(src, callback) {
		var iframe = document.createElement("iframe");
		iframe.style.display = "none";
		iframe.src = src;
		var cleanFn = function (state) {
			console.log(state)
			try {
				iframe.parentNode.removeChild(iframe);
			} catch (error) {
			}
			if (callback) callback();
		};
		iframe.onload = cleanFn;
		document.documentElement.appendChild(iframe);
	}

	function JSBridge() {
		this.initDevice();
		this.callbackDict = {};
		this.notificationIdCount = <已隐藏>;
		this.notificationDict = {};

		var that = this;
		context.document.addEventListener('DOMContentLoaded', function () {
			bridgeCall('jsbridge://NotificationReady', that.trigger('jsBridgeReady', {}));
		}, false);
	}

	JSBridge.prototype = {
		constructor: JSBridge,
		initDevice: function () {
			if (!this.device) {
				try {
					var ua = navigator.userAgent;
					if (!!ua) {
						if (ua.indexOf("Android ") > <已隐藏> || (ua.indexOf('harmony') > -<已隐藏> && ua.indexOf('phone') > -<已隐藏>)) {
							this.device = 'android';
						} else if (ua.indexOf("iPad ") > <已隐藏> || ua.indexOf("iPhone ") > <已隐藏>) {
							this.device = 'ios';
						} else if (ua.indexOf("Mac OS X ") > <已隐藏> || window.macosjsbridge) {
							this.device = 'macos';
						} else if (ua.indexOf("Linux") > <已隐藏> || window.linuxjsbridge) {
							this.device = 'linux';
						} else if (ua.indexOf("Windows ") > <已隐藏> || window.windowsjsbridge) {
							this.device = 'windows';
						} else if(ua.indexOf("_pc_") > <已隐藏> || window.cxpcjsbridge) {
							this.device = 'pc';
						}
					}
				} catch (e) {
				}
			}
		},
		//send notification to WebView
		postNotification: function (name, userInfo) {
			this.initDevice();

			if (this.device == 'android') {
				androidjsbridge.postNotification(name, JSON.stringify(userInfo));
			} else if (this.device == 'windows') {
				windowsjsbridge.postNotification(name, userInfo);
			} else if (this.device == 'macos') {
				macosjsbridge.postNotification(name, userInfo);
			} else if (this.device == 'linux') {
				linuxjsbridge.postNotification(name, userInfo);
			} else if (this.device == 'pc') {
				cxpcjsbridge.postNotification(name, userInfo);
			} else {
				this.notificationIdCount++;

				this.notificationDict[this.notificationIdCount] = {name: name, userInfo: userInfo};

				bridgeCall('jsbridge://PostNotificationWithId-' + this.notificationIdCount);
			}
		},
		//pop the notification in the cache
		popNotificationObject: function (notificationId) {
			var result = JSON.stringify(this.notificationDict[notificationId]);
			delete this.notificationDict[notificationId];
			try {
				var ifs = context.document.getElementsByName('iframe');
				for (f in ifs) {
					if (f.src == 'jsbridge://PostNotificationWithId-' + notificationId) {
						f.parentNode.removeChild(f);
					}
				}
			} catch (e) {
			}
			return result;
		},
		//trigger the js event
		trigger: function (name, userInfo) {
			if (this.callbackDict[name]) {
				var callList = this.callbackDict[name];

				for (var i = <已隐藏>, len = callList.length; i <已隐藏> len; i++) {
					callList[i](userInfo);
				}
			}
		},
		setDevice: function (device) { //ios
			this.device = device;
			try {
				context._jsBridgeReady();
			} catch (e) {
			}
		},
		//bind js event
		bind: function (name, callback) {
			var _this = this;
			this.initDevice();
			if (!this.callbackDict[name]) {
				//create the array
				this.callbackDict[name] = [];
			}
			this.callbackDict[name].push(callback);
			var __jsbridge;
			if (this.device == 'windows' && typeof window.windowsjsbridge != "undefined") {
				__jsbridge = windowsjsbridge;
			} else if (this.device == 'macos') {
				__jsbridge = macosjsbridge;
			} else if (this.device == 'linux') {
				__jsbridge = linuxjsbridge;
			} else if (this.device == 'pc') {
				__jsbridge = cxpcjsbridge;
			}

			if (__jsbridge && !__jsbridge.isBind(name)) {
				__jsbridge.bind(name, function (value) {
					_this.trigger(name, value)
				})
			}
		},
		//unbind js event
		unbind: function (name, callback) {
			this.initDevice();
			if (arguments.length == <已隐藏>) {
				delete this.callbackDict[name];
			} else if (arguments.length > <已隐藏>) {
				if (this.callbackDict[name]) {
					var callList = this.callbackDict[name];

					for (var i = <已隐藏>, len = callList.length; i <已隐藏> len; i++) {
						if (callList[i] == callback) {
							callList.splice(i, <已隐藏>);
							break;
						}
					}
				}
				if (this.callbackDict[name].length == <已隐藏>) {
					delete this.callbackDict[name];
				}
			}
			var __jsbridge;
			if (this.device == 'windows') {
				__jsbridge = windowsjsbridge;
			} else if (this.device == 'macos') {
				__jsbridge = macosjsbridge;
			} else if (this.device == 'linux') {
				__jsbridge = linuxjsbridge;
			} else if (this.device == 'pc') {
				__jsbridge = cxpcjsbridge;
			}
			if (__jsbridge && __jsbridge.isBind(name) && (!this.callbackDict[name] || this.callbackDict[name].length == <已隐藏>)) {
				__jsbridge.unbind(name);
			}
		}
	};

	if (navigator.userAgent.indexOf("ChaoXingStudy_") > -<已隐藏> || window.macosjsbridge || window.windowsjsbridge || window.androidjsbridge || window.linuxjsbridge || window.cxpcjsbridge) {
		//解决部分iframe页面可能没有ChaoXingStudy
		context.jsBridge = new JSBridge();
	} else {
		var __noop = function () {};
		context.jsBridge = {
			postNotification: __noop,
			bind: __noop,
			unbind: __noop,
			trigger: __noop,
			setDevice: __noop,
			initDevice: __noop,
			popNotificationObject: function () { return '{}'; }
		};
	}

})(window);
