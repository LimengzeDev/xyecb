/**
 * 用户管理组件
 */
var userManager = new function() {
	/**
	 * 获取用户数量
	 */
	var getUserCountFromServer = function() {
		return new Promise((resolve, reject) => {
			var pageCount = 0;
			$.ajax({
				type: "get",
				url: url + '/api/ecb/api.ashx?action=getUserCount&type=UserInfo',
				data: {
					"columnId": columnId,
					"pageSize": 500
				},
				success: function(result) {
					// alert(JSON.stringify(result))
					if (result.code && result.pageCount > 0) {
						pageCount = result.pageCount;
					}
					resolve(pageCount);
				},
				error: function() {
					resolve(pageCount);
				}
			});
		})
	};

	/**
	 * 分页获取数据
	 */
	var getUserListFromServer = function(pageIndex, timestamp) {
		return new Promise((resolve, reject) => {
			var data = [];
			$.ajax({
				type: "get",
				url: url + '/api/ecb/api.ashx?action=getUserList&type=UserInfo',
				data: {
					"columnId": columnId,
					"pageSize": 500,
					"pageIndex": pageIndex
				},
				success: function(result) {
					// alert(JSON.stringify(result))
					if (result.code && result.data.length > 0) {
						$.each(result.data, function(i, n) {
							data.push({
								"UserId": n.UserId,
								"CName": n.CName,
								"ICCardNo": n.ICCardNo,
								"TimeStamp": timestamp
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

	/**
	 * 分页获取数据
	 */
	var validUser = function(userId) {
		return new Promise((resolve, reject) => {
			var res = false;
			$.ajax({
				type: "get",
				url: url + '/api/ecb/api.ashx?action=validUser&type=UserInfo',
				data: {
					"userId": userId
				},
				success: function(result) {
					// alert(JSON.stringify(result))
					if (result.code && result.data > 0) {
						res = true;
					}
					resolve(res);
				},
				error: function() {
					// 如果是服务器未响应，此次验证无效，直接返回true
					resolve(true);
				}
			});
		})
	};

	/**
	 * 更新记录
	 * @param {obj} item 记录
	 */
	var updateRecord = async function(item) {
		var result = false;
		try {
			// 判断是否存在于数据库中
			var model = await dbHelper.getModel("aspnet_Users", "UserId='" + item.UserId + "'");
			// alert(JSON.stringify(model))
			// 判断实体是否存在
			if (model && model.UserId && model.UserId != '') {
				// 存在
				// 执行更新操作
				result = await dbHelper.update('aspnet_Users', 'UserId', item);
			} else {
				// 不存在
				// 执行插入操作
				result = await dbHelper.insert('aspnet_Users', item);
			}
		} catch (e) {
			result = false;
		}
		return result;
	}

	/**
	 * 删除无效数据
	 * @param {Object} timestamp
	 */
	var deleteInvalidData = async function(timestamp) {
		// 从数据中找到没有被更新的数量
		// timestamp = Date.now();
		var data = await dbHelper.getList('aspnet_Users', 500, 'TimeStamp<>' + timestamp);
//		alert('无效数据：'+JSON.stringify(data))
		while (data && data.length > 0) {
			// alert(JSON.stringify(data));
			for (var i = 0; i < data.length; i++) {
				var res = await validUser(data[i].UserId);
				if (!res) {
					// alert(JSON.stringify(data[i]))
					// 删除用户
					var deleteRes = await dbHelper.deleteByCondition('aspnet_Users', 'UserId="' + data[i]
						.UserId + '"');
					// alert('deleteRes:' + deleteRes);
				}
			}
			data = await dbHelper.getList('aspnet_Users', 500, 'TimeStamp<>' + timestamp);
		}
		return true;
	}

	/**
	 * 同步数据
	 */
	this.syncData = async function() {
		var pageCount = await getUserCountFromServer();
		var updateCount = 0;
		// 判断是否有数据
		if (pageCount > 0) {
			var timestamp = Date.now();
			for (var i = 1; i <= pageCount; i++) {
				var data = await getUserListFromServer(i, timestamp);
				if (data && data.length > 0) {
					// 开始同步
					for (var j = 0; j < data.length; j++) {
						// 更新记录
						await updateRecord(data[j]);
						updateCount++;
					}
				}
			}
			// 判断是否有超半数的人被更新了
			if (updateCount > (pageCount * 500 / 2)) {
				// 删除无效数据
				await deleteInvalidData(timestamp);
			}

			// 关闭数据库
			await dbHelper.closeDB();
		}
	}

	/**
	 * 判断是否存在用户
	 * @param {Object} keyvalue
	 */
	this.exists = async function(keyvalue) {
		// 检索数据
		var res = await dbHelper.exists("aspnet_Users", "UserId='" + keyvalue + "' or ICCardNo='" +
			keyvalue + "'");
		// 关闭数据库
		await dbHelper.closeDB();
		return res;
	}
}