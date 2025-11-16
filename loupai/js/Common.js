//loading框index
var loadindex;
var reconnecttimer;
var t;
//滚动
var num = 0;
var plus;
$(function() {
	//时间
	time();
	//天气
	GetWeather();
		//学校信息
	GetSchoolInfo();

	// 返回按钮
	$('.back,.btn-back').click(function() {
		history.back(-1);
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
		layer.open({
			type: 2,
			title: false,
			shadeClose: true,
			move: false,
			shift: 2,
			area: ['1650px', '900px'],
			content: "attence.html",
			end: function() {
				if (typeof(GetAttence) == "function") {
					GetAttence();
				}
			}
		});
	})
	/*	//WebSorkct
		sorkcttimer = setTimeout(WebSorkct, 60000);
		$('body').on("click", function() {
			clearTimeout(sorkcttimer);
			sorkcttimer = setTimeout(WebSorkct, 60000);
		})*/
})
// 设置ajax加载时效果
function setAjaxLoading() {
	var _loading = $('#ajaxLoading');
	var _loadingShade = $('#ajaxShade');
	if (_loading.length < 1) {
		_loading = $('<div class="ajaxLoading" id="ajaxLoading"><div class="ajaxContent"><i class="ico"></i>加载中</div></div>')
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
		if (h.toString().length == 1) {
			h = "0" + h;
		}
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
	}, 40);
	//设置鼠标经过时滚动停止
	$(".head-left").hover(function() {
			clearInterval(timer);
		},
		function() {
			timer = setInterval(function() {
				goLeft();
			}, 40);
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



function noticeUp(obj, top, time) {
	$(obj).animate({
		marginTop: top
	}, time,"linear", function() {
		$(this).css({
			marginTop: "0"
		}).find(":first").appendTo(this);
	})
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
				$('.head-school').html(  msg.obj  );
				$('.motto').html(msg.obj2);
				//点击进入学校介绍页面
				$(".head-school span").click(function() {
					location.href = "schoolDesc.html";
				});
			}
		}
	});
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
//弹窗刷卡
function swiperCard(url) {
	if ($('.content').width() < 768) {
		layer.open({
			type: 2,
			title: false,
			closeBtn:0,
			shadeClose: true,
			move: false,
			shift: 2,
			area: ['550px', '700px'],
			content: "swipe-card.html?url=" + url
		});
	} else {
		layer.open({
			type: 2,
			title: false,
			closeBtn:0,
			shadeClose: true,
			move: false,
			shift: 2,
			area: ['700px', '466px'],
			//			area: ['1050px', '700px'],
			content: "swipe-card.html?url=" + url
		});
	}
}
