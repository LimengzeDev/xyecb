function WebSorkct() {
	try {
		localStorage.setItem("hasNet", "false");
		var webSorkctIp = localStorage.getItem("webSorkctIp");
		if (webSorkctIp && webSorkctIp.length > 0) {
			if (typeof(WebSocket) == "undefined") {
				return;
			}
			//实现化WebSocket对象，指定要连接的服务器地址与端口
			socket = new WebSocket("ws://" + webSorkctIp);
			socket.onopen = function() {
				if (localStorage.getItem("hasNet") == "false") {
					localStorage.setItem("hasNet", "true");
					$('.noNet').hide();
					console.log("webSorket连接成功");
				}
				socket.send("{'Action':'open','Info':{'ClientType':'ecb','UserId':'" + getUUID() + "'}}");
				heartCheck.reset().start();
			};
			//获得消息事件
			socket.onmessage = function(msg) {
				//重置心跳
				heartCheck.reset().start();
				var results = JSON.parse(msg.data);
				if (results.action != "setMode") {
					console.log("收到消息:" + results.action + "详细:" + results.info);
				}
				switch (results.action) {
					case "setMode":
						if (',warning.html,welcome.html,exam.html,inclass.html,offschool.html,index.html,schoolspread.html,temp_kq.html,exam_sh.html,'
							.indexOf(
								"," + pageName() + ",") == -1) {
							return;
						}
						if ($("body .layui-layer-content", window.frames[0].document).length > 0) {
							return;
						}
						//班牌模式
						switch (results.info) {
							case "1": //紧急通知
								redirect('warning.html');
								return;
							case "2": //欢迎模式
								redirect('welcome.html');
								return;
							case "7": //校宣模式
								redirect("schoolspread.html");
								return
							case "6": //正常模式
								redirect("index.html");
								return
							case "9": //社会考试模式
								redirect("exam_sh.html", results.reload);
								plus.device.setVolume(0);
								return
							case "10": //临时考勤
								redirect("temp_kq.html");
								plus.device.setVolume(0);
								return;
						}
						break;
					case "setClass":
						localStorage.setItem("classId", results.info);
						redirect("index.html", true);
						break;
					case "reBoot":
						if (isreboot) {
							return;
						}
						isreboot = true;
						var second = 10;
						var index = layer.confirm('设备将在' + second + '秒后重启!', {
							offset: ['500px', '780px'],
							title: '通知',
							btn: ['立即重启', '取消'] //按钮
						}, function() {
							plus.xueyunApi.SetReboot();
							isreboot = false;
							layer.close(index);
						}, function() {
							isreboot = false;
							second = 0;
							layer.close(index);
						});
						var time = setTimeout(ChangeTime, 1000);

						function ChangeTime() {
							second--;
							$('.layui-layer-content').html('设备将在' + second + '秒后重启!');
							if (second < 1) {
								if (isreboot) {
									isreboot = false;
									plus.xueyunApi.SetReboot();
								}
								layer.close(index);
							} else {
								setTimeout(ChangeTime, 1000);
							}
						}
						break;
					case "setLedOn": //亮屏
						plus.xueyunApi.SetLedOn();
						break;
					case "setLedOff": //灭屏
						plus.xueyunApi.SetLedOff();
						break;
					case "msg": //弹消息
						updateAttend(results.userId, results.code);
						break;
					case "ReBootTime": //设置开关机时间
						GetReBootTime();
						break;
					case "UpdateApp":
						checkVersion_sorket(); //更新app
						break;
					case "UpdateFaceModel":
						checkVersion_sorket(1); //更新人脸
						break;
					case "SyncFaceData": //更新人脸库
						plus.faceHelper.syncData(columnId, getUUID(), url, placeId);
						break;
					case "ReissueFaceInfo":
						plus.faceHelper.reissueFaceInfo(columnId, getUUID(), url, results.info)
						break;
					case "deleteLocalFaceInfo": //删除人脸库
						plus.faceHelper.deleteLocalFaceInfo();
						break;
					case "receiveXuanChuanRecord": // 接收宣传记录的推送
						try {
							var record = results.info;
							programControl.updateRecord(record);
						} catch (e) {

						}
						break;
					case "getLog": //获取日志
						UploadLog(results.info);
						break;
				}
			};
			//发生了错误事件
			socket.onerror = function() {
				reconnect();
			};
			socket.onclose = function() {
				console.log("断网重连2");
				localStorage.setItem("hasNet", "false");
				$('.noNet').show();
				reconnect();
			};
		} else {
			GetWebSorkct();
		}

	} catch (e) {
		reconnect();
	}
}

function reconnect() {
	if (lockReconnect) return;
	lockReconnect = true;
	setTimeout(function() { //没连接上会一直重连，设置延迟避免请求过多
		WebSorkct();
		lockReconnect = false;
	}, 30000);
}
//心跳检测
var heartCheck = {
	timeout: 36000,
	timeoutObj: null,
	serverTimeoutObj: null,
	reset: function() {
		clearTimeout(this.timeoutObj);
		clearTimeout(this.serverTimeoutObj);
		return this;
	},
	start: function() {
		console.log("心跳");
		var self = this;
		this.timeoutObj = setTimeout(function() {
			//累加总时长
			onlineTimeNum++;
			onlineTime = Number(onlineTime) + 0.01;
			localStorage.setItem("onlineTimeNum", onlineTimeNum);
			localStorage.setItem("onlineTime", onlineTime);
			if (onlineTimeNum >= 10) {
				onlineTimeNum = 0;
				localStorage.setItem("onlineTimeNum", onlineTimeNum);
				socket.send("{'Action':'onlineTime','Info':'" + onlineTime + "'}");
			}
			//这里发送一个心跳，后端收到后，返回一个心跳消息，
			//onmessage拿到返回的心跳就说明连接正常
			socket.send("{'Action':'autoSetMode','Info':'" + getUUID() + "'}");
			self.serverTimeoutObj = setTimeout(function() {
				//如果超过一定时间还没重置，说明后端主动断开了
				//如果onclose会执行reconnect，我们执行ws.close()就行了.如果直接执行reconnect 会触发onclose导致重连两次
				socket.close();
			}, self.timeout)
		}, this.timeout)
	}
}

function GetWebSorkct() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=GetWebSorkct&type=EcbInfo',
		dataType: "html",
		data: {
			"columnId": columnId
		},
		
		success: function(result) {
					if (result && result.length > 0&& result.length < 100) {
				if (result != localStorage.getItem("webSorkctIp")) {
					localStorage.setItem("webSorkctIp", result);
					WebSorkct();
				}
			} else {
				setTimeout(GetWebSorkct, 30000); //30秒后重试
			}
		},
		error: function() {
			setTimeout(GetWebSorkct, 30000); //30秒后重试
		}
	});
}

function cleanMsg() {
	clearTimeout(msgtimer);
	msgtimer = null;
	layer.close(attendLayer);
}
