//学生信息
function GetStudentInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getStudentInfo",
			"id": userId
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result.data) {
				$(".middle-left-top .stuname b").html(result.data.studentName); //姓名

				//头像
				if(result.data.photo.length > 0) {
					$(".photo").css("background-image", "url(" + webUrl + result.data.photo + ")");
				} else {
					$(".photo").css("background-image", "url(images/index/student_photo.png)");
				}
				if(result.data.Motto.length > 0) {
					$(".motto").html('座右铭：' + result.data.Motto);
				}
				if(result.data.SelfIntroduction.length > 0) {
					$(".profile").html(result.data.SelfIntroduction);
				}
			}
		}
	});
}
//获取学生荣誉
function getStudentWorks() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getStudentFenCai&type=StudentInfo',
		data: {
			"id": userId,
			pageSize: 30,
			currentPageIndex: 1
		},
		success: function(msg) {
			$(".works").html("");
			if(msg.code) {
				if(msg.data.length > 0) {
					//填充数据
					$.each(msg.data, function(i, n) {
						if (n.FilePath) {
							var item = $('<li class="swiper-slide pic"><img src="' + (
									webUrl + n.FilePath) + '" /></div>').appendTo('.works');
						}
						//										appendSwiper(item);
					});
					$('.works img').click(function() {
						layer.photos({
							photos: {
								"data": [{
									"src": $(this).attr("src")
								}]
							}
						});
					})
				}
			}
		}
	});
}

//没有打分权限不显示班级评比
function InitClass() {
	$.ajax({
		url: url + '/api/ecb/api.ashx?type=XWRZ',
		type: 'get',
		dataType: 'json',
		data: {
			'action': 'GetClassByUserId',
			'userid': userId
		},
		success: function(result) {
			if(result && result.code) {
				$('#pbqx').show();
			} else {
				$('#pbqx').hide();
			}
		}
	})
}