var isfirst = true;

var chart1; //来访人数
var chart2; //内容情况
var chart3; //预约情况
var chart4; //教师排课签到
var chart3_data; //预约情况的数据
$(function() {
	if (plus) {
		getBrandeStatus(); //设备在线
		getComeVisit(); //来访
		getContentInfo(); //内容
		getReservationInfo(); //预约
		getTeaTimeTableInfo(); //教师排课
	} else {
		document.addEventListener("plusready", function() {
			getBrandeStatus(); //设备在线
			getComeVisit(); //来访
			getContentInfo(); //内容
			getReservationInfo(); //预约
			getTeaTimeTableInfo(); //教师排课
		})
	}
})

setInterval(function() {
	_indexHighcharts();
}, 30000);
//来访情况
function getComeVisit() {
	//来访者情况
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getComeVisit",
			"columnId": columnId,
			"userType": 2
		},
		success: function(msg) {
			if (msg && msg.code) {
				$(".visitors .sumsSgn").html(msg.obj2);
				$(".visitors .todaySign").html(msg.obj3);
				chart1 = Highcharts.chart('visitors-highcharts', {
					chart: {
						type: 'areaspline',
						backgroundColor: 'rgba(0,0,0,0)'
					},
					colors: ['#50B4B6'],
					credits: {
						enabled: false
					},
					legend: {
						enabled: false
					},
					title: {
						text: null
					},
					xAxis: {
						categories: msg.obj,
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px', //字体
								textOverflow: 'ellipsis', // 如果文本超出其框，则显示省略号  
								overflow: 'hidden' // 隐藏超出框的文本  
							},
							y: 40
						},
						lineWidth: 0,
						gridLineColor: 'rgba(0,0,0,0)',
					},
					yAxis: {
						title: {
							text: null
						},
						min: 0,
						gridLineColor: '#112F2C',
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px' //字体
							}
						},
						allowDecimals: false
					},
					tooltip: {
						shared: true,
						valueSuffix: ' 人次'
					},
					plotOptions: {
						areaspline: {
							fillOpacity: 0.3
						}
					},
					series: [{
						name: '来访人数',
						data: msg.obj1
					}]
				});

			}
		}
	});
}
//内容情况
function getContentInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getContentInfo",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg != null) {
				chart2 = Highcharts.chart('container-highcharts', {
					chart: {
						type: 'column',
						backgroundColor: 'rgba(0,0,0,0)'
					},
					colors: ['#29b537', '#32d796', '#ffd659'],
					credits: {
						enabled: false
					},
					legend: {
						enabled: false
					},
					title: {
						text: null
					},
					xAxis: {
						categories: msg.obj,
						crosshair: true,
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px', //字体
								textOverflow: 'ellipsis', // 如果文本超出其框，则显示省略号  
								overflow: 'hidden' // 隐藏超出框的文本  
							},
							y: 40
						},
						lineWidth: 0,
						gridLineColor: 'rgba(0,0,0,0)',
					},
					yAxis: {
						min: 0,
						title: {
							text: null
						},
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px' //字体
							}
						},
						lineWidth: 0,
						gridLineColor: '#112F2C',
						allowDecimals: false
					},
					tooltip: {
						// head + 每个 point + footer 拼接成完整的 table
						headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
						pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
							'<td style="padding:0"><b>{point.y:.0f} 条</b></td></tr>',
						footerFormat: '</table>',
						shared: true,
						useHTML: true
					},
					plotOptions: {
						column: {
							borderWidth: 0,
							stacking: 'normal',
							dataLabels: {
								enabled: true,
								color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) ||
									'white',
								style: {
									// 如果不需要数据标签阴影，可以将 textOutline 设置为 'none'
									textOutline: '1px 1px black'
								}
							}
						}
					},
					series: [{
						name: '新闻',
						data: msg.obj1
					}, {
						name: '心理相关',
						data: msg.obj2
					}, {
						name: '名人故事',
						data: msg.obj3
					}]
				});
			}
		}
	});
}
//预约情况
function getReservationInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getReservationInfo",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg != null) {
				if (!arraysEqual(chart3_data, msg.obj1)) {
					chart3_data = msg.obj1;
					chart3 = Highcharts.chart('reservation-highcharts', {
						chart: {
							type: 'column',
							backgroundColor: 'rgba(0,0,0,0)'
						},
						colors: ["#4FD8B6"],
						credits: {
							enabled: false
						},
						legend: {
							enabled: false
						},
						title: {
							text: null
						},
						xAxis: {
							categories: msg.obj,
							crosshair: true,
							labels: {
								style: {
									color: '#829795', //颜色
									fontSize: '16px', //字体
									textOverflow: 'ellipsis', // 如果文本超出其框，则显示省略号  
									overflow: 'hidden' // 隐藏超出框的文本  
								},
								rotation: 0,
								y: 40
							},
							lineWidth: 0,
							gridLineColor: 'rgba(0,0,0,0)',
							allowDecimals: false
						},
						yAxis: {
							min: 0,
							title: {
								text: null
							},
							labels: {
								style: {
									color: '#829795', //颜色
									fontSize: '16px' //字体
								}
							},
							lineWidth: 0,
							gridLineColor: '#112F2C',
							allowDecimals: false
						},
						tooltip: {
							// head + 每个 point + footer 拼接成完整的 table
							headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
							pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
								'<td style="padding:0"><b>{point.y:.0f} 人次</b></td></tr>',
							footerFormat: '</table>',
							shared: true,
							useHTML: true
						},
						plotOptions: {
							column: {
								borderWidth: 0
							}
						},
						series: [{
							name: '预约',
							data: msg.obj1
						}]
					});

				}
			}
		}
	});
}
//教师排课签到信息
function getTeaTimeTableInfo() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getComeVisit",
			"columnId": columnId,
			"userType": 1
		},
		success: function(msg) {
			if (msg.code) {
				$(".paike .termCount").html(msg.obj2);
				$(".paike .todayCount").html(msg.obj3);
				chart4 = Highcharts.chart('timeTable-highcharts', {
					chart: {
						type: 'areaspline',
						backgroundColor: 'rgba(0,0,0,0)'
					},
					colors: ['#28AF35'],
					credits: {
						enabled: false
					},
					legend: {
						enabled: false
					},
					title: {
						text: null
					},
					xAxis: {
						categories: msg.obj,
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px', //字体
								textOverflow: 'ellipsis', // 如果文本超出其框，则显示省略号  
								overflow: 'hidden' // 隐藏超出框的文本  
							},
							y: 40
						},
						lineWidth: 0,
						gridLineColor: 'rgba(0,0,0,0)',
					},
					yAxis: {
						title: {
							text: null
						},
						min: 0,
						gridLineColor: '#112F2C',
						labels: {
							style: {
								color: '#829795', //颜色
								fontSize: '16px' //字体
							}
						},
						allowDecimals: false
					},
					tooltip: {
						shared: true,
						valueSuffix: ' 人次'
					},
					plotOptions: {
						areaspline: {
							fillOpacity: 0.3
						}
					},
					series: [{
						name: '教师签到',
						data: msg.obj1
					}]
				});

			}
		}
	});
}
//心理牌设备在线情况
function getBrandeStatus() {
	//设备数量
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getXinLiBrandeStatus",
			"columnId": columnId,
			"webUrl": webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".sum .BrandeCount").html(msg.all);
				$(".on .BrandeCount").html(msg.Online);
				$(".off .BrandeCount").html(msg.Offline);
			}
		}
	});
}

function _indexHighcharts() {
	//设备数量
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getXinLiBrandeStatus",
			"columnId": columnId,
			"webUrl": webUrl
		},
		success: function(msg) {
			if (msg && msg != null) {
				$(".sum .BrandeCount").html(msg.all);
				$(".on .BrandeCount").html(msg.Online);
				$(".off .BrandeCount").html(msg.Offline);
			}
		}
	});
	//来访情况
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getComeVisit",
			"columnId": columnId,
			"userType": 2
		},
		success: function(msg) {
			if (msg && msg.code && chart1) {
				$(".visitors .sumsSgn").html(msg.obj2);
				$(".visitors .todaySign").html(msg.obj3);
				chart1.series[0].setData(msg.obj1, false);
				chart1.redraw();
			} else if (!chart1 && msg.code) {
				getComeVisit();
			}
		}
	});
	//内容情况
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getContentInfo",
			"columnId": columnId
		},
		success: function(msg) {
			if (msg && msg.code && chart2) {
				chart2.xAxis[0].categories = msg.obj;
				chart2.series[0].setData(msg.obj1, false);
				chart2.series[1].setData(msg.obj2, false);
				chart2.series[2].setData(msg.obj3, false);
				chart2.redraw();
			} else if (!chart2 && msg.code) {
				getContentInfo();
			}
		}
	});
	//预约情况
	getReservationInfo(); //样式刷新会把X轴文字重叠，暂无法解决 直接渲染吧
	// $.ajax({
	// 	type: "get",
	// 	url: url + "/api/ecb/api.ashx?type=XinLi",
	// 	dataType: 'json',
	// 	data: {
	// 		"action": "getReservationInfo",
	// 		"columnId": columnId
	// 	},
	// 	success: function(msg) {
	// 		if (msg && msg.code && chart3) {
	// 			chart3.series[0].setData(msg.obj1, false);
	// 			chart3.redraw();
	// 		} else if (!chart3 && msg.code) {
	// 			getReservationInfo();
	// 		}
	// 	}
	// });
	//教师排课签到信息
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=XinLi",
		dataType: 'json',
		data: {
			"action": "getComeVisit",
			"columnId": columnId,
			"userType": 1
		},
		success: function(msg) {
			if (msg && msg.code && chart4) {
				$(".paike .termCount").html(msg.obj2);
				$(".paike .todayCount").html(msg.obj3);
				chart4.series[0].setData(msg.obj1, false);
				chart4.redraw();
			} else if (!chart4 && msg.code) {
				getTeaTimeTableInfo();
			}
		}
	});
	isfirst = false;
}

function arraysEqual(arr1, arr2) {
	if (!arr1) return false;

	if (arr1.length !== arr2.length) return false; // 如果数组长度不同，直接返回false  

	for (let i = 0; i < arr1.length; i++) {
		if (arr1[i] !== arr2[i]) return false; // 如果有任何一个元素不相等，返回false  
	}

	return true; // 如果所有元素都检查过了，都没有问题，那么返回true  
}