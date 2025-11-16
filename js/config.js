// localStorage.setItem("url","http://192.168.1.141:801/");
// localStorage.setItem("columnId","193");
// localStorage.setItem("webUrl","http://192.168.1.8:889/");
// localStorage.setItem("brandsType","1");

//localStorage.setItem("url","http://api.xydzbp.com/");
//localStorage.setItem("columnId","42477");
//localStorage.setItem("webUrl","http://bpdemo.xydzbp.com/");
//localStorage.setItem("brandsType","1");
//localStorage.setItem("classId","915307C9-1784-4D89-AE19-E29405D0F646");
//localStorage.setItem("uuid","c46e7b052b46");

// 全局错误捕获
window.onerror = function(message, source, lineno, colno, error) {
	console.log('JavaScript运行时错误:', {
		message: message,
		source: source,
		lineno: lineno,
		colno: colno,
		error: error ? error.stack : '无堆栈信息'
	});
	return false; // 让错误继续向上传播
};

var debug = 0;
var url = localStorage.getItem("url");
var columnId = localStorage.getItem("columnId");
var webUrl = localStorage.getItem("webUrl");
var userId = localStorage.getItem("userId");
var classid = localStorage.getItem("classId");
var userType = localStorage.getItem("userType");
var isAdmin = localStorage.getItem("isAdmin");
var placeId = localStorage.getItem("placeId");
var brandsType = localStorage.getItem("brandsType");
var redirecttimer;
if (!localStorage.getItem("indexMode")) {
	localStorage.setItem("indexMode", "index.html");
}
var plus = window.plus || parent.window.plus || parent.parent.window.plus;
if (plus) {
	GetLog();
	plus.webview.currentWebview().setStyle({
		softinputMode: "adjustResize"
	});
} else {
	document.addEventListener("plusready", function() {
		plus = window.plus || parent.window.plus || parent.parent.window.plus;
		GetLog();
		plus.webview.currentWebview().setStyle({
			softinputMode: "adjustResize"
		})
	})
}
var isLog = false
if (localStorage.getItem("isLog") == "true") {
	isLog = true
}
if (!debug) {
	console.log = (function(logFunc) {
		return function(str) {
			logFunc.call(console, str);
			if (plus) {
				if (plus.logApi) {
					plus.logApi.SetLog(str);
				}
			}
		}
	})(console.log)
}

//上传日志
function UploadLog(sessionId) {
	var relativePath = "_documents/logs.txt";
	var timeout = 120; // 超时时间120秒

	// 使用静态变量记录上传状态，防止并发上传
	if (!UploadLog.isUploading) {
		UploadLog.isUploading = false;
	}

	// 检查是否已有上传任务在进行
	if (UploadLog.isUploading) {
		return;
	}

	// 标记上传开始
	UploadLog.isUploading = true;
	// 解析日志文件，读取文件内容到内存中
	plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
		entry.file(function(file) {
			try {
				// 检查文件大小
				var fileSize = file.size;
				// 使用标准FileReader
				var reader = new plus.io.FileReader();
				reader.onloadend = function(e) {
					if (this.readyState === 2) {
						var content = this.result || "";
						try {
							// 创建Blob对象
							var blob = new Blob([content], {
								type: 'text/plain'
							});
							// 创建FormData
							var formData = new FormData();
							var deviceUUID = getUUID() || "unknown";

							formData.append('log', blob, 'logs.txt');
							formData.append('no', deviceUUID);
							formData.append('fileSize', fileSize);

							var server = url + "/api/ecb/api.ashx?type=EcbInfo&action=UpLoadLog";
							// 使用XMLHttpRequest上传
							var xhr = new XMLHttpRequest();
							xhr.open('POST', server, true);
							xhr.timeout = timeout * 1000;

							xhr.onreadystatechange = function() {
								if (xhr.readyState === 4) {
									if (xhr.status === 200) {
										socket.send("{'Action':'uploadLog','Info':'" +
											sessionId + "|" + xhr.responseText +
											"'}");
										console.log("通过socket发送上传成功消息");
									} else {
										console.log("日志上传失败，HTTP状态码：" + xhr.status + "，响应：" + (
											xhr.responseText || "无响应"));
									}
									UploadLog.isUploading = false;
								}
							};

							xhr.onerror = function(e) {
								console.log("请求错误：" + JSON.stringify(e));
								UploadLog.isUploading = false;
							};

							xhr.ontimeout = function() {
								console.log("请求超时");
								UploadLog.isUploading = false;
							};

							// 发送请求
							xhr.send(formData);
							console.log("日志上传请求已发送");
						} catch (e) {
							console.log("上传过程中出错：" + JSON.stringify(e));
							UploadLog.isUploading = false;
						}
					} else {
						console.log("文件读取未完成");
						UploadLog.isUploading = false;
					}
				};

				reader.onerror = function(e) {
					console.log("FileReader读取错误：" + JSON.stringify(e));
					UploadLog.isUploading = false;
				};
				reader.readAsText(file);
			} catch (e) {
				console.log("FileReader初始化或读取失败：" + JSON.stringify(e));
				UploadLog.isUploading = false;
			}
		}, function(e) {
			console.log("获取日志文件对象失败：" + JSON.stringify(e));
			UploadLog.isUploading = false;
		});
	}, function(e) {
		console.log("日志文件不存在，终止上传：" + JSON.stringify(e));
		UploadLog.isUploading = false;
	});
}
//图片加载
document.addEventListener("error", function(e) {
	var elem = e.target;
	if (elem.tagName.toLowerCase() === 'img') {
		if (!elem.src.endsWith("defaultImg.jpg")) {
			if (elem.src.indexOf('thumb_') > -1) {
				elem.src = elem.src.replace('thumb_', '');
			} else {
				elem.src = "../images/defaultImg.jpg";
				elem.onerror = null;
				if ($(elem).parent('a[href]')) {
					$(elem).parent('a[href]').attr('href', "javascript:void(0);");
				}
			}
		}
	}
}, true /*指定事件处理函数在捕获阶段执行*/ );
$(function() {
	$.ajaxSetup({
		timeout: 15000
	});
	//断网后直接读取缓存,取消后置操作
	$(document).ajaxSend(function(event, request, settings) {
		if (isLog) {
			console.log("ajaxSend:" + settings.url);
		}
		if (localStorage.getItem("hasNet") == "false" && CanCache()) {
			console.log("读取缓存:" + settings.url);
			//获取请求接口信息
			var param = settings.url.split('?');
			if (param.length > 1) {
				var reg = new RegExp("(^|&)action=([^&]*)(&|$)", "i");
				var r = param[1].match(reg);
				// console.log("执行API:"+param[1]);
				if (r != null) {
					var action = unescape(r[2]);
					if (action) {
						if (plus) {
							var foo = plus.storage.getItem(action);
							if (foo && isJSON(foo)) {
								request.abort();
								settings.success(JSON.parse(foo));
							}
						} else {
							document.addEventListener("plusready", function() {
								var foo = plus.storage.getItem(action);
								if (foo && isJSON(foo)) {
									request.abort();
									settings.success(JSON.parse(foo));
								}
							})
						}

					}
				}
			}
		}
	})
	//加载后更新缓存
	$(document).ajaxComplete(function(event, request, settings) {
		if (request.status == 200 && CanCache()) {
			//获取请求接口信息
			var param = settings.url.split('?');
			// console.log("准备缓存:" + settings.url);
			if (param.length > 1) {
				var reg = new RegExp("(^|&)action=([^&]*)(&|$)", "i");
				var r = param[1].match(reg);
				if (r != null) {
					var action = unescape(r[2]);
					if (action && isJSON(request.responseText)) {
						if (plus) {
							plus.storage.setItemAsync(action, request.responseText, function() {},
								function() {});
						} else {
							document.addEventListener("plusready", function() {
								plus.storage.setItemAsync(action, request.responseText,
									function() {

									},
									function() {});
							})
						}

					}
				}
			}
		}
	})
	$(document).ajaxError(function(event, request, settings, exception) {
		console.log("ajaxError:" + settings.url + " |status:" + request.status + "|Statue:" + request
			.readyState + "| exception:" +
			exception);
	});
	//点击任意位置5次弹出logo
	var logoTimeout;
	var logoCount = 0
	$('.hardware-info .title').on("touchstart", function() {
		logoCount++;
		if (logoCount > 4) {
			logoCount = 0;
			layer.open({
				type: 2,
				title: false,
				closeBtn: 1,
				shadeClose: false,
				move: false,
				shift: 2,
				area: ['1060px', '607px'],
				content: "../logo.html"
			});
		}
		if (logoTimeout) {
			clearTimeout(logoTimeout);
		}
		logoTimeout = setTimeout(function() {
			logoCount = 0;
		}, 1000);
	})
})
var rebootIndex;
var reboottimer;
var netStatus = -1;

function CheckNet() {
	onLine(function(isNet) {
		//如果没有网
		if (!isNet) {
			console.log("无网络");
			netStatus = 0;
			if (!rebootIndex && !reboottimer && plus && !plus.storage.getItem("Reboot")) {
				//10分钟后自动关机
				reboottimer = setTimeout(function() {
					if (rebootIndex && plus.xueyunApi) {
						plus.storage.setItem("Reboot", "1");
						plus.xueyunApi.SetReboot();
						layer.close(rebootIndex);
					}
				}, 600000);
				rebootIndex = layer.confirm('无法连接到网络，是否重启？', {
					title: '提示',
					btn: ['是', '否'] //按钮
				}, function() {
					if (plus && plus.xueyunApi) {
						plus.storage.setItem("Reboot", "1");
						plus.xueyunApi.SetReboot();
						console.log("无网络重启");
						layer.close(rebootIndex);
					} else {
						layer.msg('重启失败');
					}
				}, function() {
					if (plus) {
						plus.storage.setItem("Reboot", "1");
					}
					console.log("无网络取消重启");
					layer.close(rebootIndex);
					rebootIndex = null;
					reboottimer = null;
				});
			}
		} else {
			console.log("网络正常");
			if (netStatus == 0) {
				console.log("网络恢复正常");
				netStatus = 1;
				if (plus) {
					console.log("重启app");
					setTimeout(function() {
						plus.runtime.restart();
					}, 3000);
				}
			} else {
				if (plus) {
					InitEcb();
				} else {
					document.addEventListener("plusready", function() {
						InitEcb();
					})
				}
			}
			if (rebootIndex) {
				layer.close(rebootIndex);
				rebootIndex = null;
			}
			if (reboottimer) {
				reboottimer = null;
			}
			if (plus) {
				plus.storage.removeItem("Reboot");
			}
		}
	})
}

function onLine(callback) {
	function checkServerConnection() {
		if (url) {
			$.ajax({
				url: url + '/api/ecb/api.ashx?_t=' + Date.now(),
				type: 'GET',
				dataType: "text",
				timeout: 5000, // 设置超时时间为5秒
				success: function() {
					callback(true); // 网络连接正常
				},
				error: function() {
					callback(false); // 网络连接正常
					setTimeout(checkServerConnection, 3000); // 失败后3秒重试
				}
			});
		} else {
			callback(true);
		}
	}
	checkServerConnection();
}

//联网后检查,初始化
function InitEcb() {
	console.log("ECB版本:" + plus.runtime.version + " face版本:" + localStorage.getItem("FaceModelVersion"));
	if (url && pageName() != "ecb-auth.html") {
		InitVersion();
		getFaceHelper();
		setTimeout(function() {
			TimerFace();
		}, 1800000);
	}
}

function TimerFace() {
	plus.faceHelper.syncData(columnId, getUUID(), url, placeId);
	setTimeout(TimerFace, 3600000);
}

function InitVersion() {
	var faceVersion = "1.0";
	//人脸模块版本
	if (localStorage.getItem("FaceModelVersion")) {
		faceVersion = localStorage.getItem("FaceModelVersion");
	}
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		cache: false,
		data: {
			"action": "GetEcbInfoBySeriaNo",
			"seriaNo": getUUID(),
			"faceVersion": faceVersion,
			"version": plus.runtime.version,
		},
		success: function(msg) {
			if (!msg.code && msg.msg == "-1") {
				console.log("设备信息不存在,重新初始化");
				location.href = "../theme3/ecb-auth.html";
			}
		},
		error: function() {
			setTimeout(InitVersion, 60000);
		}
	});
}

function GetLog() {
	var B = plus.bridge;
	var _logApi = "logApi";
	var logApi = {
		SetLog: function(strLog) {
			return B.exec(_logApi, "SetLog", [strLog]);
		}
	}
	plus.logApi = logApi;
}
// 在不影响用户体验的时机执行清理
function setupBackgroundCleaning() {
	var checkInterval = 20 * 60 * 1000; // 检查间隔：20分钟
	var cleanInterval = 60 * 60 * 1000; // 清理后下次检查间隔：1小时

	function checkAndClean() {
		var currentTime = Date.now();

		// 判断用户无活动状态或系统空闲时
		if (isSystemIdle()) {
			console.log("执行清理");
			// 临时切换到空白页并迅速恢复
			var iframe = document.getElementById('main');
			var currentSrc = iframe.src;

			iframe.src = 'about:blank';
			setTimeout(function() {
				iframe.src = currentSrc;
			}, 100); // 非常短的延迟，用户几乎不会察觉

			// 清理成功后，下次检查时间为1小时后
			setTimeout(checkAndClean, cleanInterval);
		} else {
			// 如果未清理，则20分钟后再次检查
			setTimeout(checkAndClean, checkInterval);
		}
	}

	// 初始启动检查
	setTimeout(checkAndClean, cleanInterval);
}

// 判断系统是否空闲
function isSystemIdle() {
	var storedTime = localStorage.getItem('lastInteractionTime');
	console.log("storedTime:" + storedTime);
	var lastInteractionTime = storedTime ? parseInt(storedTime) : 0;
	var idleThreshold = 5 * 60 * 1000; // 5分钟无交互视为空闲
	return (Date.now() - lastInteractionTime) > idleThreshold;
}

function longPress(seletor, fun) {
	ele = document.querySelector(seletor)
	var isOpen = 0;
	var timer = 0;
	ele.addEventListener('touchstart', function() {
		// 判断事件触发的元素是否为目标元素本身，不是则直接返回
		if (e.target !== ele) {
			return;
		}
		e.preventDefault()
		timer = setTimeout(function() {
			if (isOpen) {
				clearTimeout(timer)
				timer = 0
				return;
			}
			isOpen = 1;
			fun();
			clearTimeout(timer)
			timer = 0
		}, 10000);
	})
	ele.addEventListener('touchmove', function(){
		// 手指有移动就重置 长按的状态
		clearTimeout(timer)
		timer = 0
	})
	ele.addEventListener('touchend', function(){
		// 手指移开，重置长按的状态
		clearTimeout(timer)
		timer = 0
	})
}

function isJSON(str) {
	if (typeof str == 'string') {
		try {
			var obj = JSON.parse(str);
			if (typeof obj == 'object' && obj) {
				return true;
			} else {
				return false;
			}

		} catch (e) {
			return false;
		}
	}
}

//是否需要缓存
function CanCache() {
	//获取当前页面
	var strUrl = location.href;
	var arrUrl = strUrl.split("/");
	var strPage = arrUrl[arrUrl.length - 1].toLowerCase();
	strPage = strPage.split("?")[0];

	//只缓存导航页
	if (',index.html,class.html,honer.html,classactivity.html,school.html,system.html,main.html,index1.html,'
		.indexOf("," + strPage + ",") > -1) {
		// console.log("缓存ture")
		return true;
	} else {
		// console.log("缓存false")
		return false;
	}
}

function getUUID() {
	if (!localStorage.getItem("uuid") || localStorage.getItem("uuid") == "undefined" || localStorage.getItem("uuid") ==
		"null") {
		if (window.plus) {
			plus.device.getInfo({
				success: function(e) {
					if (e.uuid != null) {
						console.log("uuid:" + e.uuid);
						localStorage.setItem("uuid", e.uuid.split(',')[0]);
					}
				}
			});
			return null;
		} else {
			document.addEventListener("plusready", function() {
				plus.device.getInfo({
					success: function(e) {
						if (e.uuid != null) {
							localStorage.setItem("uuid", e.uuid.split(',')[0]);
						}
					}
				});
			}, false);
			localStorage.setItem("uuid", "null");
			return null
		}

	} else {
		return localStorage.getItem("uuid");
	}
}
if (plus) {
	getUUID();
} else {
	document.addEventListener("plusready", getUUID, false);
}
//30秒没有操作跳转回首页
function RedirectTimer(time) {
	if (debug) {
		return
	}
	CleanRedirectTimer();
	redirecttimer = setTimeout(function() {
		redirect();
	}, time);
	$('body').on("touchstart", function() {
		CleanRedirectTimer(redirecttimer);
		redirecttimer = setTimeout(redirect, time);
	})
}

function CleanRedirectTimer() {
	if (redirecttimer) {
		clearTimeout(redirecttimer);
	}
}
//验证登陆
function ValidateLogin() {
	localStorage.removeItem("userId");
	localStorage.removeItem("userType");
	localStorage.removeItem("loginTime");
	localStorage.removeItem("cardNo");
}
//获取天气
function GetWeather() {
	var data = {
		"cond_code_d": "103",
		"cond_txt_d": "多云",
		"cond_txt_n": "多云",
		"tmp_max": "16",
		"tmp_min": "8"
	};
	if (localStorage.getItem("wea-date") == new Date().getDate() && localStorage.getItem("wea-info")) {
		data = $.parseJSON(localStorage.getItem("wea-info"));
	} else {
		$.ajax({
			type: "get",
			global: false,
			url: url + "/api/ecb/api.ashx?type=Weather&action=getWeather&Id=" + columnId,
			success: function(result) {
				if (result.HeWeather6 && result.HeWeather6.length > 0) {
					if (!result.HeWeather6[0].daily_forecast) return;
					data = result.HeWeather6[0].daily_forecast[0];
					localStorage.setItem("wea-date", new Date().getDate());
					localStorage.setItem("wea-info", JSON.stringify(data));
				}
			}
		});
	}
	if (data) {
		$(".img-weather").show();
		$(".img-weather").attr("src", "../images/weather/" + data.cond_code_d + ".png");
		$(".head-middle-weather .weather-temperature").html(data.tmp_min + "-" + data.tmp_max + "℃");
		if ((data.cond_txt_d + "转" + data.cond_txt_n).length < 6 && data.cond_txt_n != data.cond_txt_d) {
			$(".head-middle-weather .weather-situation").html(data.cond_txt_d + "转" + data.cond_txt_n);
		} else {
			$(".head-middle-weather .weather-situation").html(data.cond_txt_d);
		}
	} else {
		$('.img-weather').hide();
		setTimeout(GetWeather, 300000);
	}
}
//获取认证
function CheckAuth() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo&action=CheckAuth&columnId=" + columnId + '&webUrl=' +
			encodeURIComponent(webUrl) + '&uid=' + getUUID(),
		global: false,
		dataType: "json",
		success: function(msg) {
			if (msg.code) {
				if (msg.msg) {
					swal({
						title: "设备授权已到期！",
						text: "",
						type: "warning",
						showCancelButton: false,
						confirmButtonText: "确定",
						confirmButtonColor: "#FF8383",
						closeOnConfirm: false
					})
				}
			} else {
				if (msg.msg == "设备信息未绑定") {
					location.href = "../theme3/ecb-auth.html";
				} else {
					location.href = "../theme3/NoAccess.html";
				}
			}
		},
		error: function(msg) {}
	});
}
//url:跳转地址  reload:是否需要刷新
function redirect(url, reload) {
	var param;
	//默认首页
	if (!url || url == "") {
		url = "index.html";
	}
	//是否有参数
	if (url.split("?").length > 1) {
		param = url.split("?")[1];
		url = url.split("?")[0];
	}
	//获取当前页面地址
	var current = pageName();
	var indexMode = localStorage.getItem("indexMode");

	//班牌端特殊处理
	if (brandsType == "1") {
		if (url == "index.html" && localStorage.getItem("classTypeCode") == "4") {
			url = "zouban.html";
		}
	}
	//首页样式
	if (url == "index.html" && localStorage.getItem("indexMode") != url) {
		if (indexMode && indexMode != url) {
			var width = window.screen.width;
			var height = window.screen.height;
			if (width > height) {
				url = indexMode;
			}
		}
	}
	//网页模式特殊处理
	if (current != url && (current == "website.html" || current == "thirdpart_url.html" || current.startsWith(
			"aichat"))) {
		if (plus) {
			var webv = plus.webview.getTopWebview();
			console.log("webview关闭" + url);
			webv.close();
		}
	}
	if (current != url || reload) {
		if (brandsType == "1") {
			//提前改变背景图
			var fun = window.changeImgPre || parent.window.changeImgPre || parent.parent.window.changeImgPre;
			if (fun) {
				fun(url);
			}
			//首页刷新心跳
			if (parent.heartCheck && (url == "index.html" || url == "zouban.html" || url == indexMode)) {
				parent.heartCheck.reset().start();
			}
		}
		//跳转参数附加
		var iframe = window.parent.document.getElementById("main");
		if (param) {
			url = url + "?" + param + "&_t=" + Date.now();
		} else {
			url = url + "?_t=" + Date.now();
		}
		console.log("redirect:" + url);
		localStorage.setItem('lastInteractionTime', Date.now().toString());
		//iframe跳转
		if (iframe) {
			iframe.contentWindow.location.href = url;
		} else if (window.parent) {
			window.parent.location.href = url;
		} else {
			window.location.href = url;
		}
	}
}
var reBootTimer;
var nextBootTime;
var second = 120;
var index;
//获取开关机时间
function GetReBootTime() {
	nextBootTime = null;
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getRebootConfig&type=EcbInfo&timestamp=' + new Date().getTime(),
		dataType: "json",
		global: false,
		data: {
			"SeriaNo": getUUID()
		},
		cache: false,
		success: function(result) {
			if (result.code) {
				if (result.data.BootTime) {
					nextBootTime = result.data.BootTime;
				}
				//非法开机
				if (result.obj == 1) {
					var date = new Date();
					var min = date.getSeconds();
					date.setSeconds(min + second);
					if (nextBootTime) {
						SetReBootTime(date, nextBootTime);
					} else {
						SetReBootTime(date, '2031-06-05-00-00');
					}
					if (reBootTimer) {
						clearTimeout(reBootTimer);
					}
					var time = setTimeout(ChangeTime, 60000);
					console.log("异常开机nextBootTime" + nextBootTime);
					OpenConfirm();

					function ChangeTime() {
						second--;
						$('.layui-layer-dialog .layui-layer-content').html('班牌将在' + second + '分钟后关机!');
						if (second < 1) {
							layer.close(index);
						} else {
							setTimeout(ChangeTime, 60000);
						}
					}
				}
				//正常开关机
				else if (result.data.OffTime) {
					SetReBootTime(result.data.OffTime, nextBootTime);
				}
			} else {
				nextBootTime = null;
			}
		},
		complete: function() {
			//不存在开关机时间
			if (!nextBootTime) {
				//设置默认开关机时间
				var nowtime = new Date();
				//默认当天18点关机
				var offtime = new Date(Date.parse(nowtime.getFullYear() + "/" + parseInt(nowtime
						.getMonth() + 1) + "/" + nowtime
					.getDate() + " 18:00:00"));
				offtime = offtime > nowtime ? offtime : new Date(nowtime.setMinutes(nowtime.getMinutes() +
					2));
				//默认第二天7点30开机
				var ontime = new Date(Date.parse(nowtime.getFullYear() + "/" + parseInt(nowtime.getMonth() +
						1) + "/" + nowtime
					.getDate() + " 6:30:00"));
				ontime = new Date(ontime.setDate(ontime.getDate() + 1));
				SetReBootTime(offtime, ontime);
				reBootTimer = setTimeout(GetReBootTime, 3600000);
			}
		}
	});
}
//设置开关机时间
function SetReBootTime(offtime, ontime) {
	offtime = new Date(offtime).Format("yyyy-MM-dd-HH-mm");
	ontime = new Date(ontime).Format("yyyy-MM-dd-HH-mm");
	console.log("关机 " + offtime + " | 开机 " + ontime)
	localStorage.setItem("offtime", offtime);
	localStorage.setItem("ontime", ontime);
	if (plus) {
		plus.xueyunApi.SetPowerOff(offtime, ontime);
	} else {
		document.addEventListener("plusready", function() {
			plus.xueyunApi.SetPowerOff(offtime, ontime);
		})
	}
}

function OpenConfirm() {
	second = 2;
	index = layer.confirm('班牌将在' + second + '分钟后关机!', {
		title: '定时开关机',
		btn: ['确定', '延迟关机'] //按钮
	}, function() {
		layer.close(index);
		index = null;
	}, function() {
		layer.open({
			type: 2,
			area: ['340px', '250px'],
			title: '延迟关机',
			closeBtn: 0,
			fixed: false, //不固定
			maxmin: false,
			content: '../confirm-shutdown.html'
		});
	});
}

function Dely(offtime) {
	$('.noNet').html('延迟关机中');
	$('.noNet').show();
	if (nextBootTime) {
		console.log("延迟关机");
		SetReBootTime(offtime, nextBootTime);
	} else {
		layer.msg("操作失败");
	}
}

function ShowXinLi() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		data: {
			"action": "getXinLiTeacherTimeTable",
			"columnId": columnId,
			"userId": userId
		},
		success: function(msg) {
			if (msg.code) {
				$(".xinli").show();
			}
		}
	});
}
//检查是否下载数目
function checkVersion_sorket(isFace) {
	if (!plus) return;
	plus.downloader.enumerate(function(tasks) {
		if (tasks.length > 0) {
			if (!tasks[0].onCompleted) {
				plus.downloader.clear(3);
				setTimeout(function() {
					UpdateApp_sorket();
				}, 500)
			}
		} else {
			setTimeout(function() {
				UpdateApp_sorket();
			}, 500)
		}
	}, 3);
}
//升级人脸模块
function UpdateFaceModel_sorket() {
	var Version = "1.0";
	//人脸模块版本
	if (localStorage.getItem("FaceModelVersion")) {
		Version = localStorage.getItem("FaceModelVersion");
	}
	console.log("当前人脸版本" + Version);
	var _server = url + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	// var _server = "http://192.168.1.18:889/" + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	var _client = "Android";
	var _data = {
		"action": "CheckVersion",
		"appid": "FaceModel",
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
			} else if (data.code) {
				console.log("已经是最新版本" + Version);
			}
		}
	});
}
//判断升级方法
function UpdateApp_sorket() {
	var _server = url + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	// var _server = "http://192.168.1.18:889/" + "/api/ecb/api.ashx?type=EcbInfo"; //获取升级描述文件服务器地址
	var _client = "Android";
	var _data = {
		"action": "CheckVersion",
		"appid": "ECB",
		"version": plus.runtime.version,
		"client": _client,
		"uid": getUUID(),
		"columnId": columnId
	};
	console.log("检查APP版本:" + JSON.stringify(_data));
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
			} else if (data.code) {
				console.log("已经是最新版本" + plus.runtime.version);
				UpdateFaceModel_sorket();
			}
		}
	});
}

function downLoadFile(url, version) {
	console.log("开始下载更新:" + url + "版本" + version);
	//下载任务
	var dtask = null;
	//创建更新
	dtask = plus.downloader.createDownload(url, {}, function(d, status) {
		console.log("下载更新完成:" + url + "版本");
		// 下载完成
		if (status == 200 && plus.xueyunApi) {
			if (typeof(version) != 'undefined') {
				console.log("FaceModle安装更新" + d.filename + "版本" + version);
				plus.xueyunApi.Install(plus.io.convertLocalFileSystemURL(d.filename), "com.xueyun.faceattence");
				localStorage.setItem("FaceModelVersion", version);
				InitVersion();
			} else {
				console.log("ECB安装更新" + d.filename);
				plus.xueyunApi.Install(plus.io.convertLocalFileSystemURL(d.filename), "");
			}
		}
	});
	//为下载添加请求头
	dtask.setRequestHeader('Content-Type', 'application/json'); // 设置POST请求提交的数据类型为JSON字符串
	dtask.start();
	console.log("version" + version + "开始下载更新" + url);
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
//取当前页面名称(带后缀名)
function pageName() {
	var strUrl = location.href;
	var parent_iframe = window.parent.document.getElementById("main");
	if (parent_iframe) {
		strUrl = parent_iframe.contentWindow.location.href;
	}
	var arrUrl = strUrl.split("/");
	var strPage = arrUrl[arrUrl.length - 1].toLowerCase();
	strPage = strPage.split("?")[0];
	return strPage;
}

function formatSize(size) {
	var fileSizeString;
	size = parseInt(size);
	if (size == 0) {
		fileSizeString = "0B";
	} else if (size < 1024) {
		fileSizeString = size + "B";
	} else if (size < 1048576) {
		fileSizeString = (size / 1024).toFixed(2) + "KB";
	} else if (size < 1073741824) {
		fileSizeString = (size / 1048576).toFixed(2) + "MB";
	} else {
		fileSizeString = (size / 1073741824).toFixed(2) + "GB";
	}
	return fileSizeString;
}


function checkUserAuth(val) {
	var date = new Date();
	var m = (date.getMonth() + 1).toString();
	if (m.length == 1) {
		m = "0" + m;
	}
	var d = (date.getDate()).toString();
	if (d.length == 1) {
		d = "0" + d;
	}
	if (val == "yyz" + d + m) {
		return true;
	} else return false;
}
(function($) {
	$.fn.longPress = function(fn, time) {
		var timeout = undefined;
		if (!time) {
			time = 800;
		}
		var $this = this;
		for (var i = 0; i < $this.length; i++) {
			$this[i].addEventListener('touchstart', function(event) {
				timeout = setTimeout(fn, time); //长按时间超过ms，则执行传入的方法
			}, false);
			$this[i].addEventListener('touchend', function(event) {
				clearTimeout(timeout); //长按时间少于ms，不会执行传入的方法
			}, false);
		}
	}
	$.getGuid = function() {
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
			var r = Math.random() * 16 | 0,
				v = c == 'x' ? r : (r & 0x3 | 0x8);
			return v.toString(16);
		});
	}
	$.getUrlParam = function(name) {
		var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i");
		var r = window.location.search.substr(1).match(reg);
		if (r != null) return unescape(r[2]);
		return null;
	};
	$.getThumbPath = function(path) {
		var obj = path.lastIndexOf("/");
		return path.substr(0, obj + 1) + 'thumb_' + path.substr(obj + 1);
	}
	$.IsNowInInterval = function(stime, etime) {
		var _result = false;
		if (stime && etime) {
			// 当前的
			var datenow = $.getDisplayDate();
			var datenowStr = datenow.year + '-' + datenow.month + '-' + datenow.day + " ";
			stime = new Date(datenowStr + stime);
			etime = new Date(datenowStr + etime);
			var timenow = new Date(datenowStr + datenow.hour + ":" + datenow.minutes);
			// 判定
			if (timenow >= stime && timenow < etime) {
				_result = true;
			}
		}
		return _result;
	};
	// true 表示time1大于time2
	$.compareTime = function(time1, time2) {
		var _result = false;
		if (time1 && time2) {
			// 当前的
			var datenow = $.getDisplayDate();
			var datenowStr = datenow.year + '-' + datenow.month + '-' + datenow.day + " ";
			var stime = new Date(datenowStr + time1);
			var etime = new Date(datenowStr + time2);
			if (stime >= etime) {
				_result = true;
			}
		}
		return _result;
	};
	$.getDisplayDate = function() {
		var today = new Date();
		var y = today.getFullYear();
		var M = today.getMonth() + 1;
		var d = today.getDate();
		var w = today.getDay();
		var h = today.getHours();
		var m = today.getMinutes();
		var s = today.getSeconds();
		var week = tools.week;
		tools.displayDate.year = y;
		tools.displayDate.month = tools.checkTime(M);
		tools.displayDate.day = tools.checkTime(d);
		tools.displayDate.week = tools.week[w];
		tools.displayDate.weekZhou = tools.weekZhou[w];
		tools.displayDate.hour = tools.checkTime(h);
		tools.displayDate.minutes = tools.checkTime(m);
		tools.displayDate.seconds = tools.checkTime(s);
		return tools.displayDate;
	}
	var tools = {
		checkTime: function(i) {
			if (i < 10) {
				i = "0" + i;
			}
			return i;
		},
		displayDate: {
			year: "",
			month: "",
			day: "",
			week: "",
			weekZhou: "",
			hour: "",
			minutes: "",
			seconds: ""
		},
		week: ['星期天', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
		weekZhou: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
	};
	String.prototype.stripHTML = function() {
		var reTag = /<(?:.|\s)*?>/g;
		return this.replace(reTag, "");
	}
	Date.prototype.Format = function(fmt) { //author: meizz   
		if (!isNaN(this.getMinutes())) {
			var o = {
				"M+": this.getMonth() + 1, //月份   
				"d+": this.getDate(), //日   
				"H+": this.getHours(), //小时   
				"m+": this.getMinutes(), //分
				"s+": this.getSeconds(), //秒   
				"q+": Math.floor((this.getMonth() + 3) / 3), //季度
				"S": this.getMilliseconds() //毫秒
			};
			if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1
				.length));
			for (var k in o)
				if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ?
					(o[k]) : (("00" +
						o[k]).substr(("" + o[k]).length)));
			return fmt;
		}
		return "";
	}
})(jQuery);