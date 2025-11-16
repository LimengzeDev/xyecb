var swiper;
var getMsgJson;
var msg_swiper;
$(function() {
	if (plus) {
		//课表
		GetCurrentSubject();
		//留言板
		GetMsg();
		//班级信息
		getClassInfo();
		//当天日志
		GetTodayData();
		//置顶新闻
		GetTopNew();
		//考勤信息
		GetAttence();
		//表扬
		GetPraiseStudent();
		//流动红旗
		GetRedFlag();
	} else {
		document.addEventListener("plusready", function() {
			//课表
			GetCurrentSubject();
			//留言板
			GetMsg();
			//班级信息
			getClassInfo();
			//当天日志
			GetTodayData();
			//置顶新闻
			GetTopNew();
			//考勤信息
			GetAttence();
			//表扬
			GetPraiseStudent();
			//流动红旗
			GetRedFlag();
		})
	}
	// 日志打分调整
	$('.classCompare').click(function() {
		location.href = "duty_score-day.html";
	})
	$('.head-class').click(function() {
		var _url = "class-desc.html";
		var index = layer.open({
			type: 2,
			title: false,
			shadeClose: true,
			move: false,
			area: ["1072px;", "710px;"],
			content: _url
		});
	})
	$('.middle-bottom-right .taps div').click(function() {
		if(!$(this).hasClass(".sel")) {
			$(this).siblings().removeClass('sel');
			$(this).addClass('sel');
			var index = $('.middle-bottom-right .taps div').index($(this));
			$('.middle-bottom-right-content').hide().eq(index).show();
			//解决切换其他tab时，留言不滚动的问题
			if(getMsgJson != null) {
				if(getMsgJson.data.length > 5) {
					if(msg_swiper != null) {
						msg_swiper.destroy(false);
					}
					msg_swiper = new Swiper('.msg-container', {
						observer: true, //修改swiper自己或子元素时，自动初始化swiper
						observeParents: true, //修改swiper的父元素时，自动初始化swiper
						spaceBetween: 0,
						slidesPerView: 5,
						loop: true,
						autoplay: {
							delay: 3500,
							disableOnInteraction: false,
						}
					});
				}
			}
		}
	})
	//	$('.middle-bottom-right .taps div').click(function() {
	//		if(!$(this).hasClass(".sel")) {
	//			$(this).addClass("sel").siblings().removeClass('sel');
	//		}
	//
	//		var idx = $(this).index(); /*swiper4 当display:none 后 再次显示 无法自动滑动问题解决方案：可以通过更改z-index的层级来解决*/
	//		$(".tab-box").eq(idx).addClass("on").siblings(".tab-box").removeClass("on"); //通过on来改变层级，实现tab切换，这样的话，对swipe的初始化，不会产生印象了。
	//	});
	//	setTimeTable();
});

//获取班级信息
function getClassInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		data: {
			"action": "getClassInfo",
			"id": classid
		},
		success: function(msg) {
			if(msg.data) {
				// 班级宣言
				$(".classDesc").html("班训：" + msg.data.classDeclaration.replace(/\n/g, "<br />"));
				$(".classHeader").html("班主任：" + msg.data.headTeacherName + "老师");
				$('.classMonitor').html("班长：" + msg.data.classMonitor);
				//值日生
				//				$.each(msg.data.toBeOnDutyList, function() {
				//					//默认图片
				//					var photo = "images/index/student_photo.png";
				//					if(this.Photo && this.Photo.length > 0) {
				//						photo = webUrl + this.Photo
				//					}
				//					var li = $("<li><div class='photo'></div><div class='stuName'></div></li>");
				//					li.find('.photo').css("background-image", "url('" + photo + "')");
				//					li.find('.stuName').html(this.StudentName);
				//					$(".onduty").append(li);
				//				});
				$.each(msg.data.toBeOnDutyList, function(i) {
					$(".onduty").append($("<li>").html(msg.data.toBeOnDutyList[i]));
				})
				if(msg.data.toBeOnDutyList) {
					if(msg.data.toBeOnDutyList.length == 0) {
						if($('.middle-bottom-right .taps div').eq(1).hasClass('sel')) {
							$('.middle-bottom-right .taps div').eq(2).click();
						}
					}
				}
			} else {
				if($('.middle-bottom-right .taps div').eq(1).hasClass('sel')) {
					$('.middle-bottom-right .taps div').eq(2).click();
				}
			}
		}
	});
}

// 获取当天课表
function getTimetable() {
	$('.timetable table').empty();
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getThreeSubjectList&type=TimeTable',
		data: {
			id: placeId
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result && result.code) {
				var head = $("<tr><td id='title'>课表</td></tr>");
				for(i = 1; i < result.maxLength + 1; i++) {
					head.append("<td>" + i + "</td>");
				}
				$('.timetable table').append(head);
				$.each(result.data, function(i, day) {
					if(i > 1) {
						return;
					}
					var _tr;
					if(i == 0) {
						_tr = $("<tr class='today'><td>今天</td></tr>");
					} else if(i == 1) {
						_tr = $("<tr><td>明天</td></tr>");
					}
					$.each(day, function(m, n) {
						if(n.subjectName) {
							var _td = $("<td class='duration'>" + n.subjectName + "</td>").attr("time", n.startTime + '|' + n.endTime)
							_tr.append(_td);
						} else {
							var _td = $("<td class='duration'></td>").attr("time", "");
							_tr.append(_td);
						}
					})
					$('.timetable table').append(_tr);
				});
				setTimeTable();
			} else {
				$('.timetable table').append('<div   style="padding-left:150px;">未获取到信息！</div>');
				$(".vertical").css({
					"display": "none"
				});
			}
		},
		error: function(a, b, c) {
			$('.timetable table').append('<div style="padding-left:150px;">未获取到信息！</div>');
			$(".vertical").css({
				"display": "none"
			});
		}
	});
};

//获取当天打分
function GetTodayData() {
	$(".schoollog .more").click(function() {
		openWindow(layer, "xwrz.html");
	})
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=GetTodayData&type=XWRZ',
		data: {
			id: classid
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result && result.code) {
				for(var i = 0; i < 10; i++) {
					if(result.data.length > i) {
						var item = result.data[i];
						var score = "<span></span>";
						if(item.ItemType == "2" && item.ItemValue) {
							score = "<span>" + item.ItemValue + "</span>";
						} else {
							if(item.ItemScore && item.ItemScore != -1) {
								if(item.ItemType == "1") {
									score = "<span>" + item.ItemScore + "</span>分";
								} else {
									score = "<span>" + item.ItemScore + "</span>人";
								}
							}
						}
						$('table.tab-schoollog td').eq(i).html(item.Description + ":" + score);
					}
				}
				$(".classCompare").find(".title").prepend(result.obj);
			}

		}
	});
}

//获取新闻
function GetTopNew() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=News",
		data: {
			"action": "getClassNews",
			"columnId": columnId,
			"showType": "2",
			"pageSize": 8,
			"currentPageIndex": 1
		},
		success: function(msg) {
			if(msg.code && msg.data.length > 0) {
				//获取轮播图片
				$(".middle-news .swiper-wrapper").html("");
				$(msg.data).each(function(i) {
					var item = $("<div class='swiper-slide' nid='" + this.Id + "'><img /><ul class='mask'><li></li><li>" +
						(i + 1) + "/" + msg.data.length + "</li></ul></div>");
					item.find(".mask li").eq(0).html(this.Title);
					item.find("img").attr("src",$.getThumbPath( webUrl + this.ImgUrl));
					var Id = this.Id;
					$(".middle-news .swiper-wrapper").append(item);
				});
				swiper = new Swiper('.middle-news', {
					spaceBetween: 30,
					loop: true,
					autoplay: {
						delay: 3000,
						disableOnInteraction: false,
					},
				});
			}
			$(".middle-news .swiper-slide").click(function() {
				openWindow(layer, "newsdetails.html?nid=" + $(this).attr("nid"));
			})
		}
	});
}

//获取考勤
function GetAttence() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceByFirstCourse",
			"id": classid
		},
		success: function(msg) {
			if(msg.data) {
				$(".lack").html(msg.data.Lack);
				$(".late").html(msg.data.Late);
				$(".all").html(msg.data.All);
				$(".actual").html(msg.data.Actual);
				if(msg.obj2.length > 0) {
					$(".late").parent().attr("tips", msg.obj2.join('、'));
				}
				if(msg.obj.length > 0) {
					$(".lack").parent().attr("tips", msg.obj.join('、'));
				}
				$(".attence li").click(function() {
					if($(this).attr("tips") && $(this).attr("tips").length > 0) {
						var width = "auto";
						if($(this).attr("tips").length > 100) {
							width = "500px";
						}
						layer.open({
							content: [$(this).attr("tips"), this],
							type: 4,
							shadeClose: true,
							time: 20000,
							closeBtn: 0,
							area: width
						});
					}
				});
			}
		}
	})
}
//获取学生表扬
function GetPraiseStudent() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getPraiseStudent",
			"currentPageIndex": 1,
			"pageSize": 5,
			"id": classid
		},
		success: function(msg) {
			if(msg.code) {
				$('.no-praise').hide();
				$.each(msg.data, function() {
					//默认图片
					var photo = "images/index/student_photo.png";
					if(this.Photo && this.Photo.length > 0) {
						photo = webUrl + this.Photo
					}
					var li = $("<li><div class='photo'></div><div class='stuName'></div><div class='praiseName'></div></li>");
					li.attr('stuid', this.StudentId).find('.photo').css("background-image", "url('" + photo + "')");
					li.attr('desc', this.PraiseDesc).find('.stuName').html(this.CName);
					li.find('.praiseName').html(this.Name);
					$(".praise ul").append(li);
				})
				$(".praise li").click(function() {
					if($(this).attr("desc") && $(this).attr("desc").length > 0) {
						var width = "auto";
						if($(this).attr("desc").length > 30) {
							width = "500px";
						}
						layer.open({
							content: [$(this).attr("desc"), this],
							type: 4,
							shadeClose: true,
							time: 20000,
							closeBtn: 0,
							area: width
						});
					}
				});
			}
		}
	});

}

function GetCurrentSubject() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TimeTable",
		data: {
			"action": "getCurrentSubject",
			"id": placeId
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result.code) {
				//当前
				if(result.obj) {
					$('.subject .nowSubject').find('span').html(result.obj.subjectName + '&nbsp;&nbsp;' + result.obj.teacherName);
					$('.subject .finishClass').find('span').attr('time', result.obj.endTime);
					//没有下节课时   改为距离放学
					if(!result.obj1) {
						$('.subject .finishClass').html($('.subject .finishClass').html().replace('距离下课', '距离放学'));
					}
				}
				//下一节课
				if(result.obj1) {
					$('.subject .laterSubject').find('span').html(result.obj1.subjectName + '&nbsp;&nbsp;' + result.obj1.teacherName);
					$('.subject .attendClass').find('span').attr('time', result.obj1.startTime);
				}
				ChangeTime();
			}
		}
	})
}

function GetMsg() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=GuestBook",
		data: {
			"action": "getMsgNoRead",
			"id": classid
		},
		dataType: "json",
		cache: false,
		success: function(msg) {
			if(msg.code) {
				getMsgJson = msg;
				GetMsgInit(getMsgJson);
			} else {
				$('.middle-bottom-right .taps div').eq(1).click();
			}
		}
	})
}

function GetMsgInit(msg) {
	$('.msg-container .msgs').html("");
	$.each(msg.data, function() {
		//默认图片
		var photo = "images/index/student_photo.png";
		if(this.Photo && this.Photo.length > 0) {
			photo = webUrl + this.Photo
		}
		var li = $(
			"<LI class='swiper-slide'><div class='photo'></div><div class='stuName'></div><div class='Count'></div></li>"
		);
		li.find('.photo').css("background-image", "url('" + photo + "')");
		li.find('.stuName').html(this.CName);
		li.find('.Count').html(this.Count);
		$(".msg-container .msgs").append(li);
	})
	if(msg.data.length > 5) {
		if(msg_swiper != null) {
			msg_swiper.destroy(false);
		}
		msg_swiper = new Swiper('.msg-container', {
			observer: true, //修改swiper自己或子元素时，自动初始化swiper
			observeParents: true, //修改swiper的父元素时，自动初始化swiper
			spaceBetween: 0,
			slidesPerView: 5,
			loop: true,
			autoplay: {
				delay: 3500,
				disableOnInteraction: false,
			}
		});
	}
	//点击刷卡
	$(".msg-container .msgs .photo").click(function() {
		swiperCard("guestbook.html");
	})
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
			if(msg && msg.code) {
				$('.flag').addClass("redflag");
			}
		}
	})
}

function ChangeTime() {
	var endTime = $('.subject .finishClass').find('span').attr('time');
	var startTime = $('.subject .attendClass').find('span').attr('time');
	var exsit = false;
	if(endTime) {
		var date3 = new Date(endTime).getTime() - new Date().getTime(); //时间差的毫秒数       
		//计算出小时数
		var leave1 = date3 % (24 * 3600 * 1000) //计算天数后剩余的毫秒数
		var hours = Math.floor(leave1 / (3600 * 1000))
		//计算相差分钟数
		var leave2 = leave1 % (3600 * 1000) //计算小时数后剩余的毫秒数
		var minutes = Math.floor(leave2 / (60 * 1000))
		var value = (hours > 0 ? hours + "小时 " : "") + (minutes + 1) + "分钟";
		$('.subject .finishClass').find('span').html(value);
		if(date3 > 0) {
			exsit = true;
		}
	}
	if(startTime) {
		var date3 = new Date(startTime).getTime() - new Date().getTime(); //时间差的毫秒数       
		//计算出小时数
		var leave1 = date3 % (24 * 3600 * 1000) //计算天数后剩余的毫秒数
		var hours = Math.floor(leave1 / (3600 * 1000))
		//计算相差分钟数
		var leave2 = leave1 % (3600 * 1000) //计算小时数后剩余的毫秒数
		var minutes = Math.floor(leave2 / (60 * 1000))
		var value = (hours > 0 ? hours + "小时 " : "") + (minutes + 1) + "分钟";
		$('.subject .attendClass').find('span').html(value);
		if(date3 > 0) {
			exsit = true;
		}
	}
	if(exsit) {
		setTimeout(ChangeTime, 2000);
	}
}

function setTimeTable() {
	// 标识是否已经找到特殊行
	var exist = false;
	$('.today td.duration').each(function(i, tr) {
		var _times = $(this).attr("time").split('|');
		$(this).removeClass("actives");
		if(_times.length > 1) {
			var stime = _times[0];
			var etime = _times[1];
			// 判断是否在时间之内
			if($.IsNowInInterval(stime, etime)) {
				$(this).addClass("actives");
				exist = true;
			}
		}
	})
	//使用websocket就不需要计时器了
	setTimeout(setTimeTable, 3000);
};