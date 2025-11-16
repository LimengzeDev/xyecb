var plus = window.plus || parent.window.plus || parent.parent.window.plus;
if (plus) {
	RedCardNo();
} else {
	document.addEventListener("plusready", function() {
		RedCardNo();
	})
}

function RedCardNo() {
	var B = plus.bridge;
	var _serialport = "serialport";
	var serialport = {
		ReadCardNo: function(successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_serialport, "ReadCardNo", [callbackID]);
		},
		ReadCardNo_plus: function(successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_serialport, "ReadCardNo_plus", [callbackID]);
		},
		openZJ: function(userId, placeId, serialNo, machineNos, time) {
			return B.exec(_serialport, "openZJ", [userId, placeId, serialNo, machineNos, time]);
		},
		closeZJ: function(machineNos, time) {
			return B.exec(_serialport, "closeZJ", [machineNos, time]);
		}
	}
	plus.serialport = serialport;
}