var swiper;
var getMsgJson;
var msg_swiper;

//获取新闻
function GetTopNew() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=News",
		data: {
			"action": "getClassNews",
			"columnId": columnId,
			"showType": "2",
			"pageSize": 3,
			"currentPageIndex": 1
		},
		success: function(msg) {
			if (msg.code && msg.data.length > 0) {
				//获取轮播图片
				$(".news-container .swiper-wrapper").html("");
				$(msg.data).each(function(i) {
					var item = $("<div class='swiper-slide' nid='" + this.Id +
						"'><img /><ul class='mask bbcr1'><li></li><li class='content'></li></ul></div>");
					item.find(".mask li").eq(0).html(this.Title);
					item.find(".mask li").eq(1).html(this.Content.stripHTML());
					item.find("img").attr("src", webUrl + this.ImgUrl);
					var Id = this.Id;
					$(".news-container .swiper-wrapper").append(item);
				});
				swiper = new Swiper('.news-container', {
					pagination :{
						el: '.swiper-pagination',
						    type: 'bullets'
					},
					spaceBetween: 30,
					loop: true,
					autoplay: {
						delay: 3000,
						disableOnInteraction: false,
					},
				});
			}
			$(".news-container .swiper-slide").click(function() {
				if($(this).attr("nid")){
					redirect("newsdetails.html?nid=" + $(this).attr("nid"));
				}
			})
		}
	});
}
