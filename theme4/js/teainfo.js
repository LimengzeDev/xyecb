function GetTeacherInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TeacherInfo",
		data: {
			"action": "getUserInfo",
			"id": userId
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if (result.data) {
				$(".teaname b").html(result.data.teacherName);
				//任教班级
				var teaclass = "";
				$.each(result.data.classList, function(i, n) {
					if (teaclass == "") {
						teaclass = "任课班级：";
					}
					teaclass = teaclass + n.className + "&nbsp;&nbsp;&nbsp;";
				});

				$(".tea-class").html(teaclass);
				//任教科目
				var teasubject = "";
				//填充数据
				$.each(result.data.subjects, function(i, n) {
					if (teasubject == "") {
						teasubject = "任课科目："
					}
					teasubject = teasubject + n + "&nbsp;&nbsp;&nbsp;";
				});

				$(".tea-subject").html(teasubject);
				//头像
				if (result.data.photo.length > 0) {
					$(".photo").css("background-image", "url(" + webUrl + result.data.photo + ")");
				} else {
					$(".photo").css("background-image", "url(images/index/menu_teacher1.png)");
				}

				//职务和职称
				$(".position").html(result.data.UserTypeName);
				//个人简介
				$(".profile").html(result.data.UserSummary);
			}
		}
	})
}

//获取教师作品
function getTeacherWork() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getTeacherWork&type=TeacherInfo',
		data: {
			"id": userId
		},
		success: function(msg) {
			if (msg.code) {
				if (msg.data.length > 0) {
					//填充数据
					$.each(msg.data, function(i, n) {
						var uploadFilePath = n.UploadFilePath.split('|');
						for (i = 0; i < uploadFilePath.length; i++) {
							$('<li  class="swiper-slide pic"  id="' + n.Id + '"><img src="' + (
								webUrl + uploadFilePath[i]) + '" /></li>').appendTo(
								'.works');
						}

					});
					var i = 0;
					var widthCount = 0;
					var loop = false;
					$('.works').imagesLoaded().progress(function(instance, image) {
						widthCount += $('.works').find('li').eq(i).width();
						if (loop == false && widthCount >= $('.works').width()) {
							loop = true;
							swiper = new Swiper('.swiper-container', {
								spaceBetween: 0,
								slidesPerView: "auto",
								loop: true,
								autoplay: {
									delay: 3000,
									disableOnInteraction: false,
								}
							});
						}
						i++
					});
					$(document).on("click", '.works img', function() {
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
