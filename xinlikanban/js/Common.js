//loading框index
var loadindex;
var reconnecttimer;
var t;
//滚动
var num = 0;
var plus;
$(function() {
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
	//预警消息
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getWarning",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg.code) {
				//清空之前与预警消息
				$(".note-scroll span").html("");
				$(".note-scroll span").append("<a class='link warning' href='SchoolWarn.html'>" +
					msg.data + "</a>");
				Scroll($(".note-scroll span").eq(0).width());
				$('.note-scroll span').addClass("warning");
				$(".note-scroll span").unbind();
			}
		}
	});
	//获取班牌名
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getEcbInfo",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg.code) {
				$(".hera-title").html(msg.data);
			}
		}
	});
	time(); //日期 时间
	GetWeather(); //天气
})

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

}

//弹窗刷卡
function swiperCard(url) {
	layer.open({
		type: 2,
		closeBtn: 0,
		title: false,
		shadeClose: true,
		move: false,
		shift: 2,
		area: ['1050px', '700px'],
		content: "swipe-card.html?url=" + url
	});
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
		if (d.toString().length == 1) {
			d = "0" + d;
		}
		$(".head-right span").html(h + ":" + m);
		$(".head-right .calendar li").eq(0).html(mon + "月" + d + "日 ");
		$(".head-right .calendar li").eq(1).html(WeekName[week]);
		t = setTimeout(time, 1000); //设定定时器，循环运行     
	}
}
var timer;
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