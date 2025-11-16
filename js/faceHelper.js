var plus = window.plus || parent.window.plus || parent.parent.window.plus;
var lstface = new Array();
if (plus) {
	getFaceHelper();
} else {
	document.addEventListener("plusready", function() {
		getFaceHelper();
	})
}
setTimeout(getFaceHelper, 5000);

function getFaceHelper() {
	if (!plus || !plus.bridge) {
		console.log('plus.bridge not available');
		return;
	}
	var B = plus.bridge;
	var serviceName = "faceHelper";
	var faceHelper = {
		syncData: function(columnId, serialNo, domainUrl, placeId) {
			return B.exec(serviceName, "syncData", [columnId, serialNo, domainUrl, placeId]);
		},
		reissueFaceInfo: function(columnId, serialNo, domainUrl, versionId) {
			return B.exec(serviceName, "reissueFaceInfo", [columnId, serialNo, domainUrl, versionId]);
		},
		updateFaceList: function(Argus1, Argus2, Argus3) {
			return B.exec(serviceName, "updateFaceList", [Argus1, Argus2, Argus3]);
		},
		FaceLogin: function(Argus1, Argus2, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(serviceName, "FaceLogin", [callbackID, Argus1, Argus2]);
		},
		FaceRecognition: function(_url, _placeID, _attenType, _classId, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(serviceName, "FaceRecognition", [callbackID, _url, _placeID, _attenType, _classId]);
		},
		FaceRecognitionExtend: function(_url, _placeID, _attenType, _classId, _serialNo, successCallback,
			errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(serviceName, "FaceRecognitionExtend", [callbackID, _url, _placeID, _attenType,
				_classId,
				_serialNo
			]);
		},
		StopFaceRecognition: function(Argus) {
			return B.exec(serviceName, "StopFaceRecognition", [""]);
		},
		deleteLocalFaceInfo: function(Argus) {
			return B.exec(serviceName, "deleteLocalFaceInfo", [""]);
		}
	}
	plus.faceHelper = faceHelper;
}