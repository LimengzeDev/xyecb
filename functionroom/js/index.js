var swiper;
var attendSwiper;
$(function() {
	getCurrentSubjectById();
	getFunctionRoomInfo();
	ShowXinLi();
});
//根据功能室Id获取功能室信息
function getFunctionRoomInfo() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getFunctionRoomInfo&type=ClassInfo',
		data: {
			"id": placeId
		},
		success: function(msg) {
			if (msg.code) {
				$('.head-class').html(msg.data.RoomName);
				$(".info-content").html(msg.data.RoomDesc);
				$(".admin").click(function() {
					swiperPage('admin.html?userId=' + msg.data.ManageUserId);
				})
				if(msg.data.OperateVideo){
					var domain = "";
					var videoType = 0;
					if (msg.obj) {
						domain = msg.obj;
					}
					if (msg.obj1) {
						videoType = msg.obj1;
					}
					var video_url;
					if (videoType == 0) {
						video_url = webUrl + msg.data.OperateVideo;
					} else {
						video_url = domain + msg.data.OperateVideo;
					}
					setFile('video', video_url);
					var canPlay = false;
					video.addEventListener("canplaythrough", function() {
						canPlay = true;
					});
					$(".video").click(function() {
						if (canPlay) {
							layer.open({
								type: 2,
								title: false,
								shadeClose: true,
								closeBtn: false,
								move: false,
								shift: 2,
								area: ['1735px', '870px'],
								content: 'video.html?url=' + video_url,
								end: function() {}
							});
						} else {
							if (msg.data.OperateVideo) {
								layer.msg("视频下载中")
							} else {
								layer.msg("暂无视频")
							}
						}
					})
				}
				
				if (document.getElementsByClassName("carousel")[0] != undefined) {
					//填充数据
					if (msg.data.ImgUrl) {
						var ImgUrl = msg.data.ImgUrl.split('|').filter(a => {
							return a.trim() && a
						});
						for (i = 0; i < ImgUrl.length; i++) {
							if (ImgUrl[i] == "") return;
							$('<li  class="swiper-slide pr"  id="' + msg.data.ID +
								'"><a class="pic" href="' + (webUrl + ImgUrl[i]) +
								'"><img data-preview-src="" data-preview-group="1" src="' +
								(webUrl + ImgUrl[i]) + '" /></a></li>').appendTo('.carousel');
						}
						if (ImgUrl.length > 1) {
							swiper = new Swiper('.swiper-container', {
								spaceBetween: 0,
								slidesPerView: 1,
								loop: true,
								autoplay: {
									delay: 5000,
									disableOnInteraction: false,
								}
							});
						}
					} else {
						$(
							'<li  class="swiper-slide pr"  id="1"><a class="pic"><img data-preview-src="" data-preview-group="1" src="images/index/img_default.jpg" /></a></li>'
							).appendTo('.carousel');
					}
					baguetteBox.run('.carousel');
				}
			}
		}
	});
}
function swiperPage(url) {
	layer.open({
		type: 2,
		title: false,
		shadeClose: true,
		closeBtn: false,
		move: false,
		shift: 2,
		area: ['1350px', '800px'],
		content: url,
		end: function() {}
	});
}
//根据功能室ID获取功能室当前和下节课信息
function getCurrentSubjectById() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getCurrentSubjectById&type=TimeTable',
		
		data: {
			"id": placeId
		},
		success: function(msg) {
			$(".course_later .swiper-wrapper").html('');
			$(".course_now .swiper-wrapper").html('');
			$(".course_now").hide();
			if (msg.code) {
				if (msg.data.length > 0) {
					$(".course_now").show();
					$(".nodata").hide();
					//教师考勤
					var TeaLateName = '';
					var TeaLackName = '';
					var Teanomal = 0;
					var Tealack = 0;
					var Tealate = 0;
					//多个班上课
					for (var i = 0; i < msg.data.length; i++) {
						var item = msg.data[i];
						var li = $('.clone .now').clone();
						li.find(".course_title_now").html(item.subjectName + "课&nbsp;&nbsp;" + item
							.className);
						li.find(".teachername").html("执教：" + item.teacherName);
						li.find(".coursetime").html("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;离下课：0 分钟");
						li.find(".coursetime").attr('time', item.endTime);
						li.find(".btn-attence").attr('classId', item.classId);
						//教师考勤信息
						if (item.TeaAttendance == 1) {
							Teanomal++;
						}
						//迟到
						else if (item.TeaAttendance == 2) {
							Tealate++;
							TeaLateName += item.teacherName + '、';
						}
						//缺勤
						else if (item.TeaAttendance == 3) {
							Tealack++;
							TeaLackName += item.teacherName + '、';
						}
						//学生考勤信息
						var LateName = '';
						var LackName = '';
						var LeaveName = '';
						var nomal = 0;
						var lack = 0;
						var late = 0;
						var leave = 0;
						//给ul填充数据
						$(item.dtStuAttendance).each(function() {
							//正常
							if (this.attendStatus == 1) {
								nomal++;
							}
							//迟到
							else if (this.attendStatus == 2) {
								late++;
								LateName += this.StudentName + '、';
							}
							//请假
							else if (this.attendStatus == 4) {
								leave++;
								LeaveName += this.StudentName + '、';
							}
							//缺勤
							else if (this.attendStatus == 3) {
								lack++;
								LackName += this.StudentName + '、';
							}
						});
						li.find(".attendance .All").text(item.dtStuAttendance.length);
						li.find(".attendance .Actual").text(nomal + late);
						li.find(".attendance .Late").text(late);
						li.find(".attendance .Lack").text(lack);
						li.find(".attendance .Leave").text(leave);
						if (LateName.length > 0) {
							li.find(".attendance .Late").attr("tips", LateName.substring(0, LateName
								.length - 1));
						}
						if (LeaveName.length > 0) {
							li.find(".attendance .Leave").attr("tips", LeaveName.substring(0, LeaveName
								.length - 1));
						}
						if (LackName.length > 0) {
							li.find(".attendance .Lack").attr("tips", LackName.substring(0, LackName
								.length - 1));
						}
						$(".course_now .swiper-wrapper").append(li);
					}
					//教师考勤赋值
					$(".statistics_content .All").text(msg.data.length);
					$(".statistics_content .Actual").text(Teanomal + Tealate);
					$(".statistics_content .Late").text(Tealate);
					$(".statistics_content .Lack").text(Tealack);
					if (TeaLateName.length > 0) {
						$(".statistics_content .Late").attr("tips", TeaLateName.substring(0,
							TeaLateName
							.length - 1));
					}
					if (TeaLackName.length > 0) {
						$(".statistics_content .Lack").attr("tips", TeaLackName.substring(0,
							TeaLackName
							.length - 1));
					}
					//轮播学生考勤
					if (msg.data.length > 1) {
						attendSwiper = new Swiper('.course_now', {
							spaceBetween: 0,
							slidesPerView: 1,
							loop: true,
							autoplay: {
								delay: 500000,
								disableOnInteraction: false,
							}
						});
					}
				} else {
					$(".course_now").hide();
					$(".nodata").show();
				}
				//下节课
				if (msg.obj && msg.obj.length > 0) {
					for (var i = 0; i < msg.obj.length; i++) {
						var item = msg.obj[i];
						var li = $('.clone .later').clone();
						li.find(".course_later_name").text(item.subjectName);
						li.find(".course_later_time").text(item.startTime.split(' ')[1].substring(
							0, 5) + '-' + item.endTime.split(' ')[1].substring(0, 5));
						li.find('.course_later_time').attr('time', item.startTime);
						li.find(".course_later_tname").text(item.teacherName);
						li.find(".course_later_classname").text(item.className);
						$(".course_later .swiper-wrapper").append(li);
					}
					if (msg.obj.length > 1) {
						var objSwiper = new Swiper('.course_later', {
							spaceBetween: 0,
							slidesPerView: 1,
							loop: true,
							autoplay: {
								delay: 500000,
								disableOnInteraction: false,
							}
						});
					}
				} else {

				}
				//有课的情况下,定时刷新
				if ((msg.data && msg.data.length > 0) || (msg.obj && msg.obj.length > 0)) {
					ChangeTime();
				}
			} else {
				$(".nodata").show();
			}
		}
	});
}

function ChangeTime() {
	var exsit = false;
	var startTime;
	//当前在上课的集合
	var arryCourse = $('.course_now .swiper-wrapper .coursetime');
	for (var i = 0; i < arryCourse.length; i++) {
		var item = $(arryCourse[i]);
		//下课时间
		if (item.attr('time')) {
			startTime = item.attr('time');
			var date3 = new Date(startTime).getTime() - new Date().getTime(); //时间差的毫秒数
			//计算出小时数
			var leave1 = date3 % (24 * 3600 * 1000) //计算天数后剩余的毫秒数
			var hours = Math.floor(leave1 / (3600 * 1000))
			//计算相差分钟数
			var leave2 = leave1 % (3600 * 1000) //计算小时数后剩余的毫秒数
			var minutes = Math.floor(leave2 / (60 * 1000))
			var value = (hours > 0 ? hours + "小时 " : "") + (minutes + 1) + "分钟";
			//下课时间
			item.html("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;离下课：" + value);
			if (date3 > 0) {
				exsit = true;
			} else {
				getCurrentSubjectById();
			}
		}
	}
	if (exsit) {
		setTimeout(ChangeTime, 15000);
	}
	//当前没有课在上
	var arrNextCourse = $('.course_later .swiper-wrapper .course_later_time');
	if (!exsit && arrNextCourse.length > 0) {
		setTimeout(getCurrentSubjectById, 60000);
	}
}


//课堂考勤点击事件
$("body").on("click", "li p[tips]", function() {
	var tips = $(this).attr("tips");
	if (tips && tips.length > 0) {
		var width = 'auto';
		if ($(this).attr("tips").length > 30) {
			width = '500px';
		}
		layer.tips(tips, $(this), {
			tips: [1, '#3595CC'],
			time: 3000,
			area: width
		});
	}
})

function timediffer(endTime) {
	var now = new Date();
	var year = now.getFullYear();
	var month = now.getMonth() + 1;
	var day = now.getDate();
	var hours = now.getHours();
	var minutes = now.getMinutes();
	var nowTime = new Date(year, month, day, hours, minutes).getTime();
	var endTimeSplit = endTime.split(' ')[1].split(':');
	var endTime = new Date(year, month, day, endTimeSplit[0], endTimeSplit[1]).getTime();
	//计算出小时数
	var differ = endTime - nowTime;
	var leave1 = differ % (24 * 3600 * 1000); //计算天数后剩余的毫秒数
	var hours = Math.floor(leave1 / (3600 * 1000));
	//计算相差分钟数
	var leave2 = leave1 % (3600 * 1000); //计算小时数后剩余的毫秒数
	var minutes = Math.floor(leave2 / (60 * 1000));
	return hours * 60 + minutes;
}