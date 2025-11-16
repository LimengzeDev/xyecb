var head = document.getElementsByTagName('head')[0];
$(function() {
	var cache_date = localStorage.getItem("cache_date");
	if (cache_date && cache_date == new Date().getDate()) {
		return;
	}
	var cache_time = Math.ceil(Math.random() * 300000);
	console.log(cache_time + '毫秒后开始缓存');
	setTimeout(function() {
		if (localStorage.getItem("hasNet") == "true") {
			Class();
			ClassTable();
			Honor();
			ClassActivity();
			School();
			System();
			localStorage.setItem("cache_date", new Date().getDate());
		}
	}, cache_time)

})

function Class() {
	//班级
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=TeacherInfo",
		data: {
			"action": "getTeacherInfoByClassId",
			"id": classid
		},
		success: function(msg) {
			if (msg.data) {
				if (msg.data.length > 0) {
					$(msg.data).each(function() {
						if (this.photo && this.photo.length > 0) {
							var link = document.createElement('link');
							link.rel = 'prefetch';
							link.href = webUrl + this.photo;
							head.appendChild(link);
						}
					});
				}
			}
		}
	});
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getStudentInfoByClassId",
			"id": classid,
			"pageSize": 1000,
			"currentPageIndex": 1
		},
		success: function(msg) {
			if (msg.data) {
				if (msg.data.length > 0) {
					//给ul填充数据
					$(msg.data).each(function(i) {
						if (this.Photo && this.Photo.length > 0) {
							var link = document.createElement('link');
							link.rel = 'prefetch';
							link.href = webUrl + this.Photo;
							head.appendChild(link);
						}
					});
				}
			}
		}
	});
}

function ClassTable() {
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?type=TimeTable',
		data: {
			"action": "getTswkSubjectList",
			"id": placeId
		},
		dataType: "json",
		cache: false,
		success: function(msg) {}
	});
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getSubjectInfoByClassId&type=TimeTable',
		data: {
			id: placeId
		},
		dataType: "json",
		cache: false,
		success: function(result) {}
	});
}

function ClassActivity() {
	//风采
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getFeaturedActivities&type=ClassInfo',
		data: {
			"id": classid,
			"top": 10
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function(i, n) {
					$.each(n, function() {
						if (this.FilePath) {
							var link = document.createElement('link');
							link.rel = 'prefetch';
							link.href = webUrl + this.FilePath;
							head.appendChild(link);
						}
					})
				})
			}

		}
	});
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getCLassHonors&type=ClassInfo',
		data: {
			"id": classid,
			"top": 10
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function() {
					if (this.FilePath) {
						var link = document.createElement('link');
						link.rel = 'prefetch';
						link.href = webUrl + this.FilePath;
						head.appendChild(link);
					}
				})
			}
		}
	});
}

function Honor() {
	//荣誉
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getCLassHonors&type=ClassInfo',
		data: {
			"id": classid,
			"currentPageIndex": 1,
			"pageSize": 3
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function() {
					var link = document.createElement('link');
					link.rel = 'prefetch';
					link.href = webUrl + this.FilePath;
					head.appendChild(link);
				})
			}
		}
	});
	$.ajax({
		type: "get",
		url: url + '/api/ecb/api.ashx?action=getStudentWorksByClass&type=StudentInfo',
		data: {
			"id": classid,
			"currentPageIndex": 1,
			"pageSize": 3
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function() {
					var link = document.createElement('link');
					link.rel = 'prefetch';
					link.href = webUrl + this.FilePath;
					head.appendChild(link);
				})
			}
		}
	})
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getPraiseClassWeek",
			"id": classid
		},
		dataType: "json",
		cache: false,
		success: function(result) {}
	})
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=StudentInfo",
		data: {
			"action": "getPraiseClassAll",
			"id": classid
		},
		dataType: "json",
		cache: false,
		success: function(result) {}
	})
}

function School() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolStar",
			"currentPageIndex": 1,
			"pageSize": 3,
			"columnId": columnId
		},
		success: function(msg) {
			if (msg.code) {
				$.each(msg.data, function() {
					if (this.Photo && this.Photo.length > 0) {
						var link = document.createElement('link');
						link.rel = 'prefetch';
						link.href = webUrl + this.Photo;
						head.appendChild(link);
					}
				})
			}
		}
	});
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolInfo",
			"columnId": columnId
		},
		success: function(msg) {}
	});
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=School",
		data: {
			"action": "getSchoolVideo",
			columnId: columnId
		},
		success: function(msg) {

		}
	});
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=ClassInfo",
		data: {
			"action": "getToDayHistory",
		},
		success: function(msg) {
			if (msg.code) {
				var link = document.createElement('link');
				link.rel = 'prefetch';
				link.href = webUrl + msg.obj.ImgUrl;
				head.appendChild(link);
			}
		}
	});
}

function System() {
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetEcbInfo",
			"id": placeId
		},
		success: function(msg) {}
	});
	$.ajax({
		type: "get",
		url: url + "/api/ecb/api.ashx?type=EcbInfo",
		data: {
			"action": "GetLongYuanUrl",
			"uid": getUUID(),
			"ColumnId": columnId
		},
		success: function(msg) {},
		complete: function() {
			localStorage.setItem("cache_date", new Date().getDate());
		}
	});
}
