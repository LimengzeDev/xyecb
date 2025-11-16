var now = new Date();
$(function() {
	ValidateLogin();
	RedirectTimer(30000);
	getWeek(now, 0);
	$("#back-btn").click(function() {
		var li = $(".middle-timetable-title ul").find("li[week='1']");
		getWeek(new Date(li.attr("date")), -7);
	})
	$("#next-btn").click(function() {
		var li = $(".middle-timetable-title ul").find("li[week='1']");
		getWeek(new Date(li.attr("date")), 7);
	})
	//日期点击事件
	$(".middle-timetable-title ul li[week]").click(function() {
		$(this).siblings().removeClass("select");
		if (!$(this).hasClass("blg1")) {
			$(this).addClass("select");
		}
		//获取课表
		getTimetable($(this).attr("date"));
	});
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
						"<tr><td class='duration'></td><td class='decorate'></td><td class='course-content'><span class='subject'></span><span class='subjectTea'></span></td></tr>"
						);
					_tr.find('.subject').html(n.subjectName);
					_tr.find('.duration').html(n.startTime + "<br>" + n.endTime);
					_tr.find('.decorate').html("<i class='dot'></i>");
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
						var _times = _tr.find('td.duration').html().split('<br>');
						_tr.removeClass("actives");
						if (_times.length > 1) {
							var stime = _times[0];
							var etime = _times[1];
							// 判断是否在时间之内
							if ($.IsNowInInterval(stime, etime)) {
								_tr.addClass("actives");
								GetTeacher(_tr);
								exist = true;
							} else {
								if (!exist) {
									// 当前的
									var curTime = $.getDisplayDate();
									var _timeNow = curTime.hour + ':' + curTime.minutes;
									// 判断是否在开始时间之前
									if ($.compareTime(stime, _timeNow)) {
										_tr.addClass("actives");
										GetTeacher(_tr);
										exist = true;
									}
								}
							}
						}
					});
				}
				//不存在正在上课
				if (!exist) {
					CleanPage();
				}
				//默认选中第一节课

				if (now.Format("yyyy-MM-dd") != date) {
					$('table.timetable tr').removeClass("select");
					$('table.timetable tr').eq(0).addClass("select");
					GetTeacher($('table.timetable tr').eq(0));
				}
				//点击效果
				$('table.timetable tr').click(function() {
					$('table.timetable tr').removeClass("select");
					if (!$(this).hasClass("actives")) {
						$(this).addClass("select");
					}
					GetTeacher(this);
				})
			} else {
				$('table.timetable').append(
					'<tr><td colspan="3" style="padding-left:150px;">未获取到信息！</td></tr>');
			}
		},
		error: function(a, b, c) {}
	});
};

function CleanPage() {
	$(".middle-middle .teacher").html('暂无');
	$(".middle-middle .subject").html('');
	$(".tab-teacher  .Summary").html('');
	$(".tab-teacher .photo").css("background-image", "url(images/index/menu_teacher1.png)");
	$(".homework").empty();
	$(".class-duty ul").empty();
	$(".lack .content ul").empty();
	$(".late .content ul").empty();
	$(".tea-sign").html('缺卡');
}
//获取教师信息
function GetTeacher(tr) {
	$(".middle-middle .subject").html($(tr).find(".subject").html());
	//初始化
	$(".tab-teacher .teacher").html('暂无');
	$(".tab-teacher  .Summary").html('');
	$(".tab-teacher .photo").css("background-image", "url(images/index/menu_teacher1.png)");
	var subjectNo = $(tr).attr("subjectNo");
	//当前课程时间
	var _times = $(tr).find('td.duration').html().split('<br>');
	var starttime = _times[0];
	//获取考勤
	//选中时间
	var date = $(".middle-timetable-title ul li[week].select").attr("date");
	if (!date) {
		date = $(".middle-timetable-title ul li[week].blg1").attr("date");
	}
	$('a.teadetails').attr('href', 'teadetails.html?teaid=' + $(tr).attr("teacheruserid"));
	GetAttence(new Date(date + " " + starttime));
	//getClassInfo();
}

//获取考勤信息
function GetAttence(time) {
	if (!time) {
		time = new Date();
	}
	$(".class-duty ul").empty();
	$(".lack .content ul").empty();
	$(".late .content ul").empty();
	$(".tea-sign").html('缺卡');
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendance",
			"id": placeId,
			datetime: time.Format("yyyy-MM-dd HH:mm")
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if (result.data) {
				var nomal = 0;
				var lack = 0;
				var late = 0;
				var leave = 0;
				//给ul填充数据
				$(result.data).each(function(i) {
					//默认图片
					var photo = "images/index/student_photo.png";
					if (this.Photo && this.Photo.length > 0) {
						photo = webUrl + this.Photo
					}
					//正常
					if (this.attendStatus == 1) {
						nomal++;
					}
					//迟到
					else if (this.attendStatus == 2) {
						$(".late .content ul").append("<li>" + this.StudentName + "</li>");
						late++;
					}
					//请假
					else if (this.leave) {
						leave++;
					}
					//缺卡
					else if (this.attendStatus == 3) {
						$(".lack .content ul").append("<li>" + this.StudentName + "</li>");
						lack++;
					}
				});
				$(".class-duty ul").append("<li>应到:" + result.data.length + "人</li>");
				$(".class-duty ul").append("<li>实到:" + (result.data.length - lack) + "人</li>");
				$(".class-duty ul").append("<li>准时:" + nomal + "人</li>");
				$(".class-duty ul").append("<li>迟到:" + late + "人</li>");
				$(".class-duty ul").append("<li>缺卡:" + lack + "人</li>");
				$(".class-duty ul").append("<li>请假:" + leave + "人</li>");
			}
			//教师考勤
			if (result.obj1) {
				if (result.obj1.photo) {
					$(".tab-teacher .photo").css("background-image", "url(" + webUrl + result.obj1.photo +
						")");
				}
				if (result.obj1.UserSummary) {
					if (result.obj1.UserSummary.length > 28) {
						$(".tab-teacher  .Summary").html(result.obj1.UserSummary.substring(0, 28) + "...");

					} else {
						$(".tab-teacher  .Summary").html(result.obj1.UserSummary);
					}
				}
				$(".tab-teacher .teacher").html(result.obj1.teacherName);
				$(".tea-sign").html(result.obj1.ClassStatus);
			}
		}
	})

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
	$(".middle-timetable-title ul").find("li[week]").removeClass("blg1").removeClass("select");
	for (var i = 0; i < 7; i++) {
		var day = new Date(weekStartDate.setDate(weekStartDate.getDate() + 1));
		var li = $(".middle-timetable-title ul").find("li[week='" + day.getDay() + "']");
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
		li = $(".middle-timetable-title ul").find("li[week='1']");
		li.addClass("select").siblings().removeClass("select");
		getTimetable(li.attr("date"));
	}
}
