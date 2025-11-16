var classId_stu = localStorage.getItem("classId_stu");
//loading框index
var loadindex;
var socket;
var lockReconnect = false;
var reconnecttimer;
var t;
//滚动
var num = 0;
$(function() {
	$('body').on('tap', 'a', function() {
		if (this.href != '' && this.href != null) {
			document.location.href = this.href;
		}
	})
	//默认隐藏还是显示导航
	var isHide = localStorage.getItem("isHide");
	if (isHide == "true") {
		$("#foot-btn-navbar").hide();
		$(".navbar-mask").show();
		$(".navbar").show();
	} else if (isHide == "false") {
		$(".navbar-mask").hide();
		$(".navbar").hide();
		$("#foot-btn-navbar").show();
	}
	//时间
	time();
	//天气
	GetWeather();
	//通知公告
	GetNote();
	//班级信息
	gettitle();
	//流动红旗
	GetRedFlag();
	//导航栏显示
	$("#foot-btn-navbar").click(function(e) {
		ShowBottom();
		e.stopPropagation();
	});
	//10秒没有操作隐藏导航
	var hidetimer = setTimeout(HideBottom, 10000);
	$("body").on("touchstart", function(e) {
		HideBottom();
		clearTimeout(hidetimer);
		hidetimer = setTimeout(HideBottom, 10000);
	});
	$(".navbar").on("touchstart", function(e) {
		e.stopPropagation();
	});
	$(".note-scroll").click(function() {
		redirect("school-note-show.html");
	});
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

	//考勤
	$('.btn-attence').click(function() {
		var AttendanceMode = localStorage.getItem("AttendanceMode");
		if (AttendanceMode != "4") {
			var attence_url = "attence.html";
			layer.open({
				type: 2,
				title: false,
				shadeClose: true,
				move: false,
				shift: 2,
				area: ['1650px', '900px'],
				content: attence_url,
				end: function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}
			});
		} else {
			var _currentPage = parent.pageName();
			if (_currentPage == "exam.html") {
				plus.faceHelper.FaceRecognitionExtend(url, placeId, 2, "", getUUID(), function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}, function() {});
			} else {
				plus.faceHelper.FaceRecognitionExtend(url, placeId, 1, "", getUUID(), function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}, function() {});
			}
		}

	})

})
// 设置ajax加载时效果
function setAjaxLoading() {
	var _loading = $('#ajaxLoading');
	var _loadingShade = $('#ajaxShade');
	if (_loading.length < 1) {
		_loading = $(
				'<div class="ajaxLoading" id="ajaxLoading"><div class="ajaxContent"><i class="ico"></i>加载中</div></div>')
			.hide();
		$("body").append(_loading);
	}
	if (_loadingShade.length < 1) {
		_loadingShade = $('<div class="ajaxShade" id="ajaxShade"></div>').hide();
		$("body").append(_loadingShade);
	}
	$(window).resize(function() {
		setLoadingPosition();
	});

	function setLoadingPosition() {
		var winWidth = $(window).width();
		var winHeight = $(window).height();
		var _width = _loading.width();
		var _height = _loading.height();
		_loading.css({
			"left": (winWidth / 2 - _width / 2),
			"top": (winHeight / 2 - _height / 2)
		});
	}
	$(document).ajaxSend(function() {
		setLoadingPosition();
		_loadingShade.show();
		_loading.show();
	});
	$(document).ajaxStop(function() {
		_loadingShade.hide();
		_loading.hide();
	});
	$(document).ajaxError(function() {
		_loadingShade.hide();
		_loading.hide();

	});
};

//隐藏导航
function HideBottom() {
	if ($("#foot-btn-navbar").is(":hidden") && !$('.foot').is(":animated")) {
		$('.foot').animate({
			bottom: '-200px'
		}, 200, function() {
			$(".navbar-mask").hide()
			$(".navbar").hide();
			$("#foot-btn-navbar").show();
			$('.foot').css("bottom", 0);
			localStorage.setItem("isHide", false);
		})
	}
}

function ShowBottom() {
	if ($(".navbar").is(":hidden")) {
		$('.foot').css("bottom", -200);
		$("#foot-btn-navbar").hide();
		$(".navbar-mask").show();
		$(".navbar").show();
		$('.foot').animate({
			bottom: '0px'
		}, 200);
		localStorage.setItem("isHide", true);
	}
}
// 打开弹出层
function openWindow(layer, url) {
	window.location.href = url;
	//var height = $(window).height();
	//var width = $(window).width();
	//var index = layer.open({

	//    type: 2,
	//    title: false,
	//    shadeClose: false,
	//    move: false,
	//    scrollbar: false,
	//    closeBtn: 0,
	//    shift: 0,
	//    area: [width + "px", height + "px"],
	//    content: url
	//});
	//layer.full(index);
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
//条幅滚动
function Scroll() {
	//设置滚动速度
	var timer = setInterval(function() {
		goLeft();
	}, 20);
	//设置鼠标经过时滚动停止
	$(".head-left").hover(function() {
			clearInterval(timer);
		},
		function() {
			timer = setInterval(function() {
				goLeft();
			}, 20);
		})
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
//预加载
function lazyimg(url) {
	// 	var img = new Image();
	// 	img.src = url;
	// 	if(img.complete) {
	// 		$("body").css("cssText", "background-image:url(" + img.src + ") !important");
	// 	} else {
	// 		img.onload = function() {
	// 			$("body").css("cssText", "background-image:url(" + img.src + ") !important");
	// 		}
	// 	}
}

function GetRedFlag() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XWRZ",
		data: {
			"action": "GetRedFlag",
			"id": classid
		},
		dataType: "json",
		success: function(msg) {
			if (msg && msg.code) {
				$('.redFlag').css("display", "inline-block");
			}
		}
	})
}

function gettitle() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		data: {
			"action": "getClassInfo",
			"id": classid
		},
		success: function(msg) {
			if (msg.data) {
				$(".head-left-class span").html(msg.data.className);
				$(".head-left-class ul li").eq(1).html(msg.data.classCount + "人");
			}
		}
	});
}

function GetNote() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Notes",
		data: {
			"action": "getSchoolNotes",
			"id": classid,
			pageSize: 1,
			currentPageIndex: 1
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if (result && result.code) {
				if (result.data.length > 0) {
					$(".note-scroll span").html(result.data[0].NoteContent.stripHTML());
					Scroll($(".note-scroll span").eq(0).width());

				}
			}
		}
	});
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
		area: ['1150px', '700px'],
		content: "swipe-card.html?url=" + url
	});
}