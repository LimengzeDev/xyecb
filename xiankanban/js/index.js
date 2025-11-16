var isfirst = true;

$(function() {
	if (plus) {
		Bind();
	} else {
		document.addEventListener("plusready", function() {
			Bind();
		})
	}
})

setInterval(function() {
	Bind();
	isfirst = false;
}, 60000);

function Bind() {
	// 获取各大学校的异常情况
	getEverySchoolWarn();
	//设备数量
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		dataType: 'json',
		data: {
			"action": "getBrandeStatus",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".sum .BrandeCount").html(msg.all);
				$(".on .BrandeCount").html(msg.Online);
				$(".off .BrandeCount").html(msg.Offline);
				if (msg.all == "0") {
					time(0, document.querySelector(".sum .left-content"), document.querySelector(".sum .right-content"), 0);
					time(0, document.querySelector(".on .left-content"), document.querySelector(".on .right-content"), 0);
					time1(0, document.querySelector(".off .left-content"), document.querySelector(".off .right-content"), 0);
				} else {
					//第一次加载
					if (isfirst) {
						time(0, document.querySelector(".sum .left-content"), document.querySelector(".sum .right-content"), 360);
						time(0, document.querySelector(".on .left-content"), document.querySelector(".on .right-content"), parseInt(
							msg.Online / msg.all * 360));
						time1(0, document.querySelector(".off .left-content"), document.querySelector(".off .right-content"),
							parseInt(msg.Offline / msg.all * 360));
					}
					//定时刷新
					else {
						var _Online = parseInt(msg.Online / msg.all * 360);//开机
						if (_Online > 180) {
							document.querySelector(".on .left-content").setAttribute('style', 'transform: rotate(180deg)');
							document.querySelector(".on .right-content").setAttribute('style', 'transform: rotate(' + (_Online - 180) + 'deg)');
						} else {
							document.querySelector(".on .right-content").setAttribute('style', 'transform: rotate(0deg)');
							document.querySelector(".on .left-content").setAttribute('style', 'transform: rotate(' + _Online + 'deg)');
						}
						var _Offline = parseInt(msg.Offline / msg.all * 360);//关机
						
						if(_Offline<=180){
							document.querySelector(".off .left-content").setAttribute('style', 'transform: rotate(0deg)');
							document.querySelector(".off .right-content").setAttribute('style', 'transform: rotate(' + (360 - _Offline) + 'deg)');
						} else {
							document.querySelector(".off .right-content").setAttribute('style', 'transform: rotate(180deg)');
							document.querySelector(".off .left-content").setAttribute('style', 'transform: rotate(' + (180 - _Offline) + 'deg)');
							
						}
						
					}

				}
			}
		}
	});
	//考勤统计
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		dataType: 'json',
		data: {
			"action": "getCityAttendance",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".sum .total span").html(msg.all);
				$(".zhengc .number").html(msg.normal + "人");
				$(".chid .number").html(msg.late + "人");
				$(".qingj .number").html(msg.leave + "人");
				$(".weidk .number").html(msg.lack + "人");

				$(".zhengc .value").html(msg.normalstrip + "%");
				$(".chid .value").html(msg.latetsrip + "%");
				$(".qingj .value").html(msg.leavestrip + "%");
				$(".weidk .value").html(msg.lackstrip + "%");
				//413 是着色的完整长度
				$(".zhengc .count").css("width", (413 * msg.normalstrip / 100) + "px");
				$(".chid .count").css("width", (413 * msg.latetsrip / 100) + "px");
				$(".qingj .count").css("width", (413 * msg.leavestrip / 100) + "px");
				$(".weidk .count").css("width", (413 * msg.lackstrip / 100) + "px");
			}
		}
	});
	//内容数量
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		dataType: 'json',
		data: {
			"action": "getCountyContentRank",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg.code) {
				$(".CountyContentRank div").html(msg.CountyContentRank);
				$(".avgFrequency div").html(msg.avgFrequency);
			}
		}
	});
	//APP激活总数
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=AppUseInfo",
		dataType: 'json',
		data: {
			"action": "getAppUseCount",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".activation .value span").html(msg.total);
			}
		}
	});
	//功能室 使用次数
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		dataType: 'json',
		data: {
			"action": "getSchoolFunctionRoomUsageStatistics",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg && msg != null && msg.code == 1) {
				$(".function .value span").html(msg.CountySum);
			}
		}
	});

}

function time(angle, leftContent, rightContent, degrees) {
	var timerId = setInterval(function() {
		angle += 2;
		//角度 筏值
		if (angle > degrees) {
			clearInterval(timerId);
		} else {
			if (angle > 180) {
				rightContent.setAttribute('style', 'transform: rotate(' + (angle - 180) + 'deg)');
			} else {
				leftContent.setAttribute('style', 'transform: rotate(' + angle + 'deg)');
			}
		}
	}, 8);
}

function time1(angle, leftContent, rightContent, degrees) {
	var timerId = setInterval(function() {
		angle += 2;
		//角度 筏值
		if (angle > degrees) {
			clearInterval(timerId);
		} else {
			if (angle <= 180) {
				rightContent.setAttribute('style', 'transform: rotate(' + (360 - angle) + 'deg)');
			} else {
				leftContent.setAttribute('style', 'transform: rotate(' + (180 - angle) + 'deg)');
			}
		}
	}, 8);
}

function getEverySchoolWarn() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		dataType: 'json',
		data: {
			"action": "getEverySchoolWarn",
			"columnId": columnId,
			"webUrl":webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				//清空之前与预警消息
				$(".note-scroll span").html("");
				//考勤异常
				if (msg.Attendance.length > 0) {
					$("div.head-bottom").addClass("sel");
					for (var index = 0; index < msg.Attendance.length; index++) {
						$(".note-scroll span").append("<span style='padding-right:100px;'>" + msg.Attendance[index] + "</span>");
					}

				} else if (msg.Leave.length <= 0 && $(".note-scroll span").html().length <= 0) {
					$("div.head-bottom").removeClass("sel");
				}
				//请假异常
				if (msg.Leave.length > 0) {
					$("div.head-bottom").addClass("sel");
					for (var index = 0; index < msg.Leave.length; index++) {
						$(".note-scroll span").append("<span style='padding-right:100px;'>" + msg.Leave[index] + "</span>");
					}
				} else if (msg.Leave.length <= 0 && $(".note-scroll span").html().length <= 0) {
					$("div.head-bottom").removeClass("sel");
				}
				//开关机异常
				if (msg.Device.length > 0) {
					$("div.head-bottom").addClass("sel");
					for (var index = 0; index < msg.Device.length; index++) {
						$(".note-scroll span").append("<span style='padding-right:100px;'>" + msg.Device[index] + "</span>");
					}

				} else if (msg.Leave.length <= 0 && $(".note-scroll span").html().length <= 0) {
					$("div.head-bottom").removeClass("sel");
				}
				//上传课表异常
				if (msg.TimeTable.length > 0) {
					$("div.head-bottom").addClass("sel");
					for (var index = 0; index < msg.TimeTable.length; index++) {
						$(".note-scroll span").append("<span style='padding-right:100px;'>" + msg.TimeTable[index] + "</span>");
					}
				} else if (msg.Leave.length <= 0 && $(".note-scroll span").html().length <= 0) {
					$("div.head-bottom").removeClass("sel");
				}
				if(isfirst)
				{
					Scroll($(".note-scroll span").eq(0).width());
					$('.note-scroll span').addClass("warning");
					$(".note-scroll span").unbind();
				}else{
					goLeft();
				}
				
			}
		}
	});
}
