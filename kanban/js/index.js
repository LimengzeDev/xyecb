
var chart1; //班级评比
var chart2; //功能室 使用率
var chart3; //设备监控
var chart4; //今日考勤
var chart5; //今日考勤
var isfirst = true;
$(function() {
	ValidateLogin();
	if (plus) {
		banjipingbi(); //班级评比
		functionRoom(); //功能室 使用率
		shebeijiankong(); //设备监控
		bingtu(); //饼图
		teaAttend(); //教师考勤
	} else {
		document.addEventListener("plusready", function() {
			banjipingbi(); //班级评比
			functionRoom(); //功能室 使用率
			shebeijiankong(); //设备监控
			bingtu(); //饼图
			teaAttend(); //教师考勤
		})
	}
	//页面数据刷新-10秒
	setInterval(function() {
		_indexHighcharts();
	}, 30000);
});
//首页 刷新统计图
function _indexHighcharts() {
	getGuestNum();
	//班级评比
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XWRZ",
		dataType: 'json',
		data: {
			"action": "GetSchoolClassPingbi",
			"columnId": columnId
		},
		success: function(msg) {
			if (chart1) {
				for (var _index = 0; _index < chart1.series.length; _index++) {
					chart1.series[_index].setData(msg.ydata[_index].data, false);
				}
				chart1.xAxis[0].categories = msg.xdata;
				chart1.redraw();
			} else if (!chart1 && msg.xdata.length > 0) {
				banjipingbi();
			}
		}
	});
	//班级内容统计
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		data: {
			"action": "getClassContentByIndex",
			"columnId": columnId
		},
		success: function(msg) {
			if (chart2) {
				for (var _index = 0; _index < chart2.series.length; _index++) {
					chart2.series[_index].setData(msg.ydata[_index].data, false);
				}
				chart2.xAxis[0].categories = msg.xdata;
				chart2.redraw();
			} else if (!chart2 && msg.xdata.length > 0) {
				functionRoom();
			}
		}
	});
	//设备监控
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetClassBrande",
			"columnId": columnId
		},
		success: function(data) {
			if (data.code && data.data.length > 0) {
				parent.socket.send("{'Action':'getModeList','Info':'" + data.obj + "'}");
				//获得消息事件 回传
				parent.socket.onmessage = function(msg) {
					//重置心跳
					parent.heartCheck.reset().start();
					var sum = 0;
					var banpai = new Array();
					var gongnnegshi = new Array();
					var loupai = new Array();
					var _banpaiSum = 0,
						_gongnengshiSum = 0,
						_loupaiSum = 0;
					var _data = JSON.parse(msg.data);
					// 不是父级的心跳信息
					if (typeof(_data.action) == "undefined") {
						$.each(data.data, function(index, dr) {
							$.each(_data, function(name, value) {
								//班牌
								if (dr.SeriaNo == name && dr.BrandsType == 1 && value == "离线") {
									_banpaiSum++;
								}
								//功能室
								if (dr.SeriaNo == name && dr.BrandsType == 2 && value == "离线") {
									_gongnengshiSum++;
								}
								//楼牌
								if (dr.SeriaNo == name && dr.BrandsType == 3 && value == "离线") {
									_loupaiSum++;
								}
							});
							sum++;
						})
						banpai[0] = data.obj1 - _banpaiSum;
						banpai[1] = _banpaiSum;
						gongnnegshi[0] = data.obj2 - _gongnengshiSum;
						gongnnegshi[1] = _gongnengshiSum;
						loupai[0] = data.obj3 - _loupaiSum;
						loupai[1] = _loupaiSum;
						$('.classBrandeSum').html("总数：" + sum + "台");
						var _sbData = [{
							name: '离线',
							data: [banpai[1], gongnnegshi[1], loupai[1]]
						}, {
							name: '在线',
							data: [banpai[0], gongnnegshi[0], loupai[0]]
						}];
						if (chart3) {
							for (var _index = 0; _index < chart3.series.length; _index++) {
								chart3.series[_index].setData(_sbData[_index].data, false);
							}
							chart3.redraw();
						} else if (!chart3) {
							shebeijiankong();
						}
					}
				}
			}
		}
	});
	//学生考勤
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceBySchool",
			"columnId": columnId
		},
		success: function(msg) {
			var _gnsdata = [{
				name: '全勤率',
				y: msg.data.Actual
			}, {
				name: '迟到率',
				y: msg.data.Late
			}, {
				name: '缺卡率',
				y: msg.data.Lack
			}, {
				name: '请假率',
				y: msg.data.Leave
			}];
			if (chart4) {
				chart4.series[0].setData(_gnsdata, false);
				chart4.redraw();
			} else if (!chart4) {
				bingtu();
			}
		}
	});

	//教师考勤
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getTeacherAttendanceStatic",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.obj && msg.obj != null) {
				var _gnsdata = [{
					name: '正常',
					y: msg.obj.Punctual
				}, {
					name: '迟到',
					y: msg.obj.Late
				}, {
					name: '缺卡',
					y: msg.obj.Lack
				}];
				if (chart5) {
					chart5.series[0].setData(_gnsdata, false);
					chart5.redraw();
				} else if (!chart5) {
					teaAttend();
				}
			} else {
				$("#jiaoshikaoqin").addClass("inclass").html("<img src='images/inclass.png' /><span>当前时间无课程安排</span>");
			}
		}
	});

	isfirst = false;
}

//班级评比
function banjipingbi() {
	$(".banjipingbi .loading").show();
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XWRZ",
		dataType: 'json',
		data: {
			"action": "GetSchoolClassPingbi",
			"columnId": columnId
		},
		success: function(msg) {
			chart1 = Highcharts.chart('banjipb', {
				chart: {
					type: 'column',
					backgroundColor: 'transparent'
				},
				credits: {
					enabled: false
				}, //右下角版权信息
				exporting: {
					enabled: false
				}, //右上角打印及导出功能
				title: {
					text: false
				},
				plotOptions: {
					column: {
						borderColor: "rgba(21, 47, 60, 1)"
					}
				},
				xAxis: {
					categories: msg.xdata,
					crosshair: true,
					labels: {
						style: {
							color: '#ffffff', //颜色
							fontSize: '12px' //字体
						}
					}
				},
				yAxis: {
					title: {
						text: null
					},
					labels: {
						style: {
							color: '#ffffff', //颜色
						}
					},
					gridLineWidth: 0,
					lineWidth: 1,
					tickWidth: 1,
				},
				tooltip: {
					headerFormat: '<span style="font-size:10px">{point.x}</span>',
					pointFormat: '<table><tr><td style="color:{point.color};padding:0">{series.name}:{point.name}:</td>' +
						'<td style="padding:0"><b>{point.y:.2f}</b></td></tr>',
					footerFormat: '</table>',
					shared: true,
					useHTML: true
				},
				legend: {
					enabled: false
				},
				series: msg.ydata
			});

		},
		complete: function() {
			$(".banjipingbi .loading").hide();
		}
	});
}
//班级内容统计
function functionRoom() {
	$(".functionRoom .loading").show();
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		data: {
			"action": "getClassContentByIndex",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code == 1) {
				$('#leijiCount').html(msg.leijiCount);
				$('#leijiSum').html(msg.leijiSum);
				chart2 = Highcharts.chart('FunctionRoom', {
					chart: {
						zoomType: 'xy',
						backgroundColor: 'transparent'
					},
					colors: ['#2393E3', '#FFF100', '#ED561B', '#DDDF00'],
					title: {
						text: null
					},
					plotOptions: {
						areaspline: {
							fillOpacity: 0.1
						},
						column: {
							borderColor: "rgba(21, 47, 60, 1)",
							maxPointWidth: 50
						}
					},
					credits: {
						enabled: false
					}, //右下角版权信息
					exporting: {
						enabled: false
					}, //右上角打印及导出功能
					legend: {
						align: 'right',
						verticalAlign: 'top',
						x: -55,
						y: 0,
						floating: true,
						symbolRadius: 0,
						itemStyle: {
							color: '#ffffff',
							fontWeight: 'bold'
						}
					},
					xAxis: [{
						categories: msg.xdata,
						labels: {
							style: {
								color: '#ffffff', //颜色
							}
						},
						crosshair: true
					}],
					yAxis: [{ // Secondary yAxis
						title: {
							text: null
						},
						labels: {
							format: '{value} ',
							style: {
								color: '#ffffff', //颜色
								fontSize: '12px' //字体
							}
						},
						allowDecimals: false, //间隔不为小数
						opposite: true,
						gridLineWidth: 0,
						lineColor: '#ffffff',
						lineWidth: 1
					}, {
						title: {
							text: null
						},
						labels: {
							style: {
								color: '#ffffff', //颜色
								fontSize: '12px' //字体
							}
						},
						allowDecimals: false, //间隔不为小数
						gridLineWidth: 0,
						lineColor: '#ffffff',
						lineWidth: 1
					}],
					tooltip: {
						shared: true
					},
					series: msg.ydata
				});
			}
		},
		complete: function() {
			$(".functionRoom .loading").hide();
		}
	});
}
//设备监控
function shebeijiankong() {
	$(".shebeijiankong .loading").show();
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetClassBrande",
			"columnId": columnId
		},
		success: function(data) {
			if (data.code && data.data.length > 0) {
				parent.socket.send("{'Action':'getModeList','Info':'" + data.obj + "'}");
				//获得消息事件 回传
				parent.socket.onmessage = function(msg) {
					//重置心跳
					parent.heartCheck.reset().start();
					var sum = 0;
					var banpai = new Array();
					var gongnnegshi = new Array();
					var loupai = new Array();
					var _banpaiSum = 0,
						_gongnengshiSum = 0,
						_loupaiSum = 0;
					var _data = JSON.parse(msg.data);
					// 不是父级的心跳信息
					if (typeof(_data.action) == "undefined") {
						$.each(data.data, function(index, dr) {
							$.each(_data, function(name, value) {
								//班牌
								if (dr.SeriaNo == name && dr.BrandsType == 1 && value == "离线") {
									_banpaiSum++;
								}
								//功能室
								else if (dr.SeriaNo == name && dr.BrandsType == 2 && value == "离线") {
									_gongnengshiSum++;
								}
								//楼牌
								else if(dr.SeriaNo == name && value == "离线"){
									_loupaiSum++;
								}
							});
							sum++;
						})
						banpai[0] = data.obj1 - _banpaiSum;
						banpai[1] = _banpaiSum;
						gongnnegshi[0] = data.obj2 - _gongnengshiSum;
						gongnnegshi[1] = _gongnengshiSum;
						loupai[0] = data.obj3 - _loupaiSum;
						loupai[1] = _loupaiSum;
						$('.classBrandeSum').html("总数：" + sum + "台");
						chart3 = Highcharts.chart('shebeijiankong', {
							chart: {
								type: 'bar',
								backgroundColor: 'transparent'
							},
							title: {
								text: null
							},
							colors: ['#B5B5B5', '#2393E3'],
							credits: {
								enabled: false
							}, //右下角版权信息
							exporting: {
								enabled: false
							}, //右上角打印及导出功能
							xAxis: {
								categories: ['班牌', '功能室', '其他'],
								allowDecimals: false,
								labels: {
									style: {
										color: '#ffffff', //颜色
									}
								},
								crosshair: true,
								
							},
							yAxis: {
								min: 0,
								allowDecimals: false,
								title: {
									text: null
								},
								gridLineWidth: 0,
								labels: {
									style: {
										color: '#ffffff', //颜色
									}
								},
								lineWidth: 1
								
							},
							plotOptions: {
								bar: {
									stacking: 'normal',
									borderColor: "rgba(21, 47, 60, 1)",
									dataLabels: {
										enabled: true,
										color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) || 'white',
										style: {
											textOutline: 'none'
										}
									}
								}
							},
							legend: {
								align: 'right',
								verticalAlign: 'top',
								x: -55,
								y: -12,
								floating: true,
								symbolRadius: 0,
								itemStyle: {
									color: '#ffffff',
									fontWeight: 'bold',
									width: '50px',
									height: '50px'
								},
								reversed: true
							},
							series: [{
								name: '离线',
								data: [banpai[1], gongnnegshi[1], loupai[1]]
							}, {
								name: '在线',
								data: [banpai[0], gongnnegshi[0], loupai[0]]
							}]
						});
					}
				}
			}
		},
		complete: function() {
			$(".shebeijiankong .loading").hide();
		}
	});
}
//今日考勤
function bingtu() {
	$(".jinrikaoqin .loading").show();
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceBySchool",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code) {
				chart4 = Highcharts.chart('jinrikaoqin', {
					chart: {
						type: 'pie',
						backgroundColor: 'transparent'
					},
					colors: ['#53B8FF', '#FFF480', '#FF8B93', '#B5B5B5'],
					credits: {
						enabled: false
					}, //右下角版权信息
					exporting: {
						enabled: false
					}, //右上角打印及导出功能
					title: {
						text: null
					},
					plotOptions: {
						pie: {
							allowPointSelect: true,
							cursor: 'pointer',
							borderColor: "rgba(21, 47, 60, 1)",
							dataLabels: {
								enabled: false,
								format: '{point.percentage:.2f} %',
								//distance: -50,
								style: {
									color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || '#ffffff',
									textOutline: "none"
								}
							},
							showInLegend: true
						}
					},
					tooltip: {
						headerFormat: '',
						pointFormat: '\x3cspan style\x3d"color:{point.color}"\x3e\u25cf\x3c/span\x3e {point.name}: \x3cb\x3e{point.percentage:.1f} %\x3c/b\x3e\x3cbr/\x3e{point.y}人'
					},
					legend: {

						align: 'center',
						verticalAlign: 'bottom',
						labelFormat: '{name}',
						symbolRadius: 0,
						itemStyle: {
							color: '#fff'
						}
					},
					series: [{
						name: '今日考勤',
						data: [{
							name: '全勤率',
							y: msg.data.Actual
						}, {
							name: '迟到率',
							y: msg.data.Late
						}, {
							name: '缺卡率',
							y: msg.data.Lack
						}, {
							name: '请假率',
							y: msg.data.Leave
						}],
						dataLabels: {
							enabled: true,
							format: '{point.percentage:.1f} %  <b>{point.y:2f}人</b>'
						}
					}]
				});
				$(".kaoqinSum").html("总数: " + msg.data.All + "人");
			}
		},
		complete: function() {
			$(".jinrikaoqin .loading").hide();
		}
	});

}
//教师考勤
function teaAttend() {
	$(".jiaoshidaoke .loading").show();
	$.ajax({
		type: "get",
		
		url: url + "/api/ecb/api.ashx?type=Attendance",
		dataType: 'json',
		data: {
			"action": "getTeacherAttendanceStatic",
			"columnId": columnId
		},
		success: function(msg) {
			// console.log(JSON.stringify(msg));
			if (msg && msg != null) {
				$(".teacherSum").html("总数：" + msg.obj1 + "人");
				$(".classNumSum").html("今日应到课：" + msg.data.All + "节");
				$(".actual").html("实到：" + msg.data.Actual + "节");
				$(".nomal").html("正常：" + msg.data.Punctual + "节");
				$(".late").html("迟到：" + msg.data.Late + "节");
				$(".lack").html("缺卡：" + msg.data.Lack + "节");
				$(".sum .BrandeCount").html((msg.data.All > 0 ? Math.floor((msg.data.Actual / msg.data.All) * 100) : '0') + '%');
				// 到课率
				if (msg.data.All == "0") {
					Teatime(0, document.querySelector(".sum .left-content"), document.querySelector(".sum .right-content"), 0);
				} else {
					//第一次加载
					if (isfirst) {
						Teatime(0, document.querySelector(".sum .left-content"), document.querySelector(".sum .right-content"),
							parseInt(msg.data.Actual / msg.data.All * 360));
					}
					//定时刷新
					else {
						var _Online = parseInt(msg.data.Actual / msg.data.All * 360); //到课率
						if (_Online > 180) {
							document.querySelector(".sum .left-content").setAttribute('style', 'transform: rotate(180deg)');
							document.querySelector(".sum .right-content").setAttribute('style', 'transform: rotate(' + (_Online - 180) +
								'deg)');
						} else {
							document.querySelector(".sum .right-content").setAttribute('style', 'transform: rotate(0deg)');
							document.querySelector(".sum .left-content").setAttribute('style', 'transform: rotate(' + _Online + 'deg)');
						}
					}
				}

				// 饼图,是否在上课
				if (msg.obj && msg.obj != null) {
					chart5 = Highcharts.chart('jiaoshikaoqin', {
						chart: {
							backgroundColor: 'transparent',
							type: 'pie',
						},
						colors: ['#53B8FF', '#FFF480', '#FF8B93'],
						credits: {
							enabled: false
						}, //右下角版权信息
						exporting: {
							enabled: false
						},
						title: {
							text: "当前节次：第" + msg.obj2 + "节",
							style: {
								color: "#FFFFFF"
							}
						},
						tooltip: {
							headerFormat: '',
							pointFormat: '\x3cspan style\x3d"color:{point.color}"\x3e\u25cf\x3c/span\x3e {point.name}:\x3c/b\x3e{point.y}人',
						},
						plotOptions: {
							pie: {
								allowPointSelect: true,
								cursor: 'pointer',
								borderColor: "rgba(21, 47, 60, 1)",
								dataLabels: {
									enabled: false,
									format: '{point.percentage:.2f} %',
									style: {
										color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || '#ffffff',
										textOutline: "none"
									}
								},
								showInLegend: true
							},
						},
						legend: {
							align: 'center',
							verticalAlign: 'bottom',
							labelFormat: '{name}',
							symbolRadius: 2,
							symbolPadding: 10,
							itemStyle: {
								color: '#FFFFFF',
								fontSize: '18px'
							},
							itemDistance: 35, //图例间距
						},
						series: [{
							name: '教师到课考勤',
							data: [{
								name: '正常',
								y: msg.obj.Punctual
							}, {
								name: '迟到',
								y: msg.obj.Late
							}, {
								name: '缺卡',
								y: msg.obj.Lack
							}],
							dataLabels: {
								enabled: true,
								format: '<b>{point.y:2f}人</b>'
							}
						}]
					});
				} else {
					$("#jiaoshikaoqin").addClass("inclass").html("<img src='images/inclass.png' /><span>当前时间无课程安排</span>");
				}

			}
		},
		complete: function() {
			$(".jiaoshidaoke .loading").hide();
		}
	});
}

function Teatime(angle, leftContent, rightContent, degrees) {
	var timerId = setInterval(function() {
		angle += 2;
		//角度 筏值
		if (angle > degrees) {
			clearInterval(timerId);
		} else {
			if (angle > 180) {
				rightContent.setAttribute('style', 'transform: rotate(' + (angle - 180) + 'deg)');
			} else {
				leftContent.setAttribute('style', 'transform: rotate(' + angle + 'deg)');
			}
		}
	}, 8);
}
