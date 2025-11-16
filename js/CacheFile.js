var plus = window.plus || parent.window.plus || parent.parent.window.plus;
var TryNum = 0;

if (plus) {
	getFileSourceHelper();
} else {
	document.addEventListener("plusready", function() {
		getFileSourceHelper();
	})
}

function getFileSourceHelper() {
	var B = plus.bridge;
	var _fileSource = "fileSource";
	var fileSource = {
		downloadFile: function(url, successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_fileSource, "downloadFile", [callbackID, url]);
		},
		startUsbListen: function(successCallback, errorCallback) {
			var success = typeof successCallback !== 'function' ? null : function(args) {
					successCallback(args);
				},
				fail = typeof errorCallback !== 'function' ? null : function(code) {
					errorCallback(code);
				};
			callbackID = B.callbackId(success, fail);
			return B.exec(_fileSource, "startUsbListen", [callbackID]);
		},
		deleteFileSource: function(filepath) {
			return B.exec(_fileSource, "deleteFileSource", [filepath]);
		}
	}
	plus.fileSource = fileSource;
}
/**
 * 设置文件到元素
 * 1.从本地获取,存在则直接设置
 * 2.不存在则联网下载后设置
 * @param {String} videoId 元素ID
 * @param {String} loadUrl URL地址
 */
function setFile(videoId, loadUrl) {
	if (videoId == null || loadUrl == null) return;
	if (plus) {
		InitDownLoad(videoId, loadUrl)
	} else {
		document.addEventListener("plusready", function() {
			InitDownLoad(videoId, loadUrl)
		})
	}
}

function InitDownLoad(videoId, loadUrl) {
	// 获取文件名
	var filename = loadUrl.substring(loadUrl.lastIndexOf("/") + 1, loadUrl.length);
	filename = filename.substring(filename.lastIndexOf("\\") + 1, filename.length);
	var relativePath = "_downloads/" + filename;
	plus.fileSource.downloadFile(loadUrl, function(arg) {
		console.log("下载回调:" + arg);
		if (arg) {
			$("#" + videoId).attr("src", arg);
		} else {
			TryNum++;
			if (TryNum < 5) {
				setTimeout(function() {
					console.log("下载重试" + TryNum + ":" + relativePath);
					setFile(videoId, loadUrl);
				}, 10000)

			}
		}
	});
}

/**
 * 查找与指定URL匹配的下载任务
 * @param {Array} tasks 下载任务列表
 * @param {String} url 查找的URL
 * @returns {Object} 匹配的任务或null
 */
function findMatchingTask(tasks, url) {
	if (!tasks || tasks.length === 0) return null;

	for (var i = 0; i < tasks.length; i++) {
		// 比较URL是否匹配（考虑URL可能有参数差异）
		if (tasks[i].url.indexOf(url) === 0 || url.indexOf(tasks[i].url) === 0) {
			return tasks[i];
		}
	}
	return null;
}

/**
 * 处理已存在的下载任务
 * @param {Object} task 下载任务
 * @param {String} videoId 元素ID
 * @param {String} loadUrl 下载地址
 * @param {String} relativePath 保存路径
 */
function handleExistingTask(task, videoId, loadUrl, relativePath) {
	// 检查任务是否正在被重启
	if (task._restarting) {
		console.log("任务正在重启中，跳过处理");
		return;
	}

	// 限制重试次数
	if (!task._retryCount) {
		task._retryCount = 0;
	}

	// 如果重试次数过多，直接使用原URL
	if (task._retryCount >= 3) {
		console.log("任务重试次数过多，直接重新下载");
		restartDownload(task, videoId, loadUrl, relativePath);
		return;
	}

	task._retryCount++;

	// 根据任务状态处理
	if (task.state == 4) { // 已完成
		setImgFromLocal(videoId, relativePath);
	} else if (task.state == 3) { // 暂停
		console.log("任务已暂停，恢复下载");
		try {
			// 确认恢复前没有其他活动的相同URL任务
			plus.downloader.enumerate(function(tasks) {
				var activeTask = false;
				for (var i = 0; i < tasks.length; i++) {
					if (tasks[i].id !== task.id &&
						(tasks[i].url.indexOf(loadUrl) === 0 || loadUrl.indexOf(tasks[i].url) === 0) &&
						(tasks[i].state === 1 || tasks[i].state === 2)) {
						activeTask = true;
						break;
					}
				}

				if (activeTask) {
					console.log("发现活动的相同URL任务，取消当前暂停任务");
					restartDownload(task, videoId, loadUrl, relativePath);
				} else {
					// 恢复当前任务
					task.resume();
					addTaskListener(task, videoId, relativePath);
				}
			}, function(error) {
				// 获取任务列表失败，直接尝试恢复
				task.resume();
				addTaskListener(task, videoId, relativePath);
			});
		} catch (e) {
			console.log("恢复任务失败: " + e.message + "，重新下载");
			restartDownload(task, videoId, loadUrl, relativePath);
		}
	} else if (task.state == 5) { // 失败
		console.log("任务已失败，重新下载");
		restartDownload(task, videoId, loadUrl, relativePath);
	} else if (task.state == 0 || task.state == 1 || task.state == 2) { // 正在下载
		console.log("任务正在下载中，添加监听器" + loadUrl);
		addTaskListener(task, videoId, relativePath);
	} else { // 其他状态（非标准状态）
		console.log("任务状态异常：" + task.state + "，重新下载");
		restartDownload(task, videoId, loadUrl, relativePath);
	}
}

/**
 * 开始新的下载任务
 * @param {String} videoId 元素ID
 * @param {String} loadUrl 下载地址
 * @param {String} relativePath 保存路径
 */
function startNewDownload(videoId, loadUrl, relativePath) {
	if (!loadUrl || !videoId || !relativePath) {
		console.log("下载参数无效");
		return;
	}

	// 检查是否有相同URL的任务正在进行中
	try {
		plus.downloader.enumerate(function(tasks) {
			for (var i = 0; i < tasks.length; i++) {
				if ((tasks[i].url.indexOf(loadUrl) === 0 || loadUrl.indexOf(tasks[i].url) === 0)) {
					// 查看任务状态
					var taskState = tasks[i].state;
					console.log("发现相同URL的下载任务，状态: " + taskState);

					// 只有当任务状态正常(1,2,3)时才使用现有任务
					if (taskState === 1 || taskState === 2 || taskState === 3) {
						console.log("使用现有下载任务");
						// 添加监听器到现有任务
						addTaskListener(tasks[i], videoId, relativePath);
						return;
					} else if (taskState === 4) { // 任务已完成
						console.log("现有任务已完成，直接使用本地文件");
						setImgFromLocal(videoId, relativePath);
						return;
					} else {
						// 其他状态，取消现有任务
						console.log("现有任务状态异常: " + taskState + "，取消现有任务");
						try {
							if (typeof tasks[i].abort === 'function') {
								tasks[i].abort();
							}
							plus.downloader.clear(null, null, tasks[i].id);
						} catch (e) {
							console.log("取消任务时出错: " + e.message);
						}
					}
				}
			}

			// 没有找到合适的任务，创建新任务
			createNewDownloadTask();
		}, function(err) {
			console.log("检查现有任务失败: " + JSON.stringify(err));
			// 出错时仍然创建新任务
			createNewDownloadTask();
		});
	} catch (e) {
		console.log("检查现有任务时出错: " + e.message);
		// 出错时仍然创建新任务
		createNewDownloadTask();
	}

	// 创建新的下载任务
	function createNewDownloadTask() {
		// 先检查文件是否存在
		plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
			// 文件已存在，检查完整性
			checkFileIntegrity(entry, loadUrl, function(isComplete) {
				if (isComplete) {
					console.log("本地文件已存在且完整，直接使用: " + relativePath);
					setImgFromLocal(videoId, relativePath);
				} else {
					// 文件不完整，删除后重新下载
					console.log("本地文件不完整，删除后重新下载");
					delFile(relativePath);
					doCreateDownload();
				}
			});
		}, function(e) {
			// 文件不存在，直接下载
			doCreateDownload();
		});

		// 实际创建下载任务
		function doCreateDownload() {
			// 基本下载选项
			var options = {
				filename: relativePath,
				timeout: 30,
				retry: 2 // 减少重试次数
			};

			try {
				console.log("创建下载任务: " + loadUrl);

				var dtask = plus.downloader.createDownload(loadUrl, options, function(d, status) {
					// 只在下载失败时处理，成功交给statechanged事件处理
					if (status != 200) {
						// 下载失败，直接使用原URL
						console.log("下载回调: 状态码 " + status + "，直接使用原URL");
						// 清理可能存在的部分下载文件
						delFile(relativePath);
						$("#" + videoId).attr("src", loadUrl);
					} else {
						console.log("下载回调: 状态码 " + status + "，下载成功");
						setImgFromLocal(videoId, relativePath);
					}
				});

				// 设置重试次数计数器
				dtask._retryCount = 0;

				// 添加任务创建时间标记，用于检测过期任务
				dtask._createTime = new Date().getTime();

				// 添加监听器
				addTaskListener(dtask, videoId, relativePath);

				// 开始下载
				dtask.start();
				console.log("开始下载: " + loadUrl);

			} catch (e) {
				console.log("创建下载任务失败: " + e.message + "，直接使用原URL");
				$("#" + videoId).attr("src", loadUrl);
			}
		}
	}
}

/**
 * 为下载任务添加监听器
 * @param {Object} task 下载任务对象
 * @param {String} videoId 元素ID
 * @param {String} relativePath 保存路径
 */
function addTaskListener(task, videoId, relativePath) {
	// 设置任务是否已处理的标志
	task._isHandled = false;

	// 记录当前任务状态
	console.log("添加监听器时的任务状态: " + task.state + "，下载进度: " + task.downloadedSize + "/" + task.totalSize);

	// 立即检查任务状态，不等待状态变化
	checkTaskState(task, videoId, relativePath);

	// 监听下载状态变化
	var listener = function(download, status) {
		console.log("监听到下载状态变化: " + download.state + "，下载进度: " + download.downloadedSize + "/" + download
			.totalSize);
		checkTaskState(download, videoId, relativePath);
	};

	// 添加监听器
	try {
		task.addEventListener("statechanged", listener);
	} catch (e) {
		console.log("添加监听器失败: " + e.message);
	}
}

/**
 * 检查任务状态并处理
 * @param {Object} task 下载任务
 * @param {String} videoId 元素ID
 * @param {String} relativePath 保存路径
 */
function checkTaskState(task, videoId, relativePath) {
	// 防止重复处理
	if (task._isHandled) {
		return;
	}

	// 处理初始undefined状态
	if (task.state === undefined) {
		console.log("下载任务状态为undefined，等待初始化...");

		// 如果任务还没被处理过，给它一个延迟初始化的机会
		if (!task._initChecked) {
			task._initChecked = true;

			// 设置一个计时器，给任务3秒时间初始化
			setTimeout(function() {
				// 再次检查状态，如果仍然是undefined，才按错误处理
				if (task.state === undefined && !task._isHandled) {
					console.log("下载任务3秒后仍为undefined状态，作为错误处理");
					task._isHandled = true;
					// 尝试直接使用URL，不进行重试
					$("#" + videoId).attr("src", task.url);
				}
			}, 3000);

			// 先返回，不进行其他处理
			return;
		}
		// 如果已经检查过初始化但仍是undefined，继续执行后续逻辑
	}

	// 检查下载进度
	if (task.totalSize > 0 && task.downloadedSize >= task.totalSize && task.state !== 4) {
		console.log("文件似乎已下载完成但状态未更新，手动设置: " + relativePath);
		task._isHandled = true;
		setImgFromLocal(videoId, relativePath);
		return;
	}

	if (task.state === 4) { // 已完成
		// 标记任务已处理
		task._isHandled = true;
		console.log("下载已完成: " + relativePath);
		// 设置
		setImgFromLocal(videoId, relativePath);
	} else if (task.state === 5) { // 失败
		// 标记任务已处理
		task._isHandled = true;
		console.log("下载失败: " + relativePath);
		// 删除可能存在的不完整文件
		delFile(relativePath);
		// 在失败时直接使用原URL
		$("#" + videoId).attr("src", task.url);
	} else if (task.state !== 0 && task.state !== 1 &&
		task.state !== 2 && task.state !== 3 && task.state !== undefined) {
		// 非正常状态，标记任务已处理
		// 注意：我们明确排除了undefined状态
		task._isHandled = true;
		console.log("检测到非正常下载状态: " + task.state + "，取消当前下载");
		// 重启下载
		restartDownload(task, videoId, task.url, relativePath);
	} else if (task.state === 1) { // 正在下载中
		// 记录进度日志
		if (task.totalSize > 0) {
			var progress = Math.floor(task.downloadedSize * 100 / task.totalSize);
			console.log("下载进度: " + progress + "% (" + task.downloadedSize + "/" + task.totalSize + ")");
		}
	}
}

/**
 * 重启下载任务
 * @param {Object} oldTask 旧任务
 * @param {String} videoId 元素ID
 * @param {String} loadUrl 下载地址
 * @param {String} relativePath 保存路径
 */
function restartDownload(oldTask, videoId, loadUrl, relativePath) {
	// 标记任务正在重启，防止重复操作
	if (oldTask && oldTask._restarting) {
		console.log("任务已在重启中，跳过");
		return;
	}

	if (oldTask) {
		oldTask._restarting = true;
	}

	// 尝试取消旧任务
	try {
		if (oldTask && typeof oldTask.abort === 'function') {
			oldTask.abort();
			console.log("已取消旧下载任务");
		}
	} catch (e) {
		console.log("取消旧任务时出错: " + e.message);
	}

	// 尝试清除旧任务
	try {
		if (oldTask && oldTask.id) {
			plus.downloader.clear(function() {
				console.log("清除旧任务成功");
			}, function(err) {
				console.log("清除旧任务失败: " + JSON.stringify(err));
			}, oldTask.id);
		}
	} catch (e) {
		console.log("清理旧任务时出错: " + e.message);
	}

	// 删除可能存在的不完整文件
	delFile(relativePath);

	// 开始新的下载
	setTimeout(function() {
		startNewDownload(videoId, loadUrl, relativePath);
	}, 500); // 稍微延迟以确保清除操作完成
}

/**
 * 设置本地到元素
 * @param {String} videoId 元素ID
 * @param {String} relativePath 相对路径
 */
function setImgFromLocal(videoId, relativePath) {
	var sd_path = plus.io.convertLocalFileSystemURL(relativePath);
	$("#" + videoId).attr("src", sd_path);
}

/**
 * 删除指定文件
 * @param {String} relativePath 文件相对路径
 */
function delFile(relativePath) {
	plus.io.resolveLocalFileSystemURL(relativePath, function(entry) {
		entry.remove(function() {
			console.log("文件删除成功: " + relativePath);
		}, function() {
			console.log("文件删除失败: " + relativePath);
		});
	}, function() {
		// 文件不存在，忽略错误
	});
}

/**
 * 检查文件完整性，比对远程文件大小和本地文件大小
 * @param {Object} entry 本地文件entry对象
 * @param {String} url 远程文件URL
 * @param {Function} callback 回调函数，参数为是否完整(Boolean)
 */
function checkFileIntegrity(entry, url, callback) {
	// 获取本地文件大小
	entry.getMetadata(function(metadata) {
		var localSize = metadata.size;
		var lastModifiedTime = metadata.modificationTime;
		// 如果文件大小为0，肯定不完整
		if (localSize < 102400) {
			console.log("本地文件大小为" + localSize + "，文件不完整");
			callback(false);
			return;
		}

		// 使用jQuery的Ajax请求获取远程文件大小
		$.ajax({
			url: url,
			type: 'HEAD',
			timeout: 5000, // 设置5秒超时
			success: function(data, status, xhr) {
				// 获取Content-Length头
				var remoteSize = parseInt(xhr.getResponseHeader("Content-Length") || "0");
				console.log("远程文件大小: " + remoteSize);

				// 比较文件大小，允许1KB的误差
				var sizeMatch = Math.abs(localSize - remoteSize) <= 1024;

				// 如果无法获取远程大小，需要进一步验证
				if (remoteSize === 0) {
					console.log("无法获取远程文件大小");
					return;
				}

				if (sizeMatch) {
					console.log("文件大小匹配，文件完整");
					callback(true);
				} else {
					console.log("文件大小不匹配: 本地" + localSize + "，远程" + remoteSize);
					callback(false);
				}
			},
			error: function(xhr, status, error) {
				console.log("远程文件请求失败: " + status + ", " + error);

				// 网络请求失败时，根据文件类型和大小判断
				if (isCommonMediaSize) {
					// 媒体文件大小合理，直接验证
					verifyMediaFile(entry, function(isValid) {
						if (isValid) {
							console.log("网络请求失败，但本地媒体文件验证通过");
							callback(true);
						} else {
							console.log("网络请求失败，本地媒体文件验证失败");
							callback(false);
						}
					});
				} else if (localSize > 1024) {
					// 非媒体文件，但大小合理，暂时认为有效
					console.log("网络请求失败，但本地文件大小合理，暂时认为有效");
					callback(true);
				} else {
					console.log("本地文件过小或无效");
					callback(false);
				}
			}
		});
	}, function(e) {
		console.log("获取本地文件大小失败: " + JSON.stringify(e));
		// 无法获取本地文件大小，视为不完整
		callback(false);
	});
}



/**
 * 取消所有与指定URL相关的下载任务
 * @param {String} url 下载地址
 */
function cancelRelatedTasks(url) {
	plus.downloader.enumerate(function(tasks) {
		if (!tasks || tasks.length === 0) {
			console.log("没有需要取消的下载任务");
			return;
		}

		for (var i = 0; i < tasks.length; i++) {
			// 比较URL是否匹配
			if (tasks[i].url.indexOf(url) === 0 || url.indexOf(tasks[i].url) === 0) {
				console.log("取消相关的下载任务: " + tasks[i].url);
				try {
					// 停止任务
					if (typeof tasks[i].abort === 'function') {
						tasks[i].abort();
					}

					// 清除任务
					plus.downloader.clear(function() {
						console.log("清除相关任务成功");
					}, function(err) {
						console.log("清除相关任务失败: " + JSON.stringify(err));
					}, tasks[i].id);
				} catch (e) {
					console.log("取消任务时出错: " + e.message);
				}
			}
		}
	}, function(error) {
		console.log("获取下载任务列表失败: " + JSON.stringify(error));
	});
}