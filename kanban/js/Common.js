//loading框index
var loadindex;
var reconnecttimer;
var t;
//滚动
var num = 0;
var timeList = new Array();
var plus;
$(function() {
	//时间
	time();
	//天气
	GetWeather();
	// 通知公告
	GetNote();
	//学校考勤预警
	GetWarn();
	//学校信息
	GetSchoolInfo();
	//获取学校课表时间配置
	getSchoolTimeConfig();
	//获取未读留言
	getGuestNum();
	$('body').on('tap', 'a', function() {
		if (this.href != '' && this.href != null) {
			document.location.href = this.href;
		}
	})
	// 返回按钮
	$('.back,.btn-back').click(function() {
		if ($(this).attr("url") && $(this).attr("url").length > 0) {
			redirect($(this).attr("url"));
		} else {
			history.back(-1);
		}
	});
	//返回首页
	$('.btn-index').click(function() {
		if (parent.heartCheck) {
			parent.heartCheck.reset().start();
		}
		redirect('index.html');
	});

	//菜单
	$('.menu0').click(function() {
		if ($('div.menu').hasClass('bc')) {
			$('div.menu').removeClass('bc');
			$('.menu ul').animate({
				left: "-=870px"
			}, 700);
		} else {
			$('.menu ul').animate({
				left: "+=870px"
			}, 700);
			$('div.menu').addClass('bc');
		}
	});
})

function getGuestNum() {
	if ($(".menu")) {
		$.ajax({
			type: "get",
			url: url + "/api/ecb/api.ashx?type=Exam",
			data: {
				"action": "getMsgNoRead",
				"columnId": columnId
			},
			success: function(msg) {
				if (msg.code) {
					$('.menu').attr("content-after",msg.data).addClass("showNum");
				}else{
					$('.menu').removeClass("showNum")
				}
			}
		});
	}
}

function networkChange() {
	layer.alert('成功连接WIFI <br> 程序即将重启', {
		icon: 1,
		title: false,
		closeBtn: 0,
		btn: ['重启'],
		area: ['390px', '200px'],
		success: function(layero, index) {
			var num = layero.find(".layui-layer-btn a").length;
			layero.find(".layui-layer-btn a").css("width", 100 / num + "%");
		},
		yes: function(index, layero) {
			jsHelper.reboot();
			layer.close(index);
		}
	});
}

// 打开弹出层
function openWindow(layer, url) {
	window.location.href = url;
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
		//上课后 刷新异常通知数据
		var index = $.inArray(h + ":" + m, timeList); //结果：index=1
		if (index >= 0 && s == "00") {
			GetWarn();
		}
		t = setTimeout(time, 1000); //设定定时器，循环运行     
	}
}
var scorlltimer;
//条幅滚动
function Scroll() {
	if (scorlltimer) {
		return;
	}
	//设置滚动速度
	scorlltimer = setInterval(function() {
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
		$.ajax({
			type: "get",
			url: url + "/api/ecb/api.ashx?type=Notes",
			data: {
				"action": "getSchoolNotes",
				"columnId": columnId,
				pageSize: 1,
				currentPageIndex: 1
			},
			dataType: "json",
			cache: false,
			success: function(result) {
				if (result && result.code) {
					if (result.data.length > 0 && $(".note-scroll span").length > 0) {
						$(".note-scroll span").html(result.data[0].NoteContent.stripHTML());
						Scroll();
						$('.note-scroll span').removeClass("warning");
						$(".note-scroll span").click(function() {
							location.href = "school-note-show.html?id=" + result.data[0].ID;
						});
					}
				}
			}
		});
	}
}
//预警
function GetWarn() {
	if ($(".note-scroll span").length > 0) {
		$.ajax({
			type: "get",
			url: url + "/api/ecb/api.ashx?type=Attendance",
			data: {
				"action": "getSchoolWarn",
				"columnId": columnId
			},
			dataType: "html",
			cache: false,
			
			success: function(result) {
				if (result.length > 0) {
					$(".note-scroll span").html("<a class='link warning' href='SchoolWarn.html'>" + result
						.stripHTML() + "</a>");
					Scroll();
					$('.note-scroll span').addClass("warning");
					$(".note-scroll span").unbind();
				}
			}
		});
	}
}
//获取学校信息
function GetSchoolInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolInfo",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code) {
				$('.head-school').html("<span>" + msg.obj + "</span>");
				$('.motto').html(msg.obj2);
				$('.school-content').html(msg.obj1.stripHTML());
			}
		}
	});
}
//获取学校课表时间配置
function getSchoolTimeConfig() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TimeTable",
		data: {
			"action": "getSchoolTimeConfig",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function(i, time) {
					timeList[i] = time;
				});
			}
		}
	});
}
//预加载
function lazyimg(url) {

}

//弹窗刷卡
function swiperCard(url) {
	layer.open({
		type: 2,
		title: false,
		closeBtn: 0,
		shadeClose: true,
		move: false,
		shift: 2,
		area: ['1050px', '700px'],
		content: "swipe-card.html?url=" + url
	});
}