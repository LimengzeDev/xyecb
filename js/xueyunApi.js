var plus = window.plus || parent.window.plus || parent.parent.window.plus;
if (plus) {
	GetApi();
} else {
	document.addEventListener("plusready", function() {
		GetApi();
	})
}

function GetApi() {
	var B = plus.bridge;
	var _xueyunApi = "xueyunApi";
	var xueyunApi = {
		SetReboot: function(Argus) {
			return B.exec(_xueyunApi, "SetReboot", [""]);
		},
		ShutDown: function(Argus) {
			return B.exec(_xueyunApi, "ShutDown", [""]);
		},
		SetPowerOff: function(OffTime, BootTime) {
			return B.exec(_xueyunApi, "SetPowerOff", [OffTime, BootTime]);
		},
		SetLedOff: function(Argus) {
			return B.exec(_xueyunApi, "SetLedOff", [""]);
		},
		SetLedOn: function(Argus) {
			return B.exec(_xueyunApi, "SetLedOn", [""]);
		},
		BackDeskTop: function(Argus) {
			return B.exec(_xueyunApi, "BackDeskTop", [""]);
		},
		Install: function(path,packname) {
			return B.exec(_xueyunApi, "Install", [path,packname]);
		},
		clearPhoneCache: function(Argus, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_xueyunApi, "clearPhoneCache", [callbackID, Argus]);
		},
		setMode:function(mode){
			return B.exec(_xueyunApi, "setMode", [mode]);
		}
	}
	plus.xueyunApi = xueyunApi;
}
