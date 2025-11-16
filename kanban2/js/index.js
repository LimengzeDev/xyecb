var chart1; //班级评比
var chart2; //功能室 使用率
var chart3; //设备监控
var chart4; //今日考勤
var chart5; //教师到课
var chart6; //教师到课1
var isfirst = true;
$(function() {
	ValidateLogin();

	if (plus) {
		shebeijiankong(); //设备监控
		teaAttend(); //教师考勤
		banjipingbi(); //班级评比
		functionRoom(); //功能室 使用率
		bingtu(); //饼图
		functionshiyonglv(); //功能室使用率
	} else {
		document.addEventListener("plusready", function() {
			shebeijiankong(); //设备监控
			teaAttend(); //教师考勤
			banjipingbi(); //班级评比
			functionRoom(); //功能室 使用率
			bingtu(); //饼图
			functionshiyonglv(); //功能室使用率
		})
	}
	//页面数据刷新-10秒
	setInterval(function() {
		_indexHighcharts();
	}, 5000);
});

//首页 刷新统计图
function _indexHighcharts() {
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
	shebeijiankong();
	//学生考勤
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getAttendanceBySchool",
			"columnId": columnId
		},
		success: function(msg) {
			var option = {
				xAxis: {
					type: 'category',
					show: false
				},
				yAxis: {
					type: 'value'
				},
				series: [{
					label: {
						normal: {
							show: true,
							position: 'center',
							formatter: function() {
								return (msg.data.All > 0 ? Math.floor((msg.data.Actual /
									msg.data.All) * 100) : '0') + '%\n到课率'
							},
							textStyle: {
								fontSize: '36',
								color: '#000000'
							}
						},
						emphasis: {
							show: true
						}
					},
					labelLine: {
						show: false
					},
					data: [{
						name: '全勤',
						value: msg.data.Actual,
						selected: true
					}, {
						name: '迟到',
						value: msg.data.Late 
					}, {
						name: '缺卡',
						value: msg.data.Lack ,
					}, {
						name: '请假',
						value: msg.data.Leave
					}],
					type: 'pie'
				}]
			};
			if (chart4) {
				// 动态数据接口 addData
				//chart4.setOption(option);
			} else if (!chart4) {
				bingtu();
			}
		}
	});
	//教师到课考勤
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		dataType: 'json',
		data: {
			"action": "getTeacherAttendanceStatic",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".teacherSum").html("总数：" + msg.obj1 + "人");
				$(".classNumSum").html("今日应到：" + msg.data.All + "节次");
				$(".actual").html("实到 " + msg.data.Actual + "节次");
				$(".nomal").html("正常 " + msg.data.Punctual + "节次");
				$(".late").html("迟到 <span style='color:#F5BE2B'>" + msg.data.Late + "</span>节次");
				$(".lack").html("缺卡 <span style='color:#FF7272'>" + msg.data.Lack + "</span>节次");
				var option = {
					xAxis: {
						type: 'category',
						show: false
					},
					yAxis: {
						type: 'value'
					},
					series: [{
						label: {
							normal: {
								show: true,
								position: 'center',
								formatter: function() {
									return (msg.data.All > 0 ? Math.floor((msg.data.Actual /
										msg.data.All) * 100) : '0') + '%\n到课率'
								},
								textStyle: {
									fontSize: '30',
									color: '#000000'
								}
							},
							emphasis: {
								show: true
							}
						},
						data: [{
							name: '正常',
							value: msg.data.Punctual
						}, {
							name: '迟到',
							value: msg.data.Late
						}, {
							name: '缺卡',
							value: msg.data.Lack
						}],
						type: 'pie'
					}]
				};
				if (chart6) {
					// 动态数据接口 addData
					chart6.setOption(option);
				} else if (!chart6) {
					teaAttend();
				}
				if (msg.obj && msg.obj != null) {
					$(".class_now").html("当前：第" + msg.obj2 + "节课");
					$(".nomal_now").html("正常 " + msg.obj.Punctual + "人");
					$(".late_now").html("迟到 <span style='color:#F5BE2B'>" + msg.obj.Late + "</span>人");
					$(".lack_now").html("缺卡 <span style='color:#FF7272'>" + msg.obj.Lack + "</span>人");
					var option = {
						xAxis: {
							type: 'category',
							show: false
						},
						yAxis: {
							type: 'value'
						},
						series: [{
							label: {
								normal: {
									show: true,
									position: 'center',
									formatter: function() {
										return (msg.data.All > 0 ? Math.floor((msg.data
												.Actual / msg.data.All) * 100) : '0') +
											'%\n到课率'
									},
									textStyle: {
										fontSize: '30',
										color: '#000000'
									}
								},
								emphasis: {
									show: true
								}
							},
							labelLine: {
								show: false
							},
							data: [{
								name: '正常',
								value: msg.obj.Punctual,
							}, {
								name: '迟到',
								value: msg.obj.Late
							}, {
								name: '缺卡',
								value: msg.obj.Lack
							}],
							type: 'pie'
						}]
					};
					if (chart5) {
						// 动态数据接口 addData
						chart5.setOption(option);
					}
				}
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
					text: ''
				},
				plotOptions: {
					column: {
						borderColor: "rgba(21, 47, 60, 0)"
					}
				},
				xAxis: {
					categories: msg.xdata,
					crosshair: true,
					labels: {
						style: {
							color: '#000000', //颜色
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
							color: '#000000', //颜色
						}
					},
					gridLineWidth: 0,
					lineWidth: 1,
					tickWidth: 1,
				},
				tooltip: {
					headerFormat: '<span style="font-size:10px">{point.x}</span><table>',
					pointFormatter: function(obj) {
						if(this.y>0)
						{
							return '<tr><td style="color:'+this.color+';padding:0">'+this.series.name+':'+this.name+':</td>' +
								'<td style="padding:0"><b>'+this.y.toFixed(2)+'</b></td></tr>'
						}else
						{
							return '<tr><td ></td><td ></td></tr>'
						}
					},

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
						zoomType: 'xy'
					},
					colors: ['#3d82f6', '#ff7272'],
					title: {
						text: null
					},
					plotOptions: {
						column: {
							borderColor: "rgba(21, 47, 60, 0)",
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
							color: '#000000',
							fontWeight: 'bold'
						}
					},
					xAxis: [{
						categories: msg.xdata,
						labels: {
							style: {
								color: '#000000', //颜色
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
								color: '#000000', //颜色
								fontSize: '12px' //字体
							}
						},
						allowDecimals: false, //间隔不为小数
						opposite: true,
						gridLineWidth: 0,
						lineColor: '#000000',
						lineWidth: 1
					}, {
						title: {
							text: null
						},
						labels: {
							style: {
								color: '#000000', //颜色
								fontSize: '12px' //字体
							}
						},
						allowDecimals: false, //间隔不为小数
						gridLineWidth: 0,
						lineColor: '#000000',
						lineWidth: 1
					}],
					tooltip: {
						shared: true
					},
					series: [{
						name: msg.ydata[0].name,
						type: msg.ydata[0].type,
						yAxis: msg.ydata[0].yAxis,
						data: msg.ydata[0].data,

					}, {
						name: msg.ydata[1].name,
						type: 'spline',
						yAxis: msg.ydata[1].yAxis,
						data: msg.ydata[1].data,
					}]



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
	//$(".shebeijiankong .loading").show();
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
								if (dr.SeriaNo == name && dr.BrandsType == 1 && value ==
									"离线") {
									_banpaiSum++;
								}
								//功能室
								else if (dr.SeriaNo == name && dr.BrandsType == 2 && value ==
									"离线") {
									_gongnengshiSum++;
								}
								//楼牌
								else if (dr.SeriaNo == name && value ==
									"离线") {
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

						$('.sum_count').html(sum);
						$('.banpai_count').html(data.obj1);
						$('.gongnengshi_count').html(data.obj2);
						$('.loupai_count').html(data.obj3);


						$('.zsb .x').css('width', (data.obj1 / sum) * 400 + 'px');
						$('.zsb .y').css('width', (data.obj2 / sum) * 400 + 'px');
						$('.zsb .z').css('width', (data.obj3 / sum) * 400 + 'px');

						var banpai_x = (banpai[0] / data.obj1) * 400;
						var banpai_y = (banpai[1] / data.obj1) * 400;
						if (banpai_x < 15) {
							banpai_x = 15;
							banpai_y = 400 - 15;
						}
						if (banpai_y < 15) {
							banpai_y = 15;
							banpai_x = 400 - 15;
						}
						$('.banpai .x').css('width', banpai_x + 'px');
						$('.banpai .y').css('width', banpai_y + 'px');
						$('.banpai .x').html(banpai[0]);
						$('.banpai .y').html(banpai[1]);

						var gongnengshi_x = (gongnnegshi[0] / data.obj2) * 400;
						var gongnengshi_y = (gongnnegshi[1] / data.obj2) * 400;
						if (gongnengshi_x < 15) {
							gongnengshi_x = 15;
							gongnengshi_y = 400 - 15;
						}
						if (gongnengshi_y < 15) {
							gongnengshi_y = 15;
							gongnengshi_x = 400 - 15;
						}
						$('.gongnengshi .x').css('width', gongnengshi_x + 'px');
						$('.gongnengshi .y').css('width', gongnengshi_y + 'px');
						$('.gongnengshi .x').html(gongnnegshi[0]);
						$('.gongnengshi .y').html(gongnnegshi[1]);

						var loupai_x = (loupai[0] / data.obj3) * 400;
						var loupai_y = (loupai[1] / data.obj3) * 400;
						if (loupai_x < 15) {
							loupai_x = 15;
							loupai_y = 400 - 15;
						}
						if (loupai_y < 15) {
							loupai_y = 15;
							loupai_x = 400 - 15;
						}
						$('.loupai .x').css('width', loupai_x + 'px');
						$('.loupai .y').css('width', loupai_y + 'px');
						$('.loupai .x').html(loupai[0]);
						$('.loupai .y').html(loupai[1]);
					}
				}
			}
		},
		complete: function() {
			//$(".shebeijiankong .loading").hide();
		}
	});
}
//学生到校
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
				var chartDom = document.getElementById('jinrikaoqin');
				chart4 = echarts.init(chartDom);
				var option;

				option = {
					tooltip: {
						trigger: 'item'
					},
					legend: {
						orient: 'vertical',
						right: 30,
						top: 'middle',
						textStyle: {
							fontSize: '24',
							color: '#0b2734'
						}
					},
					series: [{
						name: null,
						type: 'pie',
						radius: ['55%', '70%'],
						avoidLabelOverlap: false,
						label: {
							normal: {
								show: true,
								position: 'center',
								formatter: function() {
									return (msg.data.All > 0 ? Math.floor((msg.data.Actual /
										msg.data.All) * 100) : '0') + '%\n到课率'
								},
								textStyle: {
									fontSize: '36',
									color: '#000000'
								}
							},
							emphasis: {
								show: true
							}
						},
						labelLine: {
							show: false
						},
						data: [{
							name: '全勤',
							value: msg.data.Actual,
							selected: true
						}, {
							name: '迟到',
							value: msg.data.Late
						}, {
							name: '缺卡',
							value: msg.data.Lack,
						}, {
							name: '请假',
							value: msg.data.Leave
						}],
						itemStyle: {
							normal: {
								color: function(params) {
									//自定义颜色
									var colorList = ['#3D82F6', '#F5BE2B', '#FF7272',
										'#40c5d6'
									];
									return colorList[params.dataIndex]
								}
							}
						}
					}]
				};
				option && chart4.setOption(option);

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
			if (msg && msg != null) {
				$(".teacherSum").html("总数：" + msg.obj1 + "人");
				$(".classNumSum").html("今日应到：" + msg.data.All + "节次");
				$(".actual").html("实到 " + msg.data.Actual + "节次");
				$(".nomal").html("正常 " + msg.data.Punctual + "节次");
				$(".late").html("迟到 <span style='color:#F5BE2B'>" + msg.data.Late + "</span>节次");
				$(".lack").html("缺卡 <span style='color:#FF7272'>" + msg.data.Lack + "</span>节次");

				//教室到课
				var chartDom = document.getElementById('jsdaoke');
				chart6 = echarts.init(chartDom);
				var option = {
					tooltip: {
						trigger: 'item'
					},
					legend: {
						show: false
					},
					series: [{
						name: null,
						type: 'pie',
						radius: ['58%', '70%'],
						avoidLabelOverlap: false,
						label: {
							normal: {
								show: true,
								position: 'center',
								formatter: function() {
									return (msg.data.All > 0 ? Math.floor((msg.data.Actual /
										msg.data.All) * 100) : '0') + '%\n到课率'
								},
								textStyle: {
									fontSize: '30',
									color: '#000000'
								}
							},
							emphasis: {
								show: true
							}
						},
						labelLine: {
							show: false
						},
						data: [{
							name: '正常',
							value: msg.data.Actual
						}, {
							name: '迟到',
							value: msg.data.Late
						}, {
							name: '缺卡',
							value: msg.data.Lack
						}],
						itemStyle: {
							normal: {
								color: function(params) {
									//自定义颜色
									var colorList = ['#00A0E9', '#F5BE2B', '#FF7272'];
									return colorList[params.dataIndex]
								}
							}
						}
					}]
				};

				option && chart6.setOption(option);

				// 饼图,是否在上课
				if (msg.obj && msg.obj != null) {

					$(".class_now").html("当前：第" + msg.obj2 + "节课");
					$(".nomal_now").html("正常 " + msg.obj.Punctual + "人");
					$(".late_now").html("迟到 <span style='color:#F5BE2B'>" + msg.obj.Late + "</span>人");
					$(".lack_now").html("缺卡 <span style='color:#FF7272'>" + msg.obj.Lack + "</span>人");

					var chartDom = document.getElementById('jiaoshikaoqin');
					chart5 = echarts.init(chartDom);
					var option;

					option = {
						tooltip: {
							trigger: 'item'
						},
						legend: {
							show: false
						},
						title: {
							text: null
						},
						series: [{
							name: null,
							type: 'pie',
							radius: ['58%', '70%'],
							avoidLabelOverlap: false,
							label: {
								normal: {
									show: true,
									position: 'center',
									formatter: function() {
										return (msg.data.All > 0 ? Math.floor((msg.data
												.Actual / msg.data.All) * 100) : '0') +
											'%\n到课率'
									},
									textStyle: {
										fontSize: '30',
										color: '#000000'
									}
								},
								emphasis: {
									show: true
								}
							},
							labelLine: {
								show: false
							},
							data: [{
								name: '正常',
								value: msg.obj.Punctual
							}, {
								name: '迟到',
								value: msg.obj.Late
							}, {
								name: '缺卡',
								value: msg.obj.Lack
							}],
							itemStyle: {
								normal: {
									color: function(params) {
										//自定义颜色
										var colorList = ['#00A0E9', '#F5BE2B', '#FF7272'];
										return colorList[params.dataIndex]
									}
								}
							}
						}]
					};
					option && chart5.setOption(option);
				} else {
					$(".count_now").hide();
					$("#jiaoshikaoqin").addClass("inclass").html(
						"<img src='images/inclass.png' /><span>当前时间无课程安排</span>");
				}
			}
		},
		complete: function() {
			$(".jiaoshidaoke .loading").hide();
		}
	});
}

//统计图
function functionshiyonglv() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=Attendance",
		data: {
			"action": "getFunctionRoomUtilization",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.leijiCount && msg.leijiSum) {
				$('.leijiCount').html(msg.leijiCount);
				$('.leijiSum').html(msg.leijiSum);

				//第一次加载
				if (isfirst) {
					Teatime(0, document.querySelector(".sum .left-content"), document.querySelector(
							".sum .right-content"),
						parseInt(msg.leijiSum * 360 / 100));
				}
				//定时刷新
				else {
					var _Online = parseInt(msg.leijiSum * 360 / 100); //到课率
					if (_Online > 180) {
						document.querySelector(".sum .left-content").setAttribute('style',
							'transform: rotate(180deg)');
						document.querySelector(".sum .right-content").setAttribute('style',
							'transform: rotate(' + (_Online - 180) +
							'deg)');
					} else {
						document.querySelector(".sum .right-content").setAttribute('style',
							'transform: rotate(0deg)');
						document.querySelector(".sum .left-content").setAttribute('style',
							'transform: rotate(' + _Online + 'deg)');
					}
				}


			} else {
				$('.leijiCount').html("0");
				$('.leijiSum').html("0");
				Teatime(0, document.querySelector(".sum .left-content"), document.querySelector(
					".sum .right-content"), 0);
			}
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
