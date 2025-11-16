var plus = window.plus || parent.window.plus || parent.parent.window.plus;
setTimeout(checkVersion,10000);
//检查是否下载数目
function checkVersion(msg) {
	if (!plus) return;
	plus.downloader.enumerate(function(tasks) {
		if (tasks.length > 0) {
			if (!tasks[0].onCompleted) {
				plus.downloader.clear(3);
				setTimeout(function() {
					UpdateApp(msg);
				}, 500)
			}
		} else {
			setTimeout(function() {
				UpdateApp(msg);
			}, 500)
		}
	}, 3);
}
//升级人脸模块
function UpdateFaceModel() {
	var Version = "1.0";
	//人脸模块版本
	if (localStorage.getItem("FaceModelVersion")) {
		Version = localStorage.getItem("FaceModelVersion");
	}
 
	// layer.msg("当前人脸版本" + Version);
	var _server = url + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	// var _server = "http://192.168.1.18:889/" + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	var _client = "Android";
	var _data = {
		"action": "CheckVersion",
		"appid": "FaceModel1",
		"version": Version,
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
				var filename = data.url.substring(data.url.lastIndexOf("/") + 1, data.url.length);
				var relativePath = "_downloads/" + filename;
				//检查文件是否已存在
				plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
						//存在则删除
						delFile(relativePath);
						downLoadFile(data.url, data.version);
					},
					function(e) {
						downLoadFile(data.url, data.version);
					});
			} else if(data.code ){
				console.log("已经是最新版本" + Version);
			}
		}
	});
}
//判断升级方法
function UpdateApp(msg) {
	var _server = url + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	// var _server = "http://192.168.1.18:889/" + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	var _client = "Android";
	var _data = {
		"action": "CheckVersion",
		"appid": "ECB1",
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
				var filename = data.url.substring(data.url.lastIndexOf("/") + 1, data.url.length);
				var relativePath = "_downloads/" + filename;
				//检查文件是否已存在
				plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
						//存在则删除
						delFile(relativePath);
						downLoadFile(data.url);
					},
					function(e) {
						downLoadFile(data.url);
					});
			} else if(data.code ){
				console.log("已经是最新版本" + plus.runtime.version);
				UpdateFaceModel();
				if (msg) {
					layer.msg("已经是最新版本");
				}
			}
		}
	});
}

function downLoadFile(url, version) {
	//下载任务
	var dtask = null;
	//创建更新
	dtask = plus.downloader.createDownload(url, {}, function(d, status) {
		console.log("下载更新完成:" + url + "版本");
		// 下载完成
		if (status == 200 && plus.xueyunApi) {
			if (typeof(version) != 'undefined') {
				console.log("FaceModle安装更新" + d.filename + "版本" + version);
				layer.msg("FaceModle安装更新" + d.filename + "版本" + version);
				plus.xueyunApi.Install(plus.io.convertLocalFileSystemURL(d.filename), "com.xueyun.faceattence");
				localStorage.setItem("FaceModelVersion", version);
			} else {
				console.log("ECB安装更新" + d.filename);
				plus.xueyunApi.Install(plus.io.convertLocalFileSystemURL(d.filename), "");
			}
		}
	});
	//为下载添加请求头
	dtask.setRequestHeader('Content-Type', 'application/json'); // 设置POST请求提交的数据类型为JSON字符串
	dtask.start();
	console.log("version"+version+"开始下载更新" + url);
}
/*删除指定文件*/
function delFile(relativePath) {
	plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
		entry.remove(function(entry) {
			console.log("文件删除成功==" + relativePath);
		}, function(e) {
			console.log("文件删除失败=" + relativePath);
		});

	});
}
