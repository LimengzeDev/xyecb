var swiper;
var attendSwiper;
$(function() {
	getFunctionRoomInfo();
	getSignCount();
});

function getSignCount() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getSignCount&type=XinLi',
		data: {
			"placeId": placeId,
			"columnId": columnId
		},
		success: function(msg) {
			$('.TeaName').empty();
			if (msg.code) {
				$('.TeaNum').html(msg.obj+" 人");
				if(msg.data){
					var data=JSON.parse(msg.data);
					for (var i = 0; i < data.length; i++) {
						var a = data[i];
						if (a.status > 0) {
							$('.TeaName').append("<span class='green'>" + a.teaName + "</span>")
						} else {
							$('.TeaName').append("<span>" + a.teaName + "</span>")
						}
					}
				}
			}
			if($('.TeaName span').length==0){
				$('.TeaName').html("<span>暂无教师</span>")
			}
		},
		complete:function() {
			setTimeout(getSignCount,60000);
		}
	})
}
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
				$(".info").html(msg.data.RoomDesc);
				if (msg.data.ImgUrl) {
					$('.img').css("background-image", "url('" + webUrl + msg.data.ImgUrl.split('|')[0] +
						"')")
				}

				if (msg.data.ActivityImgs) {
					var ImgUrl = msg.data.ActivityImgs.split('|').filter(a => {
						return a.trim() && a
					});
					for (i = 0; i < ImgUrl.length; i++) {
						$('<li  class="swiper-slide pr"  id="' + this.ID +
							'"><a class="pic" href="' + (webUrl + ImgUrl[i]) +
							'"><img data-preview-src="" data-preview-group="1" src="' +
							(webUrl + ImgUrl[i]) + '" /></a></li>').appendTo('.carousel');
					}
					//填充数据
					if ($('.carousel .swiper-slide').length > 3) {
						swiper = new Swiper('.swiper-container', {
							spaceBetween: 20,
							slidesPerView: 3,
							loop: true,
							autoplay: {
								delay: 5000,
								disableOnInteraction: false,
							}
						});
					}else{
						swiper = new Swiper('.swiper-container', {
							spaceBetween: 20,
							slidesPerView: 3,
							autoplay:false
						});
					}
					baguetteBox.run('.carousel');
				}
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
		area: ['1080px', '800px'],
		content: url + "?callname=" + callname,
		end: function() {}
	});
}