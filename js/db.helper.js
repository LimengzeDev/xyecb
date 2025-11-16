var dbHelper = {
	dataBase: 'local',
	dataBasePath: '_documents/local.db',
	isPlus: function() {
		if (plus && plus.sqlite) {
			return true;
		} else {
			return false;
		}
	},
	// 判断数据库是否打开
	isOpen: function() {
		if (this.isPlus()) {
			return plus.sqlite.isOpenDatabase({
				name: this.dataBase,
				path: this.dataBasePath,
			});
		} else {
			console.log("当前不是5+APP，无法操作本地数据库！");
			return false;
		}
	},
	// 打开数据库连接
	openDB: function() {
		if (this.isOpen()) {
			// alert('已经打开')
			return Promise.resolve(true);
		} else {
			return new Promise((resolve, reject) => {
				if (this.isPlus()) {
					// alert('准备打开')
					plus.sqlite.openDatabase({
						name: this.dataBase,
						path: this.dataBasePath,
						success: function(e) {
							// alert('打开成功')
							resolve(true);
						},
						fail: function(e) {
							// alert('打开失败' + e)
							resolve(false);
						}
					});
				} else {
					//alert('环境不对')
					resolve(false);
				}
			})
		}
	},
	closeDB: function() {
		return new Promise((resolve, reject) => {
			plus.sqlite.closeDatabase({
				name: this.dataBase,
				success: function(e) {
					resolve(true);
					// alert('closeDatabase success!');
				},
				fail: function(e) {
					resolve(false);
					// alert('closeDatabase failed: ' + JSON.stringify(e));
				}
			});
		});
	},
	/**
	 * 初始化数据库
	 */
	init: async function() {
		// 成功创建数据库，创建宣传记录表
		var sqlList = new Array();
		sqlList[0] =
			'create table if not exists ecb_program("Id" NVARCHAR(256) PRIMARY KEY,"ProgramName" NVARCHAR(50),"Resource" TEXT,"TimeStamp" BIGINT,"BeginTime" DATETIME,"EndTime" DATETIME)';
		sqlList[1] =
			'create table if not exists aspnet_Users("UserId" NVARCHAR(256) PRIMARY KEY,"CName" NVARCHAR(50),"ICCardNo" NVARCHAR(50),"TimeStamp" BIGINT)';
		for (var i = 0; i < sqlList.length; i++) {
			await this.excute(sqlList[i]);
		}
		return true;
	},
	excute: async function(strSql) {
		// alert('sqllite:excute \n' + strSql)
		await this.openDB();
		return new Promise((resolve, reject) => {
			plus.sqlite.executeSql({
				name: this.dataBase,
				sql: strSql,
				success: function(e) {
					// alert('sqllite:excute success');
					resolve(true);
				},
				fail: function(e) {
					// alert('executeSql failed: ' + JSON.stringify(e));
					resolve(false);
				}
			});
		});
	},
	query: async function(strSql) {
		//alert('sqllite:query ' + strSql)
		await this.openDB();
		// 打开数据库
		return new Promise((resolve, reject) => {
			plus.sqlite.selectSql({
				name: this.dataBase,
				sql: strSql,
				success: function(data) {
					//alert(JSON.stringify(data))
					resolve(data);
				},
				fail: function(e) {
					//console.log('executeSql failed: ' + JSON.stringify(e));
					resolve([]);
				}
			});
		});
	},
	/**
	 * 获取表里的记录
	 *
	 * @param {Object} tableName 查询的表
	 * @param {Object} where 查询的条件
	 */
	getListByCondition: async function(tableName, where) {
		// 获取实体
		var strSql = 'select * from ' + tableName;
		if (where && where !== '') {
			strSql += ' where ' + where;
		}
		// alert(strSql);
		return await this.query(strSql);
	},
	/**
	 * 获取表里的记录
	 *
	 * @param {Object} tableName 查询的表
	 * @param {Object} top 查询多少个
	 * @param {Object} where 查询条件
	 */
	getList: async function(tableName, top, where) {
		// 获取实体
		var strSql = 'select * from ' + tableName;
		if (where && where !== '') {
			strSql += ' where ' + where;
		}
		if (top && top > 0) {
			strSql += ' LIMIT ' + top;
		}
		// alert(strSql);
		return await this.query(strSql);
	},
	/**
	 * 获取表里的记录
	 *
	 * @param {Object} tableName 查询的表
	 * @param {Object} where 查询的条件
	 */
	getModel: async function(tableName, where) {
		// 获取实体
		var strSql = 'select * from ' + tableName;
		if (where && where !== '') {
			strSql += ' where ' + where;
		}
		// alert(strSql);
		var data = await this.query(strSql);
		// alert(JSON.stringify(data))
		if (data && data.length > 0) {
			return data[0];
		} else {
			return null
		}
	},
	getCount: async function(tableName, where) {
		var strSql = 'select count(*) as count from ' + tableName;
		if (where && where !== '') {
			strSql += ' where ' + where;
		}
		var ret = await this.query(strSql);
		if (ret.length && ret[0] && ret[0].count) {
			return ret[0].count;
		} else {
			return 0;
		}
	},
	exists: async function(tableName, where) {
		var count = await this.getCount(tableName, where);
		return count > 0;
	},
	insert: function(tableName, model) {
		var columns = [],
			values = [];
		$.each(model, function(i, n) {
			columns.push(i);
			values.push(JSON.stringify(model[i]));
		})
		var sql = 'insert into ' + tableName +
			' (' + columns.join(",") + ') values (' + values.join(",") + ')';
		return this.excute(sql);
	},
	update: function(tableName, fieldKey, model) {
		var recordArr = [];
		$.each(model, function(i, n) {
			recordArr.push(i + '=' + JSON.stringify(model[i]));
		})
		var sql = 'update ' + tableName +
			' set ' + recordArr.join(",") + ' where ' +
			fieldKey + '=' + JSON.stringify(model[fieldKey]);
		return this.excute(sql);
	},
	deleteByCondition: function(tableName, where) {
		var sql = 'delete from ' + tableName;
		if (where && where !== '') {
			sql += ' where ' + where;
		}
		return this.excute(sql);
	}
}