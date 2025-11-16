//检查版本号
function checkVersion(msg) {
	if (!plus) return;
	var _server = url + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	var _client = "Android";
	var _data = {
		"action": "CheckVersion",
		"appid": "ECB",
		"version": plus.runtime.version,
		"client": _client,
		"uid": getUUID(),
		"columnId": columnId
	};
	$.ajax({
		type: "get",
		url: _server,
		data: _data,
		
		dataType: "json",
		success: function(data) {
			if (data.code && data.url) {
				//更新内容html格式在alter中要转换,空格和换行
				plus.ui.confirm(data.note.replace(/<br\/>/g, "\r\n").replace(/&nbsp;/g, " "), function(
					e) {
					openFloat(data.url);
				}, "发现新版本：" + data.version, ["立即更新"]);
			} else {
				console.log("已经是最新版本");
				if (msg) {
					layer.msg("已经是最新版本");
				}
			}
		}
	});
}
// 创建悬浮窗口
var floatw = null;

function openFloat(url) {
	if (floatw) {
		return;
	} // 避免打开多个 
	floatw = plus.webview.create('../update-progressbar.html', 'float', {
		width: '400px',
		height: '235px',
		margin: 'auto',
		background: 'rgba(0,0,0,0.7)',
		scrollIndicator: 'none', //窗口不显示滚动条
		scalable: false, //窗口不可缩放
		popGesture: 'none', //窗口无侧滑返回功能
	}, {
		url: url
	});
	floatw.addEventListener('loaded', function() {
		floatw.show('fade-in', 300);
		floatw = null;
	}, false);
}