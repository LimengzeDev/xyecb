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
		if(!$(this).hasClass("blg1")) {
			$(this).siblings().removeClass("blg1");
			$(this).addClass("blg1");
			//获取课表
			getTimetable($(this).attr("date"));
		}
	});
	//tap页点击事件
	$('.taps li').click(function() {
		var index = $('.taps li').index($(this));
		if(!$('.main-content>div').eq(index).is(":visible")) {
			$(this).addClass('sel').siblings().removeClass('sel');
			$('.main-content>div').hide();
			$('.main-content>div').eq(index).show();
		}
	})
	//课堂考勤点击事件
	$('.middle-right ul li').click(function() {
		var tips = $(this).attr("tips");
		if(tips && tips.length > 0) {
			var width = "auto";
			if($(this).attr("tips").length > 30) {
				width = "450px";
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
			if(result && result.code) {
				var index = 1;
				$.each(result.data, function(i, n) {
					var _tr = $(
						"<tr><td class='num'>第" + (i + 1) + "节</td><td class='duration icon-clock'></td><td class='subject'></td><td class='subjectTea'></td></tr>"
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
				if(now.Format("yyyy-MM-dd") == date) {
					$('table.timetable tr').each(function(i, tr) {
						var _tr = $(tr);
						var _times = _tr.find('td.duration').text().split('-');
						_tr.removeClass("actives");
						if(_times.length > 1) {
							var stime = _times[0];
							var etime = _times[1];
							// 判断是否在时间之内
							if($.IsNowInInterval(stime, etime)) {
								_tr.addClass("actives");
								exist = true;
							} else {
								if(!exist) {
									// 当前的
									var curTime = $.getDisplayDate();
									var _timeNow = curTime.hour + ':' + curTime.minutes;
									// 判断是否在开始时间之前
									if($.compareTime(stime, _timeNow)) {
										_tr.addClass("actives");
										exist = true;
									}
								}
							}
						}
					});
				}
				//不存在正在上课
				if(!exist) {
					$('table.timetable tr').removeClass("actives");
					// $('table.timetable tr').eq(0).addClass("actives");
				}
				GetClassAttence();
				GetSchoolAttence();
				//点击效果
				$('table.timetable tr').click(function() {
					if(!$(this).hasClass("actives")) {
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
			$('table.timetable').append('<tr><td colspan="2" style="padding-left:150px;">未获取到信息！</td></tr>');
		}
	});
};

function GetAttence() {
	GetClassAttence();
	GetSchoolAttence();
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
			if(msg.data) {
				if(msg.data.length > 0) {
					$(".student-ul").html("");
					var nomal=0;
					var lack=0;
					var late=0;
					var leave=0;
					var lateName="";
					var leaveName="";
					//给ul填充数据
					$(msg.data).each(function(i) {
						//正常
						if(this.attendStatus==1)
						{
							nomal++;
						}
						//迟到
						else if(this.attendStatus==2)
						{
							var li = $("<li><div class='photo'></div><div style='color:#E8E500;margin-top:8px' class='stuName'></div></li>");
							lateName+=this.StudentName+"、";
							late++;
						}
						//请假
						else if(this.leave)
						{
							leaveName+=this.StudentName+"、";
							leave++;
						}
						//缺卡
						else if(this.attendStatus==3)
						{
							lack++;
						}
					});
					$(".class-duty .all").html(msg.data.length);
					$(".class-duty .actual").html(nomal+late);
					$(".class-duty .lack").html(lack);
					$(".class-duty .late").html(late);
					$(".class-duty .leave").html(leave);

					if(late > 0) {
						$('.class.name-list .late-list span').eq(1).html(lateName.substring(0,lateName.length-1));
						$(".class-duty ul .late").parent().attr("tips", lateName.substring(0,lateName.length-1))
						$('.class.name-list .late-list').show();
					} else {
						$('.class.name-list .late-list').hide();
					}
					if(leave > 0) {
						$('.class.name-list .leave-list span').eq(1).html(leaveName.substring(0,leaveName.length-1));
						$(".class-duty ul .leave").parent().attr("tips", leaveName.substring(0,leaveName.length-1));
						$('.class.name-list .leave-list').show();
					} else {
						$('.class.name-list .leave-list').hide();
					}
				}
			}
		}
	});
}
//获取到校考勤信息
function GetSchoolAttence() {
	//当前几号
	var date = $(".middle-attence-title ul li[week].blg1").attr("date");
	if(!date) {
		return;
	}
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceByFirstCourse",
			"id": classid,
			date: date
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result.data) {
				$(".school-duty ul .all").html(result.data.All);
				$(".school-duty ul .actual").html(result.data.Actual);
				$(".school-duty ul .late").html(result.data.Late);
				$(".school-duty ul .lack").html(result.data.Lack);
				$(".school-duty ul .leave").html(result.data.Leave);
				if(result.data.Late > 0) {
					$('.school.name-list .late-list span').eq(1).html(result.obj2.join('、'));
					$(".school-duty ul .late").parent().attr("tips", result.obj2.join('、'))
					$('.school.name-list .late-list').show();
				} else {
					$('.school.name-list .late-list').hide();
				}
				if(result.data.Leave > 0) {
					$('.school.name-list .leave-list span').eq(1).html(result.obj3.join('、'));
					$(".school-duty ul .leave").parent().attr("tips", result.obj3.join('、'));
					$('.school.name-list .leave-list').show();
				} else {
					$('.school.name-list .leave-list').hide();
				}
				if(result.data.Lack > 0) {
					//$('.school.name-list .lack-list span').eq(1).html(result.obj.join('、'));
					$(".school-duty ul .lack").parent().attr("tips", result.obj.join('、'));
					$('.school.name-list .lack-list').hide();
				} else {
					$('.school.name-list .lack-list').hide();
				}
			} else {
				$('.school.name-list').hide();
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
	$(".middle-attence-title ul").find("li[week]").removeClass("blg1").removeClass("blg1");
	for(var i = 0; i < 7; i++) {
		var day = new Date(weekStartDate.setDate(weekStartDate.getDate() + 1));
		var li = $(".middle-attence-title ul").find("li[week='" + day.getDay() + "']");
		li.find("div").html(day.Format("M月dd日"));
		li.attr("date", day.Format("yyyy-MM-dd"));
		if(now.Format("yyyy-MM-dd") == li.attr("date")) {
			li.addClass("blg1").siblings().removeClass("blg1");
			getTimetable(li.attr("date"));
			isNow = true;
		}
	}
	//不存在当前天,默认星期一
	if(!isNow) {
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
			if(msg && msg.code) {
				var tr = "";
				for(var i = 0; i < msg.listTimes.length; i++) {
					var time = msg.listTimes[i].split('-');
					tr += "<tr><td><span class='datetime'>" + time[0] + " - " + time[1] + "</span></td>";
					for(var j = 1; j <= 7; j++) {
						tr += "<td><span></span></td>";
					}
					tr += "</tr>";
				}
				$(".classtable table").append(tr);
				//填充数据
				$.each(msg.data, function(i) {
					if(msg.data[i].length > 0) {
						for(var j = 0; j < msg.data[i].length; j++) {
							var item = $(".classtable table tr:eq(" + msg.data[i][j].number + ") td:eq(" + msg.data[i][j].week +
								") span");
							if(item) {
								if(typeof(msg.data[i].subjectName)) {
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