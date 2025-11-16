$(function(){
	ValidateLogin();
	RedirectTimer(30000);
	GetClassMate();
	GetTeacher(classid);
	GetClassLeader();
})
//获取老师信息
function GetTeacher(classid) {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TeacherInfo",
		data: {
			"action": "getTeacherInfoByClassId",
			"id": classid
		},
		success: function(msg) {
			if(msg.data) {
				if(msg.data.length > 0) {
					$(".teacherlist ul").html('');
					$(msg.data).each(function() {
						//默认图片
						var photo = "images/index/menu_teacher1.png";
						if(this.photo && this.photo.length > 0) {
							photo = webUrl + this.photo;
						}
						var subjectName = this.subjectName.length == 0 ? '暂无' : '-' + this.subjectName + '-';
						$(".teacherlist ul").append("<li href='#' teaid='" + this.teacherUserId + "'><div class='photo ' style='background-image:url(" + photo + ")' src='" + photo + "'></div><p class='course'>" + subjectName + "</p><p class='teaname'>" + this.teacherName + "</p></li>")
					});
					$(".teacherlist ul li").click(function() {
						redirect("teadetails.html?teaid=" + $(this).attr("teaid"));
					});
				}
			}
		}
	});
}

//获取学生信息
function GetClassMate(page, next) {
	$(".matelist .slide-ul").html('');
	var pageSize = 1000;
	var currentPageIndex = 1;
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getNormalStudentInfoByClassId",
			"id": classid,
			"pageSize": pageSize,
			"currentPageIndex": currentPageIndex
		},
		success: function(msg) {
			if(msg.data) {
				if(msg.data.length > 0) {
					//给ul填充数据
					$(msg.data).each(function(i) {
						//默认图片
						var photo = "images/index/student_photo.png";
						if(this.Photo && this.Photo.length > 0) {
							photo = webUrl + this.Photo;
						}
						var li = $("<li><div class='photo'></div><div class='stuName'></div></li>");
						li.attr('stuid', this.ID).find('.photo').css("background-image", "url('" + photo + "')");
						li.find('.stuName').html(this.StudentName);
						$(".student-ul").append(li);
					});
					$(".student-ul>li").click(function() {
						redirect("studetails.html?stuid=" + $(this).attr("stuid"));
					});
				}
			}
		}
	});
}

//班干部
function GetClassLeader() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getClassLeaderByClassId",
			"id": classid,
		},
		success: function(msg) {
			if(msg.data && msg.data.length > 0) {
				$(msg.data).each(function(i) {
					//默认图片
					var photo = "images/index/student_photo.png";
					if(this.Photo && this.Photo.length > 0) {
						photo = webUrl + this.Photo
					}
					//多个职位的情况
					var li = $('.leader-ul').find("li[stuid='" + this.StudentId + "']");
					if(li.length > 0) {
						li.find('ul').addClass("more");
						li.find('ul').append("<li>" + this.CadreName + "</li>");
					} else {
						 li = $("<li><div class='photo'></div><div class='stuName'></div><ul></ul></li>");
						li.attr('stuid', this.StudentId).find('.photo').css("background-image", "url('" + photo + "')");
						li.find('.stuName').html(this.StudentName);
						li.find('ul').append("<li>" + this.CadreName + "</li>");
						$(".leader-ul").append(li);
					}
				})
				$(".leader-ul>li .photo").click(function() {
					redirect("studetails.html?stuid=" + $(this).parent().attr("stuid"));
				});
				$('.leader-ul ul.more').click(function(){
					$(this).toggleClass("more");
				})
			}
		}
	})
}