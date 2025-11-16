var socket;
var isreboot = false;
var lockReconnect = false;
var onlineTime;
var onlineTimeNum;
var msgtimer;
var endNumTime = new Date();
var studentList;
var t;
var loading;
var isScreanShot = false;
//滚动
var num = 0;
//改变主题
function ChangeTheme(changeTheme) {
	var theme = localStorage.getItem("theme");
	console.log("theme3:" + theme);
	if (!theme) {
		theme = "theme32";
		localStorage.setItem("theme", "theme32");
	}
	if (theme.indexOf("theme1") == 0) {
		if (changeTheme) {
			window.location.href = "..\\theme1\\main.html";
		} else {
			window.location.href = "..\\theme1\\main.html";
		}
	} else {
		$("body").removeClass().addClass(theme);
	}
}
//获取班牌信息
function GetEcbInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		cache: false,
		data: {
			"action": "GetEcbInfoBySeriaNo",
			"seriaNo": getUUID()
		},

		success: function(msg) {
			//console.log(msg)
			if (msg.code) {
				onlineTime = msg.data.OnlineTime != null ? msg.data.OnlineTime : 0.1;
				localStorage.setItem("onlineTime", onlineTime); //班牌设备总时长
				localStorage.setItem('classId', msg.data.ClassId);
				localStorage.setItem('placeId', msg.data.PlaceId);
				if (msg.data.IndexModel) {
					localStorage.setItem("indexMode", msg.data.IndexModel);
				} else {
					localStorage.setItem("indexMode", "index.html");
				}
				if (msg.data.IsTest) {
					localStorage.setItem("isLog", "true");
					isLog = true
				} else {
					localStorage.setItem("isLog", "false");
					isLog = false
				}
				if(msg.obj){
					localStorage.setItem("AI", true);
				}else{localStorage.removeItem("AI")}
				redirect("index.html");
			}
		},
		error: function() {
			setTimeout(GetEcbInfo, 60000);
		}
	});
}
//获取配置信息
function GetEcbConfig() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetEcbConfig",
			"columnid": columnId
		},

		success: function(msg) {
			if (msg.code && msg.data.AttendanceMode && msg.data.EnableAttedanceMode) {
				localStorage.setItem("AttendanceMode", msg.data.AttendanceMode);
				localStorage.setItem("EnableAttedanceMode", msg.data.EnableAttedanceMode);
			}
			if (msg.obj1) {
				localStorage.setItem("CustomProducts", JSON.stringify(msg.obj1));
			} else {
				localStorage.removeItem("CustomProducts");
			}
		},
		error: function() {
			setTimeout(GetEcbConfig, 60000);
		}
	});
}

function Swipe() {
	//刷卡事件
	plus.serialport.ReadCardNo_plus(function(result) {
		SwipeCard(result);
	}, function(result) {});
}

function SwipeCard(no) {
	var _stu = $('.student-ul li[cardno=' + no + ']');
	if (socket && _stu && (_stu.hasClass("_lack") || _stu.hasClass("_leave"))) {
		socket.send("{'Action':'attendance','Info':'" + localStorage.getItem("placeId") + '|' + no + "'}");
	}
}

function WebSorkct() {
	try {
		localStorage.setItem("hasNet", "false");
		var webSorkctIp = localStorage.getItem("webSorkctIp");
		if (webSorkctIp && webSorkctIp.length > 0 && typeof(WebSocket) != "undefined") {
			console.log("准备连接" + webSorkctIp);
			//实现化WebSocket对象，指定要连接的服务器地址与端口
			socket = new WebSocket("ws://" + webSorkctIp);
			socket.onopen = function() {
				if (localStorage.getItem("hasNet") == "false") {
					localStorage.setItem("hasNet", "true");
					$('.noNet').hide();
					console.log("WebSocket连接成功");
					localStorage.removeItem("classMode");
					redirect("index.html", true);
				}
				socket.send("{'Action':'open','Info':{'ClientType':'ecb','UserId':'" + getUUID() + "'}}");
				socket.send("{'Action':'autoSetMode','Info':'" + getUUID() + "'}");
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
						var ValidatePages =
							",about:blank,warning.html,welcome.html,exam.html,inclass.html,offschool.html,index.html,schoolspread.html,zouban.html,inclass_zouban.html,temp_kq.html,exam_sh.html,website.html," +
							localStorage.getItem("indexMode") + ",";
						if (ValidatePages.indexOf("," + pageName() + ",") == -1) {
							return;
						}
						if ($("body .layui-layer-content", window.frames[0].document).length > 0) {
							return;
						}
						if (localStorage.getItem("classMode") != results.info && plus) {
							plus.xueyunApi.setMode(results.info);
							console.log("跳转模式:" + results.info);
						}
						localStorage.setItem("classMode", results.info);
						//班牌模式
						switch (results.info) {
							case "1": //紧急通知
								redirect('warning.html', results.reload);
								plus.device.setVolume(1);
								return;
							case "2": //欢迎模式
								redirect('welcome.html', results.reload);
								plus.device.setVolume(1);
								return;
							case "3": //考试模式
								redirect("exam.html");
								plus.device.setVolume(0);
								return
							case "4": //上课模式
								if (localStorage.getItem("classTypeCode") == "4") {
									redirect("inclass_zouban.html");
								} else {
									redirect("inclass.html");
								}
								plus.device.setVolume(0);
								return
							case "5": //放学模式
								redirect("offschool.html");
								plus.device.setVolume(1);
								return
							case "6": //课间模式
								if (endNumTime && new Date(endNumTime) <= new Date(Date.now())) {
									GetStudentList();
								} else if (localStorage.getItem("classTypeCode") == "4") {
									redirect("zouban.html");
								} else {
									redirect("index.html");
								}
								if (plus) plus.device.setVolume(1);
								return
							case "7": //校宣模式
								redirect("schoolspread.html", results.reload);
								plus.device.setVolume(1);
								return
							case "9": //社会考试模式
								redirect("exam_sh.html");
								plus.device.setVolume(0);
								return
							case "10": //临时考勤
								redirect("temp_kq.html");
								plus.device.setVolume(0);
								return;
							case "11": //网页模式
								redirect("website.html");
								return;
						}
						break;
					case "setClass":
						GetEcbInfo();
						redirect("index.html", true);
						break;
					case "reBoot":
						if (isreboot) {
							return;
						}
						isreboot = true;
						var second = 10;
						var index = layer.confirm('班牌将在' + second + '秒后重启!', {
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
							$('.layui-layer-content').html('班牌将在' + second + '秒后重启!');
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
						checkVersion_sorket(1); //更新人脸app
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
					case "screanRequest": //截屏指令
						Screanshot();
						break;
					case "screanInterval": //连续截屏
						if (results.info != "0") {
							//已有设备在截屏,则忽略.因为会多设备发送
							if (!isScreanShot) {
								isScreanShot = setInterval(Screanshot, 3000);
							}
						} else {
							StopScreanshot();
						}
						break;
					case "getLog": //获取日志
						UploadLog(results.info);
						break;
				}
			};
			//发生了错误事件
			socket.onerror = function(e) {
				console.log("关闭重连1");
				// reconnect();
				StopScreanshot();
			};
			socket.onclose = function(e) {
				StopScreanshot();
				console.log("关闭重连2");
				localStorage.setItem("hasNet", "false");
				$('.noNet').show();
				reconnect();
			};
		} else {
			GetWebSorkct();
		}
	} catch (e) {
		console.log("catch重连");
		reconnect();
	}
}
//截屏后发送
function Screanshot() {
	var frame = $("#main").contents().find('.middle')[0];
	new html2canvas(frame, {
		scale: 0.5,
		backgroundColor: '#18533F',
		useCORS: true,
		ignoreElements: function(element) {
			if (element.className === 'btn-attence' || element.className === 'btn-index')
				return true;
		}

	}).then(function(canvas) {
		// canvas为转换后的Canvas对象
		socket.send("{'Action':'screanRespone','Info':'" + canvas.toDataURL("image/jpeg", 0.5) + "'}");
	});
}
//停止截屏
function StopScreanshot() {
	if (isScreanShot) {
		clearInterval(isScreanShot);
		isScreanShot = null;
	}
}
var attendLayer;

function CloseMsg() {
	clearTimeout(msgtimer);
	msgtimer = null;
	layer.closeAll('page');
}

function reconnect() {
	// console.log('重连');
	if (lockReconnect) return;
	lockReconnect = true;
	setTimeout(function() { //没连接上会一直重连，设置延迟避免请求过多
		WebSorkct();
		lockReconnect = false;
	}, 3000);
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
		var self = this;
		this.timeoutObj = setTimeout(function() {
			if (onlineTime) {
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
			} else {
				GetEcbInfo();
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
		cache: false,
		success: function(result) {
			if (result && result.length > 0 && result.length < 100) {
				if (result != localStorage.getItem("webSorkctIp")) {
					localStorage.setItem("webSorkctIp", result);
					console.log("链接新的websorkct");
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
//获取学生列表
function GetStudentList() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",

		data: {
			"action": "getStudentAttendByClassId",
			"PlaceId": localStorage.getItem("placeId"),
			"classId": localStorage.getItem("classId"),
			"columnId": columnId,
			"nolist": "true"
		},
		success: function(msg) {
			if (msg.obj1) {
				localStorage.setItem("classTypeCode", msg.obj1);
			}
			if (msg.obj) {
				endNumTime = msg.obj;
			} else {
				endNumTime = null;
			}
			// console.log("GetStudentList");
			//是走班页面的调用,进行页面跳转
			redirect("index.html");
		},
		error: function(e) {}
	});

}
//更改学生列表状态
function updateAttend(_userId, _stutus) {
	// if ($(".student-ul").html().length <= 0) {
	// 	return;
	// }
	// var all = parseInt($(".msg .normal").html().split('/')[1]);
	// var nomal = parseInt($(".msg .normal").html().split('/')[0]);
	// var lack = parseInt($(".msg .lack").html());
	// var late = parseInt($(".msg .late").html());
	// var stu = $('.student-ul li[stuid=' + _userId + ']');
	// if (_stutus == 1) //正常
	// {
	// 	stu.attr("class", "_nomal");
	// 	stu.find('.stuName').css("color", "green");
	// 	$(".msg .normal").html((nomal + 1) + '/' + all);
	// 	$(".msg .lack").html((lack - 1));
	// } else if (_stutus == 2) //迟到
	// {
	// 	stu.attr("class", "_late");
	// 	stu.find('.stuName').css("color", "#ffae00");
	// 	$(".msg .late").html((late + 1));
	// 	$(".msg .lack").html((lack - 1));
	// }
	// for (var i = 0; i < 5; i++) {
	// 	$('.student-ul li[stuid=' + _userId + ']').fadeOut(200).fadeIn(200);
	// }
	// //当前页面是否 行政走班模式
	// if (pageName() == "inclass_zouban.html" || pageName() == "zouban.html") {
	// 	$("#main")[0].contentWindow.Update(_userId, _stutus);
	// } else {
	// 	if (pageName() == "inclass.html" && localStorage.getItem("InClassAttendType") == 1) {
	// 		$("#main")[0].contentWindow.Update(_userId, _stutus);
	// 	}
	// 	if (msgtimer) {
	// 		clearTimeout(msgtimer);
	// 		msgtimer = setTimeout(CloseMsg, 10000);
	// 	} else {
	// 		msgtimer = setTimeout(CloseMsg, 10000);
	// 		attendLayer = layer.open({
	// 			type: 1,
	// 			title: false,
	// 			shadeClose: true,
	// 			move: false,
	// 			area: ['1650px', '900px'],
	// 			offset: ['90px', '135px'],
	// 			content: $('.msg'),
	// 			end: function() {
	// 				$('.layui-layer-shade').remove();
	// 				if (pageName() == "index.html") {
	// 					$("#main")[0].contentWindow.GetAttence();
	// 				}
	// 				if (pageName() == "inclass.html" && localStorage.getItem("InClassAttendType") != 1) {
	// 					$("#main")[0].contentWindow.GetAttence();
	// 				}
	// 				clearTimeout(msgtimer);
	// 			}
	// 		});
	// 	}
	// }
}

function time() {
	if ($(".head-right").length > 0) {
		if (t) {
			clearTimeout(t); //清除定时器
		}
		dt = new Date();
		var h = dt.getHours(); //获取时
		var m = dt.getMinutes(); //获取分
		var s = dt.getSeconds();
		var y = dt.getFullYear();
		var mon = dt.getMonth() + 1;
		var d = dt.getDate();
		var week = dt.getDay();
		var WeekName = ["星期天", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
		if (m.toString().length == 1) {
			m = "0" + m;
		}
		if (s.toString().length == 1) {
			s = "0" + s;
		}
		if (mon.toString().length == 1) {
			mon = "0" + mon;
		}
		$(".head-right span").html(h + ":" + m);
		$(".head-right .calendar li").eq(0).html(mon + "月" + d + "日 ");
		$(".head-right .calendar li").eq(1).html(WeekName[week]);
		t = setTimeout(time, 1000); //设定定时器，循环运行     
	}
}
var timer;
//条幅滚动
function Scroll() {
	if (timer) {
		clearInterval(timer);
	}
	//设置滚动速度
	timer = setInterval(function() {
		goLeft();
	}, 20);
}

function goLeft() {
	//750是根据你给的尺寸，可变的
	if (num == -$(".note-scroll span").eq(0).width() - 60) {
		num = 0;
	}
	num -= 1;
	$(".note-scroll .notecontent-scroll").css({
		left: num
	})
}

function GetNote() {
	if ($(".note-scroll span").length > 0) {
		//复位计时器
		if (timer) {
			clearInterval(timer);
			$('.notecontent-scroll').css('left', 0);
		}
		$.ajax({
			type: "get",
			url: url + "/api/ecb/api.ashx?type=Notes",
			data: {
				"action": "getSchoolNotes",
				"id": localStorage.getItem("classId"),
				pageSize: 1,
				currentPageIndex: 1
			},
			dataType: "json",
			cache: false,
			success: function(result) {
				if (result && result.code) {
					if (result.data.length > 0) {
						$(".note-scroll span").html(result.data[0].NoteContent.stripHTML());
						localStorage.setItem("NoteId", result.data[0].ID);
						// $(".note-scroll span").html("测试测试组测试测试组测试测试组测试测试组测试测试");
						if (result.data[0].NoteContent.stripHTML().length > 20) {
							Scroll();
						}
					}
				}
			}
		});
		setTimeout(GetNote, 300000);
	}
}

//加载页面后完成切换
function changeImgEnd() {
	var current = pageName();
	var iframe = document.getElementById("main");
	iframe.style.visibility = "";
	changeImg(current);
}
// //加载页面前切换背景
// function changeImgPre(url) {
// 	var iframe = document.getElementById("main");
// 	iframe.style.visibility = "hidden";
// 	setTimeout(function() {
// 		var iframe = document.getElementById("main");
// 		iframe.style.visibility = "";
// 	}, 500);
// 	changeImg(url);
// }
//根据页面切换背景
function changeImg(url) {
	url = url.toLowerCase();

	//考试模式不显示头部通告
	if (',exam.html,'.indexOf("," + url + ",") > -1) {
		$(".head-left-message").hide();
	} else {
		$(".head-left-message").show();
	}
	//是否显示导航
	var ValidatePages =
		",index.html,class.html,classtable.html,honer.html,classactivity.html,school.html,personal.html,system.html," +
		localStorage.getItem("indexMode") + ",";
	if (ValidatePages.indexOf("," + url + ",") > -1) {
		//导航效果切换
		var a = $(".main-foot").find("a[url='" + url + "']");
		if (a.length > 0) {
			a.addClass('sel').parent().siblings().find('a').removeClass('sel');
		} else {
			$(".main-foot").find('a[url]').eq(0).addClass('sel').parent().siblings().find('a').removeClass('sel');
		}
		if ($('.main-foot').is(":hidden")) {
			$('.main-foot').show();
			$('.heiban').css('background-image', 'url(images/heiban.png)');
		}
	} else {
		if ($('.main-foot').is(":visible")) {
			$('.main-foot').hide();
			$('.heiban').css('background-image', 'url(images/heiban_full.png)');
		}
	}
}