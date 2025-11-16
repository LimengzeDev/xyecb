var timeout;
console.log("双人办公室牌");
$(function() {
	GetTeaInfo();
	TimerVideo();
	GetVideo();
	//长按设置
	mui.init({
		gestureConfig: {
			longtap: true,
			hold: true,
			release: true,
			drag: true,
		}
	});
	document.querySelector('.content').addEventListener('hold', function(event) {
		if (event.target == this) {
			console.log('长按');
			clearTimeout(timeout);
			timeout = setTimeout(function() {
				redirect("system.html");
			}, 5000);
		}
	}, false);
	document.querySelector('.content').addEventListener('release', function(event) {
		console.log('离开');
		if (timeout) {
			console.log('清除');
			clearTimeout(timeout);
		}
	}, false);
	document.querySelector('.content').addEventListener('drag', function(event) {
		console.log('拖动');
		if (Math.abs(event.detail.deltaY) > 50 || Math.abs(event.detail.deltaX) > 50) {
			if (timeout) {
				console.log('清除');
				clearTimeout(timeout);
			}
		}
	}, false);
});
var Count = 0;

function TimerVideo() {
	if (Count > 0) {
		Count--;
	}
	setTimeout(TimerVideo, 1000);
}

function GetVideo() {
	var canPlay = false;
	var video_count;
	var domain = "";
	var videoType = 0;
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolVideo",
			columnId: columnId
		},
		success: function(msg) {
			if (msg.code&&msg.data) {
				if (msg.obj) {
					domain = msg.obj;
				}
				if (msg.obj1) {
					videoType = msg.obj1;
				}
				var video_url;
				if (videoType == 0) {
					video_url = webUrl + msg.data[0].Path;
				} else {
					video_url = domain + msg.data[0].Path;
				}
				setFile('video', video_url);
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
						if (video_url) {
							layer.msg("视频下载中")
						} else {
							layer.msg("暂无视频")
						}
					}
				})
			}
		}
	});
}
function GetTeaInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TeacherInfo&_t=" + Date.now(),
		data: {
			"action": "GetTeacherByPlaceId",
			"placeId": placeId
		},
		success: function(msg) {
			if (msg.code) {
				var tea = msg.data[0];
				$('.mid-left .name').html(tea.CName);
				$('.mid-left .duty').html(tea.UserTypeName);
				$('.mid-left .status').attr("uid", tea.UserId);
				var Photo = 'images/photo.png';
				if (tea.Photo) {
					Photo = webUrl + tea.Photo;
				}
				$('.mid-left .tea-left').append("<img src='" + Photo + "'/>").click(function(){
					redirect("teadetails.html?teaid="+tea.UserId);
				});;
				var tea1 = msg.data[1];
				$('.mid-right .name').html(tea1.CName);
				$('.mid-right .duty').html(tea1.UserTypeName);
				$('.mid-right .status').attr("uid", tea1.UserId);
				var Photo = 'images/photo.png';
				if (tea1.Photo) {
					Photo = webUrl + tea1.Photo;
				}
				$('.mid-right .tea-left').append("<img src='" + Photo + "'/>").click(function(){
					redirect("teadetails.html?teaid="+tea1.UserId);
				});;
				GetTeaStatus();
			}else{
				console.log("index_GetTeaInfo:请求失败");
			}
		},
		error:function(){
			setTimeout(GetTeaInfo(),30000);
		}
	});
}