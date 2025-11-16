$(function() {
	GetVideo();
	getNews();
	getYuyues();
	getFunctionPics();
});

function getFunctionPics() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		data: {
			"action": "getFunctionRoomActivityImgs",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code && msg.data.length > 0) {
				$(".carousel").empty();
				var n = 0;
				$(msg.data).each(function() {
					if (this.ImgUrl) {
						var ImgUrl = this.ImgUrl.split('|').filter(a => {
							return a.trim() && a
						});
						for (i = 0; i < ImgUrl.length; i++) {
							if (ImgUrl[i] == "" || n > 22) return;
							n++
							var item = $('<li  class="swiper-slide pr"><img src="' +
								(webUrl + ImgUrl[i]) + '" /></li>');
							item.click(function() {
								layer.photos({
									photos: {
										"data": [{
											"src": $(this).find("img").attr(
												"src")
										}]
									}
								});
							})
							$('.carousel').append(item);
						}
					}
				})
				//填充数据
				if ($('.carousel .swiper-slide').length > 1) {
					 new Swiper('.swiper-container', {
						spaceBetween: 0,
						slidesPerView: 1,
						loop: true,
						autoplay: {
							delay: 5000,
							disableOnInteraction: false,
						},
						pagination: {
							el: ".swiper-pagination",
						}
					});
				} else {
					$('<li  class="swiper-slide pr"  id="1"><a class="pic"><img data-preview-src="" data-preview-group="1" src="images/index/img_default.jpg" /></a></li>').appendTo('.carousel');
				}
			}
		}
	});
}
var swiper;
//获取预约记录
function getYuyues() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		data: {
			"action": "getReservation",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code && msg.data.length > 0) {
				$(".swiper-yuyue .swiper-wrapper").empty();
				$(msg.data).each(function(i, n) {
					var li = $("<div class='swiper-slide'>" + this.ReservationNo + "号 " + this
						.Status +
						" </div>");
					$(".swiper-yuyue .swiper-wrapper").append(li);
				});
				if (msg.data.length > 3) {
					if (swiper) {
						swiper.update();
					} else {
						swiper = new Swiper(".swiper-yuyue", {
							direction: "vertical",
							slidesPerView: 3,
							loop: true,
							autoplay: {
								delay: 3000,
								disableOnInteraction: false,
							}
						});
					}
				} else if (swiper) {
					swiper.destroy(false, false);
				}
			}
		},
		complete: function() {
			setTimeout(getYuyues, 60000);

		}
	});
}
//获取新闻
function getNews() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		data: {
			"action": "getXinLiNews",
			"columnId": columnId,
			"pageSize": 4,
			"currentPageIndex": 1,
			"callname": 'xinlinews',
			"IsShowECB": 2
		},
		success: function(msg) {
			if (msg.code && msg.data.length > 0) {
				$(".news-list").empty();
				$(msg.data).each(function(i, n) {
					if (i == 0) {
						if (this.ImgUrl) {
							$('.news-top').css("background-image", "url(" + (webUrl + this
								.ImgUrl) + ")")
						}
						$('.news-top').attr("nid", this.Id);
						$('.news-top-title').html(this.Title);
					} else {
						var li = $(
							"<li><span class='news-title'></span><span class='news-date'></span></li>"
						);
						li.find(".news-title").html(this.Title);
						li.find(".news-date").html(new Date(this.AddTime).Format(
							"yyyy.MM.dd"));
						li.attr("nid", this.Id);
					}
					$(".news-list").append(li);
				})
				$(".news-list li,.news-top").click(function() {
					redirect("newDetails.html?id=" + $(this).attr("nid"));
				})
			}
		}
	});
}

function swiperPage(url, callname) {
	layer.open({
		type: 2,
		title: false,
		shadeClose: true,
		closeBtn: false,
		move: false,
		shift: 2,
		area: ['1350px', '800px'],
		content: url + "?callname=" + callname,
		end: function() {}
	});
}
var Count = 0;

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
	var video = document.getElementById('video');
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getFunctionRoomInfo&type=ClassInfo',
		data: {
			"id": placeId
		},
		success: function(msg) {
			if (msg.code) {
				if (msg.obj2) {
					$('.info-content').html(msg.obj2);
				}
				if (msg.data.OperateVideo) {
					TimerVideo();
					var videoType = 0;
					if (msg.obj) {
						domain = msg.obj;
					}
					if (msg.obj1) {
						videoType = msg.obj1;
					}
					video_list = [{
						"Path": msg.data.OperateVideo
					}];
					video_count = video_list.length;
					play();
				}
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
				launchIntoFullscreen(video);
			} else {
				exitFullscreen();
			}
		}
		e.stopPropagation();
	}))

	function launchIntoFullscreen(element) {
		if (element.requestFullscreen) {
			element.requestFullscreen();
		} else if (element.webkitRequestFullscreen) {
			element.webkitRequestFullscreen();
		}
		CleanRedirectTimer();
		video.muted = false;
	}

	function exitFullscreen() {
		if (document.exitFullscreen) {
			document.exitFullscreen();
		} else if (document.webkitExitFullscreen) {
			document.webkitExitFullscreen();
		}
		RedirectTimer(30000);
		video.muted = true;
		//退出全屏恢复音量
		var classMode = localStorage.getItem("classMode")
		if (classMode == "3" || classMode == "4") {
			plus.device.setVolume(0);
			console.log('恢复音量:0');
		} else {
			plus.device.setVolume(100);
			console.log('恢复音量:1');
		}
	}

	function play() {
		if (document.webkitIsFullScreen) {
			exitFullscreen();
		}
		canplay = false;
		if (video_list.length == 0) {
			$('#video').hide();
			return;
		};
		video.poster = "images/video.gif";
		$('#video').show();
		if (videoType == 0) {
			setFile('video', webUrl + video_list[curr].Path);
		} else {
			setFile('video', domain + video_list[curr].Path);
		}
		curr++;
		if (curr >= video_count) {
			curr = 0; //播放完后，重新播放
		}
	}
}