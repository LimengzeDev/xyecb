var plus = window.plus || parent.window.plus || parent.parent.window.plus;

if (plus) {
	WifiInit();
	// if (pageName() != "system.html") {
	// 	setTimeout(function() {
	// 		console.log("网络状态:" + plus.networkinfo.getCurrentType());
	// 		var connectionStatus = plus.networkinfo.getCurrentType();
	// 		if ( connectionStatus == 1) {
	// 			OpenWifi();
	// 		}
	// 	}, 15000);
	// }
} else {
	document.addEventListener("plusready", function() {
		WifiInit();
		// setTimeout(function() {
		// 	var connectionStatus = plus.networkinfo.getCurrentType();
		// 	    if(connectionStatus == 1){
		// 		OpenWifi();
		// 	}
		// }, 15000);
	})
}
var layer_wifi_index;

function OpenWifi() {
	plus.wifiHelper.openWifi();
	layer_wifi_index = layer.open({
		type: 2,
		closeBtn: 0,
		title: false,
		closeBtn: 2,
		content: "../wifi.html",
		area: ['1300px', '720px'],
		move: ".title",
		shadeClose: true,
		end: function() {}
	})
	document.addEventListener("netchange", function() {
		console.log("网络状态改变:" + plus.networkinfo.getCurrentType());
		if (layer_wifi_index) {
			layer.close(layer_wifi_index);
			layer_wifi_index = null;
		}
	})
}

function WifiInit() {
	var B = plus.bridge;
	var _wifiHelper = "wifiHelper";
	var wifiHelper = {
		getWifiList: function(Argus) {
			return B.execSync(_wifiHelper, "getWifiList", [""]);
		},
		openWifi: function(Argus) {
			return B.execSync(_wifiHelper, "openWifi", [""]);
		},
		disconnectWifi: function(Argus) {
			return B.execSync(_wifiHelper, "disconnectWifi", [Argus]);
		},
		connectWifiByPwd: function(Argus1, Argus2, Argus3, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_wifiHelper, "connectWifiByPwd", [callbackID, Argus1, Argus2, Argus3]);
		},
		connectWifi: function(Argus, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_wifiHelper, "connectWifi", [callbackID, Argus]);
		}
	}
	plus.wifiHelper = wifiHelper;
}