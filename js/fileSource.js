var plus = window.plus || parent.window.plus || parent.parent.window.plus;

if (plus) {
	getFileSourceHelper();
} else {
	document.addEventListener("plusready", function() {
		getFileSourceHelper();
	})
}

function getFileSourceHelper() {
	var B = plus.bridge;
	var _fileSource = "fileSource";
	var fileSource = {
		downloadFile: function(url, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_fileSource, "downloadFile", [callbackID, url]);
		},
		startUsbListen: function(successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_fileSource, "startUsbListen", [callbackID]);
		},
		deleteFileSource: function(filepath) {
			return B.exec(_fileSource, "deleteFileSource", [filepath]);
		}
	}
	plus.fileSource = fileSource;
}