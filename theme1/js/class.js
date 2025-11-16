$(function(){
	GetTeacher(classid);
	
	GetClassMate(classid);
	
	getTimetable();
})
//获取老师信息
function GetTeacher(classid) {
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=TeacherInfo",
        data: { "action": "getTeacherInfoByClassId", "id": classid },
        success: function (msg) {
            if (msg.data) {
                if (msg.data.length > 0) {
                    $(".teacherlist ul").html('');
                    var index = Math.floor(msg.data.length / 7);
                    var num = msg.data.length % 7;
                    if (num != 0) {
                        index++;
                    }
                    $(msg.data).each(function () {
                        //默认图片
                        var photo = "images/index/menu_teacher1.png";
                        if (this.photo && this.photo.length > 0) {
                            photo = webUrl + this.photo
                        }
                        var subjectName = this.subjectName.length == 0 ? '暂无' : '-' + this.subjectName + '-';
                        $(".teacherlist ul").append("<li href='#' teaid='" + this.teacherUserId + "'><div class='photo ' style='background-image:url(" + photo + ")' src='" + photo + "'></div><p class='course'>" + subjectName + "</p><p class='teaname'>" + this.teacherName + "</p></li>")
                    });
                    $(".teacherlist ul li").click(function () {
                        openWindow(layer, "teadetails.html?teaid=" + $(this).attr("teaid"));
                    });
                    if (msg.data.length <= 7) {
                    }
                    else {
                        //左右点击滑动
                        $("#teabtn-right").css({ "opacity": "1" });
                        var count = 1; //计数
                        var scrollLeft = 0 //滚动条滚动的距离
                        $("#teabtn-left").click(function () {
                            if (scrollLeft > 0) {
                                scrollLeft -= 1540;
                            }

                            if (count > 1) {
                                count--;
                                $(".teacherlist ul").animate({ scrollLeft: scrollLeft });
                                $("#teabtn-right").css({ "opacity": "1" });
                            }

                            if (count == 1) {
                                $("#teabtn-left").css({ "opacity": "0" });
                            }
                        });
                        $("#teabtn-right").click(function () {
                            if (count <= index - 1) {
                                scrollLeft += 1540;
                                count++;
                                $(".teacherlist ul").animate({ scrollLeft: scrollLeft });
                                $("#teabtn-left").css({ "opacity": "1" });
                            }

                            if (count == index) {
                                $("#teabtn-right").css({ "opacity": "0" });
                            }
                        });
                    }
                }
            }
        }
    });
}

//获取学生信息
function GetClassMate(classid) {
    $(".matelist .slide-ul").html('');
    var pageSize = 1000;
    var currentPageIndex = 1;
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=StudentInfo",
        data: { "action": "getStudentInfoByClassId", "id": classid, "pageSize": pageSize, "currentPageIndex": currentPageIndex },
        success: function (msg) {
            if (msg.data) {
                if (msg.data.length > 0) {
                    var index = Math.floor(msg.data.length / 28); //每28个学生一个ul
                    var num = msg.data.length % 28;
                    if (num != 0) {
                        index++;
                    }
                    //生成ul
                    for (var i = 0; i < index; i++) {
                        var ul = "<li liid='" + (i + 1) + "'><ul></ul></li>";
                        $(".matelist .slide-ul").append(ul);
                        $(".matelist .slide-ul").css({ "width": $(".matelist .slide-ul>li").length * 1548 + "px" });
                    }
                    var count = 1;
                    var li;
                    //给ul填充数据
                    $(msg.data).each(function (i) {
                        if (i % 28 == 0) {
                            li = $(".matelist .slide-ul").find("li[liid='" + count + "']");
                            count++;
                        }
                        //默认图片
                        var photo = "images/index/student_photo.png";
                        if (this.Photo && this.Photo.length > 0) {
                            photo = webUrl + this.Photo
                        }
                        li.find("ul").append("<li stuid='" + this.ID + "'><div class='photo stu-photo' style='background-image:url(" + photo + ")' src='" + photo + "'></div><div class='stuName'>" + this.StudentName + "</div></li>");
                    });

                    $(".matelist .slide-ul>li>ul li").click(function () {
                        openWindow(layer, "studetails.html?stuid=" + $(this).attr("stuid"));
                    });
                    if (msg.data.length <= 28) {
                    }
                    else {
                        //左右点击滑动
                        $("#stubtn-right").css({ "opacity": "1" });
                        count = 1; //计数
                        var scrollLeft = 0 //滚动条滚动的距离
                        $("#stubtn-left").click(function () {
                            if (scrollLeft > 0) {
                                scrollLeft -= 1548;
                            }
                            if (count > 1) {
                                count--;
                                $(".matelist").animate({ scrollLeft: scrollLeft });
                                $("#stubtn-right").css({ "opacity": "1" });
                            }

                            if (count == 1) {
                                $("#stubtn-left").css({ "opacity": "0" });
                            }
                        });
                        $("#stubtn-right").click(function () {
                            if (count <= index - 1) {
                                scrollLeft += 1548;
                                count++;
                                $(".matelist").animate({ scrollLeft: scrollLeft });
                                $("#stubtn-left").css({ "opacity": "1" });
                            }

                            if (count == index) {
                                $("#stubtn-right").css({ "opacity": "0" });
                            }
                        });
                    }
                }
            }
        }
    });
}

// 获取当天课表
function getTimetable() {
    $.ajax({
        type: "get",
        url: url + "/api/ecb/api.ashx?type=TimeTable",
        data: { "action": "getSubjectInfoByClassId", "id": placeId },
        dataType: "json",
        cache: false,
        success: function (result) {
            if (result && result.code) {
                $.each(result.data, function (i, n) {
                    var item = { subject: n.subjectName, time: n.startTime + "-" + n.endTime }
                    list.push(item);
                });
                if (list.length > 0) {
                    setTimeTable();
                }
            }
        }
    });
};

// 设定当前课程和下节课程计时器
function setTimeTable() {
    // 标识是否已经找到特殊行
    var exist = false;
    $.each(list, function () {
        var _times = this.time.split('-');
        if (_times.length > 1) {
            var stime = _times[0];
            var etime = _times[1];
            // 判断是否在时间之内
            if ($.IsNowInInterval(stime, etime)) {
                $(".middle-top").html("当前课程：" + this.subject + "（上课中）");
                exist = true;
            }
            else {
                if (!exist) {
                    // 当前的
                    var curTime = $.getDisplayDate();
                    var _timeNow = curTime.hour + ':' + curTime.minutes;
                    // 判断是否在开始时间之前
                    if ($.compareTime(stime, _timeNow)) {
                        $(".middle-top").html("下节课程：" + this.subject + "（课间休息）");
                        exist = true;
                    }
                }
            }
        }
    });
    if (!exist) {
        $(".middle-top").html("下节课程：无");
    }
    setTimeout(setTimeTable, 3000);
};