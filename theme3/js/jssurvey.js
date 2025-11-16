//满意度调查-获取满意度调查
function GetJSSurvey() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx' + '?action=getSurveyList&type=WJDC',
		data: {
			userId: userId,
			pageSize: 8,
			currentPageIndex: 1
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if(result && result.code) {
				$.each(result.data, function(i, n) {
					var _li = $('<li data-id="' + n.Id + '"></li>').click(function() {
						$(this).addClass("bbcr1").siblings().removeClass("bbcr1");
						getSurveyDetailList(n.Id);
					});
					_li.append('<i>' + new Date(n.StartDate).Format("yyyy/MM/dd") + '-' + new Date(n.EndDate).Format("yyyy/MM/dd") + '</i>');
					_li.append('<span>' + n.Title + '</span>');
					$(".jssurvey-list ul").append(_li);
				});
				$('.jssurvey-list li').eq(0).click();

			}
		},
		error: function() {}
	});
};

//满意度调查-获取教师
function getSurveyDetailList(id) {
	$(".teachers-list ul").empty();
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx' + '?action=getSurveyDetailList&type=WJDC',
		data: {
			"surveyId": id,
			"userId": userId
		},
		success: function(msg) {
			if(msg.code) {
				$.each(msg.data, function(i, n) {
					//默认图片
					var photo = "images/index/menu_teacher1.png";
					if(n.Photo && n.Photo.length > 0) {
						photo = webUrl + n.Photo;
					}
					var act = "edit";
					var className = "";
					if(n.status > 0) {
						className = "done";
						act = "view";
					}
					if(!msg.obj) {
						act = "view";
					}
					var li = $('<li></li>').addClass(className).click(function() {
						var _url = "jssurvey_student_show.html?id=" + id + "&subjectcode=" + n.SubjectCode + "&teacherNo=" + n.TeacherNo + "&act=" + act;
						layer.open({
							type: 2,
							title: false,
							shadeClose: true,
							move: false,
							shift: 2,
							area: ['1050px', '700px'],
							content: _url,
							success: function() {
								CleanRedirectTimer();
							},
							end: function() {
								RedirectTimer(30000);
							}
						});
					});
					var img = $('<div class="img" ><i></i><div style="background-image: url(' + photo + ')"></div></div>');
					//var img = $('<div class="img" ><i></i><img  src="' + photo + '"/></div>');
					var label = $('<label>' + n.TName + '<br>(' + n.DictText + ')</label>');
					$(".teachers-list ul").append(li.append(img, label));
				})
			}
		}
	});
};