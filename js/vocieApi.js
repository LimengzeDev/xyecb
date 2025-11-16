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
	var _vocieApi = "vocieApi";
	var vocieApi = {
		getVocieContent: function(Argus, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_vocieApi, "getVocieContent", [callbackID, Argus]);
		}
	}
	plus.vocieApi = vocieApi;
}
