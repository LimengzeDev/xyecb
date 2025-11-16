var swiper;
var Count = 0;
var video;
$(function() {
	video = document.getElementById('video');
	ValidateLogin();
	GetNote();
	GetVideo();
	TimerVideo();
	getSchoolActivity();
	if (localStorage.getItem("xinli") == "1") {
		$(".xinli,.new-xinli").show();
		$(".new").hide();
		//心理预约
		$(".xinli").click(function() {
			if ($('.content').width() < 768) {
				layer.open({
					type: 2,
					title: false,
					closeBtn: 0,
					shadeClose: true,
					move: false,
					shift: 2,
					area: ['550px', '500px'],
					content: "xinli-iccard.html"
				});
			} else {
				layer.open({
					type: 2,
					title: false,
					closeBtn: 0,
					shadeClose: true,
					move: false,
					shift: 2,
					area: ['700px', '466px'],
					//			area: ['1050px', '700px'],
					content: "xinli-iccard.html"
				});
			}
		})
	}
});

function GetNote() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Notes",
		data: {
			"action": "getSchoolNotes",
			"columnId": columnId,
			pageSize: 5,
			currentPageIndex: 1
		},
		dataType: "json",
		cache: false,
		success: function(result) {
			if (result && result.code) {
				if (result.data.length > 0) {
					$(result.data).each(function() {
						$(".infoList").append("<li id='" + this.ID + "'>" + this.NoteTitle.trim() +
							"</li>");
					})
				}
				if (result.data.length > 1) {
					var top = $(".infoList li").eq(0).innerHeight();
					setInterval("noticeUp('.note-scroll ul','-" + top + "px',500)", 4000);
				}
				$(".note-scroll li").click(function() {
					location.href = "school-note-show.html?id=" + this.id;
				});
			}
		}
	});
}
//获取校园风采
function getSchoolActivity() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getSchoolActivity&type=School',
		data: {
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code) {
				if (msg.data.length > 0) {
					var nCount = 0;
					//填充数据
					$.each(msg.data, function(i, n) {
						var uploadFilePath = n.ImgPath.split('|');
						for (i = 0; i < uploadFilePath.length; i++) {
							if (uploadFilePath[i] == "") return;
							if (nCount > 10) {
								break
							};
							$('<li  class="swiper-slide"  id="' + n.ID + '"><a href="' + (
										webUrl + uploadFilePath[i]) + '"><img class="" src="' + $
									.getThumbPath(
										webUrl + uploadFilePath[i]) +
									'" data-preview-src="" data-preview-group="1" /></a></li>')
								.appendTo(
									'.works');
							nCount++;
						}
					});

					var i = 0;
					var widthCount = 0;
					var loop = false;
					//图片加载后,再计算是否滑动
					$('.works').imagesLoaded().progress(function(instance, image) {
						widthCount += $('.works').find('li').eq(i).width();
						if (loop == false && widthCount >= $('.works').width()) {
							loop = true;
							swiper = new Swiper('.swiper-container', {
								spaceBetween: 0,
								slidesPerView: "auto",
								loop: true,
								autoplay: {
									delay: 5000,
									disableOnInteraction: false,
								}
							});
							baguetteBox.run('.works');
							//30秒无操作关闭
							document.querySelector('.works').addEventListener('tap', function(
								event) {
								colsetimer = setTimeout(closeimg, 30000);
							})
							document.querySelector('#baguetteBox-overlay').addEventListener(
								'drag',
								function(event) {
									clearTimeout(colsetimer);
									colsetimer = setTimeout(closeimg, 30000);
								})
						}
						i++;
						if (i == $('.works').find('li').length) {
							baguetteBox.run('.works');
						}
					});
				}
			}
		}
	});
}

function closeimg() {
	$('#close-button').click();
}

function TimerVideo() {
	if (Count > 0) {
		Count--;
	}
	setTimeout(TimerVideo, 1000);
}
//获取视频
function GetVideo() {
	var canplay = false;
	var video_list;
	var video_count;
	var domain = "";
	var videoType = 0;
	var curr = 0;

	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolVideo",
			columnId: columnId
		},
		success: function(msg) {
			if (msg.code) {
				if (msg.obj) {
					domain = msg.obj;
				}
				if (msg.obj1) {
					videoType = msg.obj1;
				}
				video_list = msg.data;
				video_count = video_list.length;
				play();
			}
		}
	});
	video.addEventListener("canplaythrough", function() {
		canplay = true;
	});

	video.addEventListener('ended', play);
	//点击全屏
	$('#video').on("touchstart", (function(e) {
		if (canplay && Count == 0) {
			Count = 1;
			if (!document.webkitIsFullScreen) {
				var fullscreenvideo = fullscreen(video);
				video[fullscreenvideo]();
			} else {
				document.webkitCancelFullScreen();
			}
		}
		e.stopPropagation();
	}))
	// 添加屏幕尺寸变化监听，确保全屏下视频正确显示
	$(window).resize(function() {
		if (document.webkitIsFullScreen) {
			// 确保全屏状态下视频正确显示
			video.style.width = '100%';
			video.style.height = '100%';
		}
	});
	// 添加全屏状态变化监听器
	document.addEventListener('webkitfullscreenchange', function() {
		if (!document.webkitIsFullScreen) {
			// 退出全屏时静音
			video.muted = true;
		} else {
			// 进入全屏时取消静音
			video.muted = false;
		}
	}, false);

	function fullscreen(elem) {
		var prefix = 'webkit';
		if (elem[prefix + 'EnterFullScreen']) {
			return prefix + 'EnterFullScreen';
		} else if (elem[prefix + 'RequestFullScreen']) {
			return prefix + 'RequestFullScreen';
		};
		return false;
	};

	function play() {
		if (document.webkitIsFullScreen) {
			document.webkitCancelFullScreen();
		}

		canplay = false;
		if (video_list.length == 0) {
			$('#video').hide();
			return;
		};
		video.poster = "images/video.gif";
		$('#video').show();
		//				video_list=["http://192.168.1.18/b.mp4"];
		//		$("#video").attr("src", video_list[curr]);
		//var reg = /[a-zA-z]+:\/\/[^\s]*/;
		if (videoType == 0) {
			setFile('video', webUrl + video_list[curr].Path);
		} else {
			setFile('video', domain + video_list[curr].Path);
		}

		if (!document.webkitIsFullScreen) {
			video.muted = true;
		} else {
			video.muted = false;
		}
		curr++;
		if (curr >= video_count) {
			curr = 0; //播放完后，重新播放
		}
	}
}

function CancelFullScreen() {
	if (document.webkitIsFullScreen) {
		document.webkitCancelFullScreen();
		video.muted = true;
	}
}