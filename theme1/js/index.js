var swiper;
$(function () {
	
    //课表
    getTimetable();
    //班级信息
    getClassInfo();
    //当天日志
    GetTodayData();
    //考勤信息
    getClassKQ();
	GetTopNew() ;
	//表扬
	GetSchoolStar();
	//留言板
	GetMsg();
	//考勤详情
	$('.attence').click(function() {
		location.href = "stu_school_attendance.html";
	})
	//值日
	$('.onduty').parent().click(function(){
		location.href = "duty.html";
	})
});

//获取班级信息
function getClassInfo() {
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=ClassInfo",
        data: { "action": "getClassInfo", "id": classid },
        success: function (msg) {
            if (msg.data) {
                $(".tab-class .className").html(msg.data.className);
                // $(".tab-class .classNum").html(msg.data.classCount);
				if(msg.data.headTeacherName){
					$(".tab-class .classHeader").append("班主任："+msg.data.headTeacherName+"&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;");
				}
				if(msg.data.classMonitor){
					$(".tab-class .classHeader").append("班长："+msg.data.classMonitor);
				}
                $(".tab-class .classDesc").html(msg.data.classDeclaration.replace(/\n/g, "<br />"));
                //值日生
                $.each(msg.data.dicDuty, function(key,value) {
                	$.each(value,function(){
                		$(".onduty ul").append($("<li>").html("<span>"+key+"</span>"+this));
                	})
                });
            }
        }
    });
}

// 获取当天课表
function getTimetable() {
    $('table.timetable').empty();
    $.ajax({
        type: "get",
        url: url + '/api/ecb/api.ashx?action=getSubjectInfoByClassId&type=TimeTable',
        data: { id: placeId },
        dataType: "json",
        cache: false,
        success: function (result) {
            if (result && result.code) {
                $.each(result.data, function (i, n) {
                    var _tr = $("<tr><td class='duration'></td><td class='decorate'></td><td class='course-content'><span class='subject'></span><span class='subjectTea'></span></td></tr>");
                    _tr.find('.subject').html(n.subjectName);
                    _tr.find('.duration').html(n.startTime + "<br>" + n.endTime);
                    _tr.find('.decorate').html("<i class='dot'></i>");
                    _tr.find('.subjectTea').html(n.teacherName);
                    $('table.timetable').append(_tr);
                });
                setTimeTable();
            }
            else {
                $('table.timetable').append('<tr><td colspan="3"  style="padding-left:150px;">未获取到信息！</td></tr>');
                $(".vertical").css({ "display": "none" });
            }
        },
        error: function (a, b, c) {
        }
    });
};

//获取当天打分
function GetTodayData() {
    $.ajax({
        type: "get",
        url: url + '/api/ecb/api.ashx?action=GetTodayData&type=XWRZ',
        data: { id: classid },
        dataType: "json",
        cache: false,
        success: function (result) {
            if (result && result.code) {
                for (var i = 0; i < 9; i++) {
                    if (result.data.length > i) {
                        var item = result.data[i];
                        var score="<i>无</i>";
						if(item.ItemType == "2"&&item.ItemValue) {
							score="<span>" +item.ItemValue+ "</span>";
						} else {
							if(item.ItemScore&&item.ItemScore != -1) {
								if(item.ItemType == "1") {
									score="<i>" + item.ItemScore + "</i>分";
								} else {
									score="<i>" + item.ItemScore + "</i>人";
								}
							}
						}
						$('table.tab-schoollog td').eq(i).html(item.Description + ":" + score);
                    }
                }
				if(result.obj){
					$('.title span').html(result.obj+'校务日志');
				}
            }

        }
    });
}

//获取新闻
function GetTopNew() {
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=News",
        data: { "action": "getClassNews", "columnId": columnId, "showType": "2", "pageSize": 8, "currentPageIndex": 1 },
        success: function (msg) {
            if (msg.code && msg.data.length > 0) {
				$(".middle-middle-top .swiper-wrapper").html("");
                swiper = new Swiper('.swiper-container', {
                    spaceBetween: 30,
                    loop: true,
                    autoplay: {
                        delay: 3000,
                        disableOnInteraction: false,
                    },
                });
                //获取轮播图片
                removeSwiper();
                $(msg.data).each(function (i) {
                    var item = $("<div class='swiper-slide' nid='" + this.Id + "'><img /><ul class='mask bbcr1'><li></li><li>" + (i + 1) + "/" + msg.data.length + "</li></ul></div>");
                    item.find(".mask li").eq(0).html(this.Title);
                    item.find("img").attr("src",$.getThumbPath( webUrl + this.ImgUrl));
					item.find("img").attr("onclick", "redirect('newsdetails.html?nid=" + this.Id + "')");
                    var Id = this.Id;
                    appendSwiper(item);
                    //$(".swiper-wrapper").append(item);
                });
                updateSwiper();
            }
        }
    });
}

//获取考勤
function getClassKQ() {
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=Attendance",
        data: { "action": "getAttendanceByFirstCourse", "id": classid },
        success: function (msg) {
            if (msg.data) {
                $(".tab-class .lackNum").html(msg.data.Lack);
                $(".tab-class .laterNum").html(msg.data.Late);
				$(".tab-class .actualNum").html(msg.data.Actual);
				$(".tab-class .classNum").html(msg.data.All);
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
			"pageSize": 4,
			"id": classid
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function() {
					//默认图片
					var photo = "images/index/student_photo.png";
					if (this.Photo && this.Photo.length > 0) {
						photo = webUrl + this.Photo
					}
					var li = $("<LI><div class='photo_o'></div><div class='stuName'></div></li>");
					li.attr('stuid', this.StudentId).find('.photo_o').css("background-image", "url('" + photo + "')");
					li.attr('desc', this.PraiseDesc).attr('imgpath', this.ImgPath).find('.stuName').html(this.CName);
					$(".school-star ul").append(li);
				})
				$(".school-star li").click(function() {
					if ($(this).attr("imgpath") && $(this).attr("imgpath").length > 0) {
						layer.open({
							content: "praise_view.html?desc=" + encodeURI(encodeURI($(this).attr("desc"))) + "&img=" + encodeURI(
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
				$.each(msg.data, function() {
					var li = $(
						"<LI class='swiper-slide'><span><b>"+this.CName+"</b>你有"+this.Count+"条新留言！</span></li>"
					);
					$(".msg-container .msgs").append(li);
				})
				if (msg.data.length > 3) {
					var msg_swiper = new Swiper('.msg-container', {
						 direction : 'vertical',
						spaceBetween: 0,
						slidesPerView: 3,
						loop: true,
						autoplay: true
					});
				}
				//点击刷卡
				$(".msg-container .msgs .swiper-slide").click(function() {
					swiperCard("guestbook.html");
				})
			}
		}
	})
}

function updateSwiper() {
    swiper.update(true);
}
function removeSwiper() {
    swiper.removeAllSlides()
}
function appendSwiper(slides) {
    swiper.appendSlide(slides)
}
// 设定当前课程和下节课程计时器
function setTimeTable() {
    // 标识是否已经找到特殊行
    var exist = false;
    $('table.timetable tr').each(function (i, tr) {
        var _tr = $(tr);
        var _times = _tr.find('td.duration').html().split('<br>');
        _tr.removeClass("actives");
        if (_times.length > 1) {
            var stime = _times[0];
            var etime = _times[1];
            // 判断是否在时间之内
            if ($.IsNowInInterval(stime, etime)) {
                _tr.addClass("actives");
                exist = true;
            }
            else {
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
    //使用websocket就不需要计时器了
    setTimeout(setTimeTable, 3000);
};
