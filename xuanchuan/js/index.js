/**
 * 节目控制器
 */
var programControl = new function() {
	/**
	 * 当前在展示的节目
	 */
	this.curProgram = {
		Id: null,
		ProgramName: null,
		Resource: null,
		TimeStamp: null,
		BeginTime: null,
		EndTime: null,
	}
	/**
	 * 
	 */
	this.programWVobj = null;
	/**
	 * 定时器，用于同步数据
	 */
	this.timer = null;
	/**
	 * 播放节目
	 */
	this.play = async function() {
		try {
			var _self = this;
			// 启动usb监听
			plus.fileSource.startUsbListen(function(result) {
				if (result != null && result !== "") {
					if (result == "show") {
						_self.next();
					} else {
						var obj = JSON.parse(result);
						_self.addRecordDataOnly(obj);
					}
				}
			});

			// // 打开数据库
			// await dbHelper.openDB();
			// // 从数据库找
			// var data = await getRecordFromDB();
			// // 关闭数据库
			// await dbHelper.closeDB();
			// // 判断本地库里是否有要播放的节目
			// if (data && data.length > 0) {
			// 	this.show(data[0]);
			// }
			// 不管本地库是否有数据都要从服务器同步一次，进行数据更新
			this.loadData();
		} catch (e) {
			//TODO handle the exception
			// alert(e)
		}
	}
	/**
	 * 加载数据，先从服务器同步，同步完数据后自动播放下一个节目
	 */
	this.loadData = async function() {
		// 先从服务器同步数据
		await syncData();
		// 同步完成后从本地读取数据
		await this.next();
	}
	/**
	 * 展示下一个节目
	 */
	this.next = async function() {
		try {
			// 打开数据库
			await dbHelper.openDB();
			// 从数据库找
			var data = await getRecordFromDB();
			// 判断是否有需要展示的数据，并且和当前展示的节目id不一致
			this.show(data[0]);
			// 关闭数据库
			await dbHelper.closeDB();
			// 开启定时器
			this.startTimer();
		} catch (e) {
			//TODO handle the exception
			// alert(e)
		}
	};
	/**
	 * 展示指定的节目
	 */
	this.show = function(record) {
		// 如果指定节目不存在，则展示默认页面
		if (!record || !record.Id) {
			console.log("展示节目错误，节目不存在");
			// $('#main').attr("src", "index.html");
			// window.frames[0].window.location.replace("index.html");
			plus.webview.close('program');
		} else {			
			this.curProgram = Object.assign(this.curProgram, record);
			// alert('next' + JSON.stringify(this.curProgram));
			// 进行展示处理
			var fileUrl = "_documents/" + this.curProgram.Id + "/index.html";
			fileUrl = plus.io.convertLocalFileSystemURL(fileUrl);
			console.log("展示节目，节目url：" + fileUrl);
			// window.frames[0].window.location.replace(fileUrl);
			if (!this.programWVobj) {				
				this.programWVobj = mui.openWindow({
					url: fileUrl,
					id: 'program',
					styles: {
						position: 'absolute',
						top: '0',
						left: '0',
						right: '0',
						bottom: '0'
					}
				});
			} else {
				this.programWVobj.loadURL(fileUrl);
			}
		}
	};
	/**
	 * 停止展示节目
	 */
	this.stop = function() {
		this.curProgram = {
			Id: null,
			ProgramName: null,
			Resource: null,
			TimeStamp: null,
			BeginTime: null,
			EndTime: null,
		};
		// 进行展示处理
		$('#main').attr("src", "index.html");
	};
	/**
	 * 开启定时器
	 */
	this.startTimer = function() {
		// alert('开启定时器')
		// 每30s判断一次
		var _self = this;
		this.timer = setInterval(async function() {
			if (_self.curProgram == null || _self.curProgram.Id == null) {
				// 当前没有展示中的节目，直接进行同步
				// 停止定时器
				_self.stopTimer();
				// 加载数据
				await _self.loadData();
			} else {
				var dt = new Date();
				// 如果当前时间超过当前节目的展示时间
				if (dt >= new Date(_self.curProgram.EndTime)) {
					// 停止定时器
					_self.stopTimer();
					// 播放下一个
					await _self.next();
				} else {
					// +60s
					dt.setSeconds(dt.getSeconds() + 60);
					// 如果当前时间+60s超过了当前节目的结束时间
					if (dt >= new Date(_self.curProgram.EndTime)) {
						// 停止定时器
						_self.stopTimer();
						// 进行数据同步
						await syncData();
						// 开启下一轮的定时器
						_self.startTimer();
					}
				}
			}
		}, 30000);
	};
	/**
	 * 停止定时器
	 */
	this.stopTimer = function() {
		clearInterval(this.timer);
	};

	/**
	 * 仅向数据库添加数据
	 * @param {Object} record 记录信息
	 */
	this.addRecordDataOnly = async function(obj) {
		// 停止定时器
		this.stopTimer();
		var record = {
			"Id": obj.Id,
			"ProgramName": obj.ProgramName,
			"BeginTime": obj.StartDate,
			"EndTime": obj.EndDate,
			"TimeStamp": obj.TimeStamp,
			"Resource": obj.Resource
		};
		// 打开数据库
		await dbHelper.openDB();
		// 更新记录
		var result = await addProgramDataOnly(record);
		// 关闭数据库
		await dbHelper.closeDB();
		// 开启定时器
		this.startTimer();
	}

	/**
	 * 手动更新记录
	 * @param {Object} record 记录信息
	 */
	this.updateRecord = async function(obj) {
		// 停止定时器
		this.stopTimer();
		var record = {
			"Id": obj.Id,
			"ProgramName": obj.ProgramName,
			"BeginTime": obj.StartDate,
			"EndTime": obj.EndDate,
			"TimeStamp": obj.TimeStamp,
			"Resource": obj.Resource
		};
		console.log("更新文化宣传节目,节目内容：" + JSON.stringify(record));
		// 打开数据库
		await dbHelper.openDB();
		// 更新记录
		var result = await updateProgramAndDownloadSource(record);
		// 关闭数据库
		await dbHelper.closeDB();
		// 插入本地库成功，判断节目是否开始
		if (result && new Date() >= new Date(record.BeginTime)) {
			this.show(record);
		} else {
			console.log("节目未到展示时间")
		}
		// 开启定时器
		this.startTimer();
	}
	/**
	 * 同步服务器数据
	 */
	var syncData = async function() {
		// alert('syncData')
		var result;
		try {
			var data = await getRecordFromServer();
			// alert(JSON.stringify(data))
			if (data && data.length > 0) {
				// 打开数据库
				await dbHelper.openDB();
				// 开始同步
				for (var i = 0; i < data.length; i++) {
					// 更新记录
					await updateProgramAndDownloadSource(data[i]);
				}
				// 获取过期的数据
				var overdueData = await dbHelper.getListByCondition('ecb_program',
					'EndTime<"' + new Date().Format('yyyy-MM-dd HH:mm:ss') + '"');
				if (overdueData && overdueData.length > 0) {
					// alert('过期数据：' + JSON.stringify(overdueData));
					// 删除过期的文件
					try {
						deleteOverdueDataFile(overdueData);
						// 删除已经过期的数据
						await dbHelper.deleteByCondition('ecb_program', 'EndTime<"' + new Date().Format(
							'yyyy-MM-dd HH:mm:ss') + '"');
					} catch (e) {
						// alert(e)
					}
				}
				// 关闭数据库
				await dbHelper.closeDB();
			}
			result = true;
		} catch (e) {
			// alert(e)
			result = false;
		}
		return result;
	};

	/**
	 * 删除过期数据的文件
	 * @param {Object} data 过期的数据集合
	 */
	var deleteOverdueDataFile = function(data) {
		if (!data || data.length == 0) {
			return;
		}
		for (var i = 0; i < data.length; i++) {
			// 下载的资源
			var downloadFilePath = "_downloads/" + data[i].Id + ".zip";
			downloadFilePath = plus.io.convertLocalFileSystemURL(downloadFilePath)
			// 解压后的文件夹路径
			var filePath = "_documents/" + data[i].Id;
			filePath = plus.io.convertLocalFileSystemURL(filePath);
			// 删除文件
			plus.fileSource.deleteFileSource(downloadFilePath);
			plus.fileSource.deleteFileSource(filePath);
		}
	}

	/**
	 * 更新节目，包含资源下载
	 * @param {obj} item 记录
	 */
	var updateProgramAndDownloadSource = async function(item) {
		var result = false;
		var downloadRet;
		//alert(JSON.stringify(item))
		try {
			// 如果资源包是空的，则不进行同步
			if (!item.Resource || item.Resource == '') {
				return false;
			}
			// 判断是否存在于数据库中
			var model = await dbHelper.getModel("ecb_program", "Id='" + item.Id + "'");
			// 判断实体是否存在
			if (model && model.Id && model.Id != '') {
				//alert('存在')
				console.log("更新节目信息")
				// 存在
				// 判断资源包是否要更新
				if (model.TimeStamp !== item.TimeStamp) {
					// 下载资源包
					downloadRet = await downloadResource(item.Resource);
				} else {
					downloadRet = true;
				}
				// 下载成功后写入本地库
				if (downloadRet) {
					// 执行更新操作
					result = await dbHelper.update('ecb_program', 'Id', item);
				}
			} else {
				// 不存在
				console.log("插入节目信息")
				// 下载资源包
				downloadRet = await downloadResource(item.Resource);
				// 下载成功后写入本地库
				if (downloadRet) {
					// 执行插入操作
					result = await dbHelper.insert('ecb_program', item);
				}
			}
		} catch (e) {
			result = false;
		}
		console.log("更新节目结果" + result)
		return result;
	}

	/**
	 * 仅添加数据
	 * @param {obj} item 记录
	 */
	var addProgramDataOnly = async function(item) {
		var result = false;
		try {
			// 判断是否存在于数据库中
			var model = await dbHelper.getModel("ecb_program", "Id='" + item.Id + "'");
			// 判断实体是否存在
			if (model && model.Id && model.Id != '') {
				//alert('存在')
				// 存在
				// 执行更新操作
				result = await dbHelper.update('ecb_program', 'Id', item);
			} else {
				// 不存在
				//alert('不存在')
				// 执行插入操作
				result = await dbHelper.insert('ecb_program', item);
			}
		} catch (e) {
			result = false;
		}
		return result;
	}

	/**
	 * 下载资源文件
	 * @param {string} sourceUrl 资源下载链接
	 */
	var downloadResource = function(sourceUrl) {
		return new Promise((resolve, reject) => {
			plus.fileSource.downloadFile(sourceUrl, function(arg) {
				console.log("文件下载结果js回调：" + arg)
				resolve(arg !== "");
			});
		});
	}

	/**
	 * 从本地库读取数据
	 */
	var getRecordFromDB = async function() {
		var sql = 'select * from ecb_program where BeginTime<="' + new Date().Format(
				'yyyy-MM-dd HH:mm:ss') +
			'" and EndTime>="' + new Date().Format('yyyy-MM-dd HH:mm:ss') + '" order by BeginTime desc';
		return await dbHelper.query(sql);
	}

	/**
	 * 从服务器获取数据
	 */
	var getRecordFromServer = function() {
		return new Promise((resolve, reject) => {
			var data = [];
			$.ajax({
				type: "get",
				url: url + '/api/ecb/api.ashx?action=getPrograms&type=EcbProgram',
				data: {
					"columnId": columnId,
					"seriaNo": getUUID()
				},
				success: function(result) {
					// alert(JSON.stringify(result))
					if (result.code && result.data.length > 0) {
						$.each(result.data, function(i, n) {
							data.push({
								"Id": n.Id,
								"ProgramName": n.ProgramName,
								"BeginTime": n.StartDate,
								"EndTime": n.EndDate,
								"TimeStamp": n.TimeStamp,
								"Resource": n.Resource
							})
						})
					}
					resolve(data);
				},
				error: function() {
					resolve(data);
				}
			});
		})
	};
}