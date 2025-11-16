//校务日志-初始化打分界面
function InitSocre(id) {
	$.ajax({
		url: url + '/api/ecb/api.ashx?type=XWRZ',
		type: 'get',
		dataType: 'json',
		data: {
			'action': 'GetScoreByClassId',
			'classid': id,
			'userid': userId
		},
		success: function(data) {
			if(data.score.indexOf("li") != -1) {
				$(".nodata").hide();
			} else {
				$(".nodata").show();
				$("#btnGrade").hide();
				return;
			}
			$('#ScoreInfo ul').html(data.score);
			$("#ScoreInfo .down").text("-");
			$("#ScoreInfo .up").text("+");
			$('#ClassInfo ul').html(data.info);
		},
		error: function() {
			layer.msg('网络问题,请稍后再试');
		}
	})
}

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
				$.each(result.data, function(i, n) {
					var _li = $('<li></li>').click(function() {
						var li = $(this);
						li.addClass("blg1").siblings("li").removeClass("blg1");
						$(".selClass").html(n.ClassName).attr("cid", n.ClassId);
						//校务日志
						InitSocre(n.ClassId);
						layer.closeAll("page");
					});
					//默认第一个班
					if(i == 0) {
						_li.addClass("blg1");
						$(".selClass").html(n.ClassName).attr("cid", n.ClassId);
					}
					if(classid) {
						if(n.ClassId.toString().toLowerCase() == classid.toString().toLowerCase()) {
							$(".classlist li").removeClass("blg1");
							_li.addClass("blg1");
							$(".selClass").html(n.ClassName).attr("cid", n.ClassId);
						}
					}
					_li.append($('<span>' + n.ClassName + '</span>'));
					$('.classlist').append(_li);
				});
			}
		},
		complete: function() {
			if($(".selClass").attr("cid")) {
				$(".nodata").hide();
				//校务日志
				InitSocre($(".selClass").attr("cid"));
			} else {
				$(".nodata").show();
				$("#btnGrade").hide();
			}
		}
	})
}
//校务日志-分值人数打分事件
$(document).on("click", ".score span.down", function() {
	var obj = $(this).siblings('input');
	var r = /^(-)?\d+(\.\d+)?$/;
	if(r.test(obj.val())) {
		var j = parseInt(obj.val());
		obj.val(j - 1);
	} else {
		obj.val(-1);
	}
})
$(document).on("click", ".score span.up", function() {
	var obj = $(this).siblings('input');
	var r = /^(-)?\d+(\.\d+)?$/;
	if(r.test(obj.val())) {
		var j = parseInt(obj.val());
		obj.val(j + 1);
	} else {
		obj.val(1);
	}
})
//校务日志-其他类型打分事件
$(document).on("click", "#btnGrade", function() {
	if(!$(".selClass").attr("cid")) {
		return;
	}
	//打分数据
	var Values = '';
	var IsAllRight = true;
	var bool = true;

	//获取打分总人数
	var count = 0;
	$("#ClassInfo li").each(function() {
		if(($(this).html().indexOf("总人数")) != -1) {
			count = parseInt($(this).text().replace(/[^0-9]/ig, ""));
		}
	});

	//优良类型
	$('#ScoreInfo .Other span').each(function() {
		var obj = $(this);
		if(obj.hasClass("checked")) {
			var value = obj.html();
			var itemid = obj.parent().attr("itemid");
			Values = Values + itemid + '|' + value + ','
		}
	})
	//数值类型
	$('#ScoreInfo .score input').each(function() {
		var obj = $(this);
		var value = obj.val();
		var itemid = obj.attr("itemid");
		//数字验证
		// var r = /^(-)?\d+(\.\d+)?$/;
		var r = /^(-)?[0-9]\d*$/;
		if(r.test(value)) {
			//是否到上下限
			if(r.test(obj.attr("min"))&&r.test(obj.attr("max"))) {
				if(parseInt(obj.attr("min"))>parseInt(value)||
				parseInt(obj.attr("max"))<parseInt(value)){
					layer.msg('<p>'+obj.parent().siblings('.name').html()+'分数不能小于'+obj.attr("min")+'</p>或者大于'+obj.attr("max"));
					bool = false;
					obj.val("0");
				}
			}
			Values = Values + itemid + '|' + value + ','
		} else {
			//obj.addClass("error");
			IsAllRight = false;
			layer.msg('请输入数字');
			obj.val("0");
			bool = false;
		}
	})
	//整数验证
	var re = /^[0-9]\d*$/;

	if(Values.length > 0 && bool == true) {
		var date = $('.SearchDate').attr("date");
		$.ajax({
			url: url + '/api/ecb/api.ashx?type=XWRZ',
			type: 'get',
			async: false,
			dataType: 'html',
			data: {
				'action': 'SaveScoreByClassId',
				'Values': Values,
				'classid': $(".selClass").attr("cid"),
				'userid': userId
			},
			success: function(data) {
				if(IsAllRight) {
					swal({
						title: "成功！",
						text: "保存成功！",
						type: "success"
					}, function() {
						//校务日志
						InitSocre($(".selClass").attr("cid"));
					});
				} else {
					layer.msg(data);
				}
			},
			error: function() {
				layer.msg('网络问题,请稍后再试');
			}
		})
	}
})
