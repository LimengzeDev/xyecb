var swiper;
$(function() {
	ValidateLogin();
	//课表
	getTimetable();
	//班级信息
	getClassInfo();
	//当天日志
	GetTodayData();
	//置顶新闻
	GetTopNew();
	//考勤信息
	GetAttence();
	//表扬
	GetSchoolStar();
	//作业
	GetHomeWorks();
	//留言板
	GetMsg();
	//流动红旗
	GetRedFlag();
	//倒计时
	GetCutDown();
	// 日志打分调整
	$('.middle-bottom-middle').click(function() {
		location.href = "duty_score-day.html";
	})
	$('.className .realName').click(function() {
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
	//作业与留言板切换
	$('.middle-bottom-right .taps div').click(function() {
		if (!$(this).hasClass(".sel")) {
			$(this).siblings().removeClass('sel');
			$(this).addClass('sel');
			var index = $('.middle-bottom-right .taps div').index($(this));
			$('.middle-bottom-right-content').hide().eq(index).show();
		}
	})
	//考勤详情
	$('.attence').click(function() {
		location.href = "stu_school_attendance.html";
	})
	// //值日
	// $('.onduty').parent().click(function() {
	// 	location.href = "duty.html";
	// })
	//	setTimeTable();
});
//获取倒计时
function GetCutDown() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetCountDown",
			"id": placeId
		},
		success: function(msg) {
			if (msg.code) {
				$(".cutdown_title").html(msg.data.Title);
				$(".cutdown_content").html(msg.data.Desc);
					for (var i = msg.data.Count.length-1; i >=0; i--) {
						$(".cutdown_nums").prepend($("<div>").addClass('cutdown_num').html(msg.data.Count[i]));
					}
				$('.cutdown_body .'+msg.data.Template).show()
				//显示倒计时
				$('.middle-bottom-right .taps div').eq(2).click();
			}
		}
	})
}
//获取作业
function GetHomeWorks() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=HomeWorks",
		data: {
			"action": "getHomeworks",
			"id": classid
		},
		success: function(msg) {
			$('.homework-container .homeworks').html("");
			if (msg.code) {
				$('.no-homework').hide();
				var homeworks = msg.data;
				var subjects = msg.obj;
				$.each(msg.data, function() {
					var li = $(
						"<LI class='swiper-slide'><div class='homework-content'></div></li>"
					);
					li.attr("hid", this.ID);
					if (this.Contents && this.Contents.length > 0) {
						li.find('.homework-content').append("<div class='homework-text'>" + this
							.Contents + "</div>");
					}
					if (this.Pictures && this.Pictures.split('|').length > 0) {
						li.find('.homework-content').append("<img src='" + webUrl + this.Pictures
							.split('|')[0] + "'/>");
					}
					$(".homework-container .homeworks").append(li);
				})

				var msg_swiper = new Swiper('.homework-container', {
					spaceBetween: 0,
					slidesPerView: 1,
					loop: true,
					autoplay: {
						disableOnInteraction: false
					},

					delay: 5000,
					pagination: {
						el: '.subjects-page',
						clickable: true,
						renderBullet: function(index, className) {
							return '<span class="' + className + '">' + subjects[index] +
								'</span>';
						}
					}
				});
				if (msg.data.length == 1) {
					msg_swiper.autoplay.pause();
				}

				//点击弹窗
				$(".homework-container .homeworks li").click(function() {
					msg_swiper.autoplay.pause();
					var pageurl = "homeword_alert.html?hid=" + $(this).attr("hid");
					layer.open({
						type: 2,
						title: false,
						shadeClose: true,
						closeBtn: false,
						move: false,
						shift: 2,
						area: ['1350px', '800px'],
						content: pageurl,
						end: function() {
							msg_swiper.autoplay.run();
						}
					});
				})
			} else {
				//无作业显示值日生
				$('.middle-bottom-right .taps div').eq(1).click();
			}
		}
	})
}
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
			if (msg.data) {
				// 班级名称
				$(".className .realName").html(msg.data.className);
				// 班级别名
				$(".className .aliasName").html(msg.data.aliasName);
				// 班级宣言
				$(".classDesc").html(msg.data.classDeclaration.replace(/\n/g, "<br />"));
				$(".classHeader").html("班主任：" + msg.data.headTeacherName + "老师");
				$('.classMonitor').html("班长：" + msg.data.classMonitor);
				//值日生
				// $.each(msg.data.dicDuty, function(key, value) {
				// 	var name = "";
				// 	$.each(value, function() {
				// 		name = name + this + "&nbsp&nbsp";
				// 	})
				// 	$(".onduty").append($("<li>").html("<b>" + key + "：</b>&nbsp&nbsp" + name));
				// });
				// if (JSON.stringify(msg.data.dicDuty) != '{}') {
				// 	$('.middle-bottom-right-content>div.title').show();
				// 	$('.no-weisheng').hide();
				// }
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
			if (result && result.code) {
				var head = $("<tr><td id='title'>课表</td></tr>");
				for (i = 1; i < result.maxLength + 1; i++) {
					head.append("<td>" + i + "</td>");
				}
				$('.timetable table').append(head);
				$.each(result.data, function(i, day) {
					if (i > 1) {
						return;
					}
					var _tr;
					if (i == 0) {
						_tr = $("<tr class='today'><td>今天</td></tr>");
					} else if (i == 1) {
						_tr = $("<tr><td>明天</td></tr>");
					}
					$.each(day, function(m, n) {
						if (n.subjectName) {
							var _td = $("<td class='duration'><div>" + n.subjectName.slice(0,9) +
									"</div></td>")
								.attr("time", n.startTime + '|' + n.endTime).attr(
									"teacherName", n.teacherName);
							_tr.append(_td);
						} else {
							var _td = $("<td ></td>").attr("time", "");
							_tr.append(_td);
						}
					})
					$('.timetable table').append(_tr);
				});
				setTimeTable();
				ChangeTime();
			} else {
				$('.timetable table').append(
					'<div style="text-align: center;line-height: 200px;font-size: 26px;height: 200px;">未获取到信息！</div>'
				);
				$(".vertical").css({
					"display": "none"
				});
			}
		}

	});
};

//获取当天打分
function GetTodayData() {
	$(".schoollog .more").click(function() {
		redirect("xwrz.html");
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
			if (result && result.code) {
				for (var i = 0; i < 10; i++) {
					if (result.data.length > i) {
						var item = result.data[i];
						var score = "<span></span>";
						if (item.ItemType == "2" && item.ItemValue) {
							score = "<span>" + item.ItemValue + "</span>";
						} else {
							if (item.ItemScore && item.ItemScore != -1) {
								if (item.ItemType == "1") {
									score = "<span>" + item.ItemScore + "</span>分";
								} else {
									score = "<span>" + item.ItemScore + "</span>人";
								}
							}
						}
						$('table.tab-schoollog td').eq(i).html(item.Description + ":" + score);
					}
				}
				$(".tab-schoollog").siblings(".title").prepend(result.obj);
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
			if (msg.code && msg.data.length > 0) {
				//获取轮播图片
				$(".news-container .swiper-wrapper").html("");
				$(msg.data).each(function(i) {
					var item = $("<div class='swiper-slide' nid='" + this.Id +
						"'><img /><ul class='mask bbcr1'><li></li><li>" +
						(i + 1) + "/" + msg.data.length + "</li></ul></div>");
					item.find(".mask li").eq(0).html(this.Title);
					item.find("img").attr("src", $.getThumbPath(webUrl + this.ImgUrl));
					var Id = this.Id;
					$(".news-container .swiper-wrapper").append(item);
				});
				swiper = new Swiper('.news-container', {
					spaceBetween: 30,
					loop: true,
					autoplay: {
						delay: 300000,
						disableOnInteraction: false,
					},
				});
			}
			$(".news-container .swiper-slide").click(function() {
				redirect("newsdetails.html?nid=" + $(this).attr("nid"));
			})
		}
	});
}

//获取考勤
function GetAttence() {
	$(".late").parent().removeAttr("tips");
	$(".lack").parent().removeAttr("tips");
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceByFirstCourse",
			"id": classid
		},
		success: function(msg) {
			if (msg.data) {
				$(".lack").html(msg.data.Lack);
				$(".late").html(msg.data.Late);
				$(".all").html(msg.data.All);
				$(".actual").html(msg.data.Actual);
				if (msg.obj2.length > 0) {
					$(".late").parent().attr("tips", msg.obj2.join('、'));
				}
				if (msg.obj.length > 0) {
					$(".lack").parent().attr("tips", msg.obj.join('、'));
				}
				// $(".attence li").click(function() {
				// 	if ($(this).attr("tips") && $(this).attr("tips").length > 0) {
				// 		var width = "auto";
				// 		if ($(this).attr("tips").length > 100) {
				// 			width = "500px";
				// 		}
				// 		layer.open({
				// 			content: [$(this).attr("tips"), this],
				// 			type: 4,
				// 			shadeClose: true,
				// 			time: 20000,
				// 			closeBtn: 0,
				// 			area: width
				// 		});
				// 	}
				// });
			}
		}

	})
}
//获取校园之星
function GetSchoolStar() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getPraiseStudent",
			"currentPageIndex": 1,
			"pageSize": 16,
			"id": classid
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function(i, n) {
					if (i > 2) return;
					//默认图片
					var photo = "images/index/student_photo.png";
					if (this.Photo && this.Photo.length > 0) {
						photo = webUrl + this.Photo
					}
					var li = $(
						"<LI><div class='photo'></div><div class='stuName'></div><div class='praiseName'></div></li>"
					);
					li.attr('stuid', this.StudentId).find('.photo').css("background-image",
						"url('" + photo + "')");
					li.attr('desc', this.PraiseDesc).attr('imgpath', this.ImgPath).find('.stuName')
						.html(this.CName);
					li.find('.praiseName').html(this.Name);
					$(".school-star ul").append(li);
				})
				$(".school-star li").click(function() {
					if ($(this).attr("imgpath") && $(this).attr("imgpath").length > 0) {
						layer.open({
							content: "praise_view.html?desc=" + encodeURI(encodeURI($(this)
								.attr("desc"))) + "&img=" + encodeURI(
								encodeURI($(this).attr(
									"imgpath"))),
							type: 2,
							shadeClose: true,
							title: false,
							closeBtn: 0,
							area: ['70%', '70%']
						});
					} else if ($(this).attr("desc") && $(this).attr("desc").length > 0) {
						var width = "auto";
						if ($(this).attr("desc").length > 30) {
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
				if (msg.data.length > 0)
					$('.school-star').show();
				else
					$('.no-star').show();
			} else {
				$('.no-star').show();
			}
		}
	});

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
			$('.msg-container .msgs').html("");
			if (msg.code) {
				$('.no-liuyan').hide();
				$.each(msg.data, function() {
					//默认图片
					var photo = "images/index/student_photo.png";
					if (this.Photo && this.Photo.length > 0) {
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
				if (msg.data.length > 3) {
					var msg_swiper = new Swiper('.msg-container', {
						spaceBetween: 0,
						slidesPerView: 3,
						loop: true,
						autoplay: false
					});
				}
				//点击刷卡
				$(".msg-container .msgs .photo").click(function() {
					swiperCard("guestbook.html");
				})
			} else {
				//无人留言者显示值日生
				// $('.middle-bottom-right .taps div').eq(1).click();
			}
		}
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
			if (msg && msg.code) {
				$('.middle-top').addClass("redflag");
			}
		}
	})
}

function ChangeTime() {
	var startTime = $('.next .time').attr('time');
	var exsit = false;
	if (startTime) {
		var date3 = new Date(startTime).getTime() - new Date().getTime(); //时间差的毫秒数       
		//计算出小时数
		var leave1 = date3 % (24 * 3600 * 1000) //计算天数后剩余的毫秒数
		var hours = Math.floor(leave1 / (3600 * 1000))
		//计算相差分钟数
		var leave2 = leave1 % (3600 * 1000) //计算小时数后剩余的毫秒数
		var minutes = Math.floor(leave2 / (60 * 1000))
		var value = (hours > 0 ? hours + "小时 " : "") + (minutes > 0 ? minutes + 1 : 0) + "分钟";
		$('.next .time').html(value);
		if (date3 > 0) {
			exsit = true;
		}
	}
	if (exsit) {
		setTimeout(ChangeTime, 3000);
	}
}

function setTimeTable() {
	// 标识是否已经找到特殊行
	var exist = false;
	$('.today td.duration').each(function(i, tr) {
		var _times = $(this).attr("time").split('|');
		var _teachername = $(this).attr("teachername")
		$(this).removeClass("actives");
		if (_times.length > 1) {
			var stime = _times[0];
			var etime = _times[1];
			var date = new Date();
			$('.next .time').attr('time', date.getFullYear() + '/' + (date.getMonth() + 1) + '/' + date
				.getDate() + ' ' + stime);
			// 判断是否在时间之内
			if ($.IsNowInInterval(stime, etime)) {
				$(this).addClass("actives");
				exist = true;
			} else if ($.compareTime(stime, date.getHours() + ":" + date.getMinutes())) {
				if (!exist) {
					$(this).addClass("actives");
					exist = true;
				}
				$('.next .subject').html($(this).find("div").html());
				$('.next .name').html($(this).attr("teacherName"));
				return false;
			}
			//最后一节课显示放学
			if ($('.today td.duration').length == i + 1 && !exist) {
				$('.next .time').attr('time', date.getFullYear() + '/' + (date.getMonth() + 1) + '/' + date
					.getDate() + ' ' + etime);
				$('.next').hide();
				$('.leave-school-next').show();
			}

		}
	})
	//使用websocket就不需要计时器了
	setTimeout(setTimeTable, 3000);
};