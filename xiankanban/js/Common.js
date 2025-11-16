//loading框index
var loadindex;
var reconnecttimer;
var t;
//滚动
var num = 0;
var plus;
$(function() {
	$('body').on('tap', 'a', function() {
		if(this.href != '' && this.href != null) {
			document.location.href = this.href;
		}
	})
	
	// 返回按钮
	$('.back,.btn-back').click(function() {
		if($(this).attr("url") && $(this).attr("url").length > 0) {
			redirect($(this).attr("url"));
		} else {
			history.back(-1);
		}
	});
	//返回首页
	$('.btn-index').click(function() {
		if(parent.heartCheck) {
			parent.heartCheck.reset().start();
		}
		redirect('index.html');
	});
})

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

// 打开弹出层
function openWindow(layer, url) {
	window.location.href = url;
}
//条幅滚动
function Scroll() {
	//设置滚动速度
	var timer = setInterval(function() {
		goLeft();
	}, 20);
	//设置鼠标经过时滚动停止
	$(".head-left").hover(function() {
			clearInterval(timer);
		},
		function() {
			timer = setInterval(function() {
				goLeft();
			}, 20);
		})
}

function goLeft() {
	//750是根据你给的尺寸，可变的
	if(num == -$(".note-scroll span").eq(0).width() - 60) {
		num = 0;
	}
	num -= 1;
	$(".note-scroll .notecontent-scroll").css({
		left: num
	})
}
//预加载
function lazyimg(url) {

}

//弹窗刷卡
function swiperCard(url) {
	layer.open({
		type: 2,
		closeBtn:0,
		title: false,
		shadeClose: true,
		move: false,
		shift: 2,
		area: ['1050px', '700px'],
		content: "swipe-card.html?url=" + url
	});
}