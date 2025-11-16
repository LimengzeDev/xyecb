//loading框index
var loadindex;
var reconnecttimer;
var classId_stu = localStorage.getItem("classId_stu");
var plus;
$(function() {
	$('body').on('tap', 'a', function() {
		if (this.href != '' && this.href != null) {
			document.location.href = this.href;
		}
	})
	$(".note-scroll").click(function() {
		var id = localStorage.getItem("NoteId");
		if (id) {
			redirect("school-note-show.html?id=" + id);
		} else {
			redirect("school-note-show.html");
		}

	});
	// 返回按钮
	$('.back,.btn-back').click(function() {
		if ($(this).attr("url") && $(this).attr("url").length > 0) {
			redirect($(this).attr("url"));
		} else {
			history.back(-1);
		}
	});
	//返回首页
	$('.btn-index').click(function() {
		if (parent.heartCheck) {
			parent.heartCheck.reset().start();
		}
		redirect('index.html');
	});

	//考勤
	$('.btn-attence').click(function() {
		var AttendanceMode = localStorage.getItem("AttendanceMode");
		if (AttendanceMode != "4") {
			var attence_url = "attence.html";
			layer.open({
				type: 2,
				title: false,
				shadeClose: true,
				move: false,
				shift: 2,
				area: ['1650px', '900px'],
				content: attence_url,
				end: function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}
			});
		} else {
			var _currentPage = parent.pageName();
			if (_currentPage == "exam.html") {
				plus.faceHelper.FaceRecognitionExtend(url, placeId, 2, "", getUUID(), function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}, function() {});
			} else {
				plus.faceHelper.FaceRecognitionExtend(url, placeId, 1, "", getUUID(), function() {
					if (typeof(GetAttence) == "function") {
						GetAttence();
					}
					if (typeof(GetStudentList) == "function") {
						GetStudentList();
					}
					if (typeof(GetClassTime) == "function") {
						GetClassTime();
					}
				}, function() {});
			}
		}
	})
})
// 设置ajax加载时效果
function setAjaxLoading() {
	var _loading = $('#ajaxLoading');
	var _loadingShade = $('#ajaxShade');
	if (_loading.length < 1) {
		_loading = $(
				'<div class="ajaxLoading" id="ajaxLoading"><div class="ajaxContent"><i class="ico"></i>加载中</div></div>')
			.hide();
		$("body").append(_loading);
	}
	if (_loadingShade.length < 1) {
		_loadingShade = $('<div class="ajaxShade" id="ajaxShade"></div>').hide();
		$("body").append(_loadingShade);
	}
	$(window).resize(function() {
		setLoadingPosition();
	});

	function setLoadingPosition() {
		var winWidth = $(window).width();
		var winHeight = $(window).height();
		var _width = _loading.width();
		var _height = _loading.height();
		_loading.css({
			"left": (winWidth / 2 - _width / 2),
			"top": (winHeight / 2 - _height / 2)
		});
	}
	$(document).ajaxSend(function() {
		setLoadingPosition();
		_loadingShade.show();
		_loading.show();
	});
	$(document).ajaxStop(function() {
		_loadingShade.hide();
		_loading.hide();
	});
	$(document).ajaxError(function() {
		_loadingShade.hide();
		_loading.hide();

	});
};

function networkChange() {
	layer.alert('成功连接WIFI <br> 程序即将重启', {
		icon: 1,
		title: false,
		closeBtn: 0,
		btn: ['重启'],
		area: ['390px', '200px'],
		success: function(layero, index) {
			var num = layero.find(".layui-layer-btn a").length;
			layero.find(".layui-layer-btn a").css("width", 100 / num + "%");
		},
		yes: function(index, layero) {
			jsHelper.reboot();
			layer.close(index);
		}
	});
}


//预加载
function lazyimg(url) {
	// 	var img = new Image();
	// 	img.src = url;
	// 	if(img.complete) {
	// 		$("body").css("cssText", "background-image:url(" + img.src + ") !important");
	// 	} else {
	// 		img.onload = function() {
	// 			$("body").css("cssText", "background-image:url(" + img.src + ") !important");
	// 		}
	// 	}
}
//弹窗刷卡
function swiperCard(url) {
	layer.open({
		type: 2,
		title: false,
		closeBtn: 0,
		shadeClose: true,
		move: false,
		shift: 2,
		area: ['1150px', '700px'],
		content: "swipe-card.html?url=" + url
	});
}