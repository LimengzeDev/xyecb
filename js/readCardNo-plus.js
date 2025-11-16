var plus = window.plus || parent.window.plus || parent.parent.window.plus;
if(plus) {
	RedCardNo();
} else {
	document.addEventListener("plusready", function() {
		RedCardNo();
	})
}

function RedCardNo(){
	var B =plus.bridge;
	var _serialport="serialportplus";
	var serialport={
		ReadCardNo_plus : function (successCallback,errorCallback)
		{
		    var success = typeof successCallback !== 'function' ? null : function(args)
		    {
		    	successCallback(args);
		    },
		    fail = typeof errorCallback !== 'function' ? null : function(code)
		    {
		    	errorCallback(code);
		    };
		    callbackID = B.callbackId(success, fail);
		    return B.exec(_serialport, "ReadCardNo_plus", [callbackID]);
		}
	}
	plus.serialport=serialport;
}
