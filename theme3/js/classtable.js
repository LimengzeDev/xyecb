var now = new Date();
$(function() {
	ValidateLogin();
	RedirectTimer(30000);
	getWeek(now, 0);
	getAllTimetable();
	$("#back-btn").click(function() {
		var li = $(".middle-attence-title ul").find("li[week='1']");
		getWeek(new Date(li.attr("date")), -7);
	})
	$("#next-btn").click(function() {
		var li = $(".middle-attence-title ul").find("li[week='1']");
		getWeek(new Date(li.attr("date")), 7);
	})
	//日期点击事件
	$(".middle-attence-title ul li[week]").click(function() {
		if (!$(this).hasClass("blg1")) {
			$(this).siblings().removeClass("blg1");
			$(this).addClass("blg1");
			//获取课表
			getTimetable($(this).attr("date"));
		}
	});
	//tap页点击事件
	$('.taps li').click(function() {
		var index = $('.taps li').index($(this));
		if (!$('.main-content>div').eq(index).is(":visible")) {
			$(this).addClass('sel').siblings().removeClass('sel');
			$('.main-content>div').hide();
			$('.main-content>div').eq(index).show();
		}
	})
	//从首页课表跳转过来
	if(window.parent.document.getElementById("main").contentWindow.location.href.split("=")[1]=="allTable")
	{
		$('.taps li').first().click();
	}
	//课堂考勤点击事件
	$('.middle-right ul li').click(function() {
		var tips = $(this).attr("tips");
		if (tips && tips.length > 0) {
			var width = "auto";
			if ($(this).attr("tips").length > 30) {
				width = "500px";
			}
			layer.open({
				content: [tips, this],
				type: 4,
				shadeClose: true,
				//time: 20000, 
				closeBtn: 0,
				area: width
			});
		}
	})
})

// 获取当天课表
function getTimetable(date) {
	$('table.timetable').empty();
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getSubjectInfoByClassId&type=TimeTable',
		data: {
			id: placeId,
			datetime: date
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if (result && result.code) {
				var index = 1;
				$.each(result.data, function(i, n) {
					var _tr = $(
						"<tr><td class='duration'></td><td class='course-content'><span class='subject'></span><span class='subjectTea'></span></td></tr>"
					);
					_tr.find('.subject').html(n.subjectName);
					_tr.find('.duration').html(n.startTime + "-" + n.endTime);
					_tr.find('.subjectTea').html(n.teacherName);
					_tr.attr("teacherUserId", n.teacherUserId);
					_tr.attr("subjectNo", n.subjectNo);
					$('table.timetable').append(_tr);
					index++;
				});
				var exist = false;
				if (now.Format("yyyy-MM-dd") == date) {
					$('table.timetable tr').each(function(i, tr) {
						var _tr = $(tr);
						var _times = _tr.find('td.duration').html().split('-');
						_tr.removeClass("actives");
						if (_times.length > 1) {
							var stime = _times[0];
							var etime = _times[1];
							// 判断是否在时间之内
							if ($.IsNowInInterval(stime, etime)) {
								_tr.addClass("actives");
								exist = true;
							} else {
								if (!exist) {
									// 当前的
									var curTime = $.getDisplayDate();
									var _timeNow = curTime.hour + ':' + curTime.minutes;
									// 判断是否在开始时间之前
									if ($.compareTime(stime, _timeNow)) {
										_tr.addClass("actives");
										exist = true;
									}
								}
							}
						}
					});
				}
				//不存在正在上课
				if (!exist) {
					$('table.timetable tr').removeClass("actives");
					// $('table.timetable tr').eq(0).addClass("actives");
				}
				GetClassAttence();
				//点击效果
				$('table.timetable tr').click(function() {
					if (!$(this).hasClass("actives")) {
						$('table.timetable tr').removeClass("actives");
						$(this).addClass("actives");
					}
					GetClassAttence();
				})
			} else {
				$('table.timetable').append('<tr><td colspan="2" style="padding-left:150px;">未获取到信息！</td></tr>');
			}
		},
		error: function(a, b, c) {
		}
	});
};

function GetAttence() {
	GetClassAttence();
}
//获取课堂考勤信息
function GetClassAttence() {
	if($("table.timetable tr.actives").length==0){
			return
		}
	//当前几号
	var _times = $("table.timetable tr.actives").find('td.duration').html().split('-');
	var starttime = _times[0];
	//选中时间
	var date = $(".middle-attence-title ul li[week].blg1").attr("date");
	if (!date || !starttime) {
		return;
	}
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendance",
			"id": placeId,
			"datetime": date + " " + starttime
		},
		success: function(msg) {
			$(".student-ul").html("");
			if(msg.data) {
				if(msg.data.length > 0) {
					var nomal=0;
					var lack=0;
					var late=0;
					var leave=0;
					//给ul填充数据
					$(msg.data).each(function(i) {
						//默认图片
						var photo = "images/index/student_photo.png";
						if(this.Photo && this.Photo.length > 0) {
							photo = webUrl + this.Photo
						}
						//正常
						if(this.attendStatus==1)
						{
							var li = $("<li><div class='photo'></div><div style='color:white;margin-top:8px' class='stuName'></div></li>");
							nomal++;
						}
						//迟到
						else if(this.attendStatus==2)
						{
							var li = $("<li><div class='photo'></div><div style='color:#E8E500;margin-top:8px' class='stuName'></div></li>");
							late++;
						}
						//请假
						else if(this.leave)
						{
							var li = $("<li><div class='photo'></div><div style='color:#00BAFF;margin-top:8px' class='stuName'></div></li>");
							leave++;
						}
						//缺卡
						else if(this.attendStatus==3)
						{
							var li = $("<li><div class='photo'></div><div style='color:#888888;margin-top:8px' class='stuName'></div></li>");
							lack++;
						}
						li.attr('stuid', this.ID).find('.photo').css("background-image", "url('" + photo + "')");
						li.find('.stuName').html(this.StudentName);
						$(".student-ul").append(li);
					});
					$(".middle-right .normal").html(nomal+'/'+msg.data.length);
					$(".middle-right .lack").html(lack);
					$(".middle-right .late").html(late);
					$(".middle-right .leave").html(leave);
				}
			}
		}
	});
}
//获取每周日期
function getWeek(date, num) {
	var nowDayOfWeek = date.getDay() == 0 ? 7 : date.getDay(); //本周的第几天
	var nowDay = date.getDate(); //当前日
	var nowMonth = date.getMonth();
	var nowYear = date.getYear(); //当前年
	nowYear += (nowYear < 2000) ? 1900 : 0; //
	//本周开始时间
	var weekStartDate = new Date(nowYear, nowMonth, nowDay - nowDayOfWeek + num);
	//是否当天
	var isNow = false;
	$(".middle-attence-title ul").find("li[week]").removeClass("blg1").removeClass("blg1");
	for (var i = 0; i < 7; i++) {
		var day = new Date(weekStartDate.setDate(weekStartDate.getDate() + 1));
		var li = $(".middle-attence-title ul").find("li[week='" + day.getDay() + "']");
		li.find("div").html(day.Format("M月dd日"));
		li.attr("date", day.Format("yyyy-MM-dd"));
		if (now.Format("yyyy-MM-dd") == li.attr("date")) {
			li.addClass("blg1").siblings().removeClass("blg1");
			getTimetable(li.attr("date"));
			isNow = true;
		}
	}
	//不存在当前天,默认星期一
	if (!isNow) {
		li = $(".middle-attence-title ul").find("li[week='1']");
		li.addClass("blg1").siblings().removeClass("blg1");
		getTimetable(li.attr("date"));
	}
}

function getAllTimetable() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?type=TimeTable',
		data: {
			"action": "getTswkSubjectList",
			"id": placeId
		},
		dataType: "json",
		cache: false,
		success: function(msg) {
			if (msg && msg.code) {
				var tr = "";
				for (var i = 0; i < msg.listTimes.length; i++) {
					var time = msg.listTimes[i].split('-');
					tr += "<tr><td><span class='datetime'>" + time[0] + "-" + time[1] + "</span></td>";
					for (var j = 1; j <= 7; j++) {
						tr += "<td><span></span></td>";
					}
					tr += "</tr>";
				}
				$(".classtable table").append(tr);
				//填充数据
				$.each(msg.data, function(i) {
					if (msg.data[i].length > 0) {
						for (var j = 0; j < msg.data[i].length; j++) {
							var item = $(".classtable table tr:eq(" + msg.data[i][j].number + ") td:eq(" + msg.data[i][j].week +
								") span");
							if (item) {
								if (typeof(msg.data[i].subjectName)) {
									item.html(msg.data[i][j].subjectName+'<br/>'+msg.data[i][j].teacherName);
								}
							}
						}
					}
				});

			}
		}
	});
}
