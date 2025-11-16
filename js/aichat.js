  //url="http://192.168.1.18:890/";
new Vue({
    el: '#app',
    data: {
        messages: [{
            role: 'assistant',
            content: '您好，我是您的AI智能老师，很高兴见到你！我可以帮你找资料，提升学习能力，你有任何问题或者需要帮助，随时告诉我。',
        }], // 展示用的消息列表
        isRecording: false,
        recordingTime: 0,
        recordingTip: '正在录音...',
        recordCancel: false,
        recordTimer: null,
        recorder: null,
        player: null,
        token: '',
        isLoading: false, //是否正在请求回答
        isConverting: false, //正在转行文字
        streamingResponse: '',
        conversationHistory: [], // 返回服务器的对话
        showTextInput: false,
        inputText: '',
        recordStartTime: 0,
        aiAvatar: 'images/ai/ai.png',
        userAvatar: 'images/ai/user.png',
        voiceParams: {},
        isSpeech: false,
		title:'AI智能问答'
    },
    methods: {
        init() {
			RedirectTimer(60000);
            // 配置 marked 选项，禁用 mangle 以消除警告
            marked.setOptions({
                mangle: false,  // 禁用 mangle 功能
                breaks: true,   // 允许换行
                headerIds: false,// 禁用标题ID
                gfm: true       // 使用 GitHub 风格的 Markdown
            });
            let _this = this;
            $.getJSON(url + "/api/ai/ai.ashx", {
                action: "initVoice",
                columnid: columnId,
                brandsType: brandsType
            }, function (msg) {
                if (msg.code) {
                    _this.token = msg.data;
                    _this.isSpeech = msg.obj?true:false;
                    _this.voiceParams = msg.obj1;
					_this.title=msg.obj2;
                } else {
                    layer.msg("初始化失败");
                }
            });
        },
        goBack() {
			if (this.player) {
			    this.player.pause();
			    this.player = null;
			}
			if (this.recorder) {
			    this.recorder.stop();
			    this.recorder = null; // 重置录音器
			}
            var webv = plus.webview.getTopWebview();
            webv.close();
        },
        startRecording(e) {
            // 如果正在录音,则停止录音
            if (this.isRecording) {
                this.stopRecording();
                return;
            }

            // 如果正在显示文本输入，则不允许开始新的录音
            if (this.showTextInput) {
                return;
            }
            // 停止正在播放的音频
            if (this.player) {
                this.player.pause();
            }
            this.isRecording = true;
            this.recordCancel = false;
            this.recordingTime = 0;
            this.recordStartTime = Date.now();

            // 获取录音对象
            const plus = window.plus || parent.window.plus;
            if (plus) {
                this.recorder = plus.audio.getRecorder();
                this.recorder.record({
                    filename: '_doc/audio/'
                }, (path) => {
                    if (!this.recordCancel) {
                        this.showTextInput = true;
                        this.sendVoiceMessage(path);
                    }
                }, (e) => {
                    console.error('录音失败：', e.message);
                });

                // 超过60秒自动停止
                this.recordTimer = setInterval(() => {
                    this.recordingTime++;
                    if (this.recordingTime >= 59) {
                        this.stopRecording();
                    }
                }, 1000);
            }
        },

        stopRecording() {
            if (!this.isRecording) return;
            clearInterval(this.recordTimer);
            this.isRecording = false;
            this.recordingTime = 0; // 重置录音时间
            this.recordTimer = null; // 重置定时器

            // 检查录音时长是否小于1秒
            const recordDuration = Date.now() - this.recordStartTime;
            if (recordDuration < 1000) {
                this.recordCancel = true;
                if (this.recorder) {
                    this.recorder.stop();
                    this.recorder = null; // 重置录音器
                }
                return;
            }

            if (this.recorder) {
                this.recorder.stop();
                this.recorder = null; // 重置录音器
            }else{ this.showTextInput = true;}
        },
        backToVoice() {
            this.showTextInput = false;
            this.inputText = '';
        },

        sendTextMessage() {
            if (!this.inputText.trim()) return;
            this.sendToAI(this.inputText);
            this.inputText = '';
        },
        sendVoiceMessage(path) {
            this.isConverting = true;
            let _this = this;
            var base64 = this.audioToBase64(path, function (base64, len) {
                const requestData = {
                    format: "amr",
                    rate: 8000,
                    channel: 1,
                    cuid: getUUID(),
                    speech: base64,
                    len: len,
                    token: _this.token
                };
                $.ajax({
                    url: "https://vop.baidu.com/server_api",
                    method: "POST",
                    contentType: "application/json",
                    data: JSON.stringify(requestData),
                    success: function (response) {
                        if (response.err_no == 0) {
                            if (response.result.join("").length == 0) {
                                return;
                            }
                            const recognizedText = response.result.join(",");
                            _this.inputText = recognizedText;
                        } else {
                            console.log("识别请求失败:", response.err_msg)
                        }
                    },
                    error: function (xhr, status, error) {
                        console.log("识别请求请求失败:", error)
                        $("#result").text("识别请求失败：" + error);
                    },
                    complete() {
                        _this.isConverting = false;
                    }
                })
            });
        },
        audioToBase64(audioPath, callback) {
            // 将相对路径转换为绝对路径
            plus.io.resolveLocalFileSystemURL(audioPath, function (entry) {
                entry.file(function (file) {
                    var reader = new plus.io.FileReader();
                    reader.onloadend = function (e) {
                        var base64String = e.target.result.split(',')[
                            1]; // 去掉 data URL 头部
                        callback(base64String, file.size);
                    };
                    reader.readAsDataURL(file);
                });
            }, function (error) {
                console.error("文件读取失败: " + error.message);
            });
        },
        formatMarkdown(text) {
            // 正则表达式：匹配 LaTeX 命令中的反斜杠（如 \frac, \[, \text 等）
            const latexCommandRegex = /\\([a-zA-Z]|\[|\]|{|}|\\| |\(|\))/g;

            // 替换函数：将匹配到的 LaTeX 命令的反斜杠转为双反斜杠
            const proceedData = text.replace(
                latexCommandRegex,
                (match, symbol) => `\\\\${symbol}` // 替换为双反斜杠
            );
            // 创建临时div，用于解析 LaTeX 命令
            const tempDiv = document.createElement('div');
            // 转换为makedown html
            tempDiv.innerHTML = marked.parse(proceedData);
            // 转换数学公式
            renderMathInElement(tempDiv, {
                // deleteExtraBrackets: true,
                delimiters: [{
                    left: '$$',
                    right: '$$',
                    display: true
                },
                {
                    left: '$',
                    right: '$',
                    display: false
                },
                {
                    left: '\\(',
                    right: '\\)',
                    display: false
                },
                {
                    left: '\\[',
                    right: '\\]',
                    display: true
                }
                ],
                output: 'htmlAndMathml',
                displayMode: true
            });
            return tempDiv.innerHTML;

        },

        // 修改 textToAudio 方法，使用纯文本进行语音转换
        textToAudio(index) {
            if(!this.isSpeech){
                return;
            }
            let _this = this;
            // 获取纯文本内容，去除 HTML 标签
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = _this.messages[index].content;
            let text = tempDiv.textContent || tempDiv.innerText || _this.messages[index].content;
            // 对文本进行编码
            const encodedText = encodeURIComponent(text);

            const xhr = new XMLHttpRequest();
            xhr.open('POST', 'https://tsn.baidu.com/text2audio', true);
            xhr.responseType = 'arraybuffer';
            xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');

            xhr.onload = function () {
                // 检查响应状态和内容类型
                if (xhr.status === 200) {
                    // 检查返回的内容类型，确保是音频
                    const contentType = xhr.getResponseHeader('Content-Type');
                    if (contentType && contentType.includes('audio')) {
                        const blob = new Blob([xhr.response], {
                            type: contentType
                        });
                        const audioUrl = URL.createObjectURL(blob);
                        _this.messages[index].audioUrl = audioUrl;
                        // 如果当前消息是最后一个消息，则播放音频
                        if (index == _this.messages.length - 1) {
                            _this.playAudio(index);
                        }
                    } else {
                        // 如果返回的不是音频，可能是错误信息
                        console.error("语音合成返回非音频数据:", contentType);
                        try {
                            // 尝试解析返回的JSON错误信息
                            const errorText = new TextDecoder().decode(xhr.response);
                            console.error("语音合成错误详情:", errorText);
                        } catch (e) {
                            console.error("无法解析错误信息");
                        }
                    }
                } else {
                    console.error("语音合成请求失败，状态码:", xhr.status);
                }
            };

            xhr.onerror = function () {
                console.error("语音合成请求失败");
            };

            xhr.ontimeout = function () {
                console.error("语音合成请求超时");
            };

            const params = new URLSearchParams({
                tex: encodedText,
                tok: this.token,
                cuid: getUUID(),
                ...this.voiceParams
            });

            xhr.send(params.toString());
        },
        playAudio(index) {
            if (!this.messages[index].audioUrl) return;

            // 如果当前消息正在播放，则停止播放
            if (this.messages[index].isPlaying) {
                if (this.player) {
                    this.player.pause();
                    this.player = null;
                }
                this.$set(this.messages[index], 'isPlaying', false);
            } else {
                // 停止其他正在播放的音频
                this.messages.forEach((msg, idx) => {
                    if (idx !== index && msg.isPlaying) {
                        if (this.player) {
                            this.player.pause();
                        }
                        this.$set(this.messages[idx], 'isPlaying', false);
                    }
                });

                // 创建新的音频播放器
                this.player = new Audio(this.messages[index].audioUrl);

                // 播放结束时的处理
                this.player.onended = () => {
                    this.$set(this.messages[index], 'isPlaying', false);
                    this.player = null;
                };

                // 错误处理
                this.player.onerror = (e) => {
                    console.error('音频播放失败：', e);
                    this.$set(this.messages[index], 'isPlaying', false);
                    this.player = null;
                };

                // 开始播放
                this.player.play();
                this.$set(this.messages[index], 'isPlaying', true);
            }
        },

        formatTime(seconds) {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        },

        scrollToBottom() {
            this.$nextTick(() => {
                const chatHistory = this.$refs.chatHistory;
                chatHistory.scrollTop = chatHistory.scrollHeight;
            });
        },

        handleFocus() {
            // 输入框获取焦点时立即滚动一次
            this.scrollToBottom();

            // 设置延时，等待键盘弹出后再次滚动
            setTimeout(() => {
                this.scrollToBottom();
            }, 300);
        },

        // 发送消息到大模型
        async sendToAI(message) {
            if (this.isLoading) return;
            this.isLoading = true;
            this.scrollToBottom();
            this.streamingResponse = '';
            this.backToVoice();
            // 添加用户消息
            this.messages.push({
                role: 'user',
                content: message
            });

            try {
                // 先将用户消息添加到对话历史
                this.conversationHistory.push({
                    role: 'user',
                    content: message
                });
                const response = await fetch(url + '/api/ai/talk.ashx?action=talk&columnId=' + columnId+"&brandsType=" + brandsType, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messages: this.conversationHistory
                    })
                });

                const reader = response.body.getReader();
                const decoder = new TextDecoder('utf-8', {
                    fatal: true
                });
                let fullResponse = '';
                let buffer = '';
                let isError = false;

                while (true) {
                    const {
                        value,
                        done
                    } = await reader.read();
                    if (done) {
                        console.log("done");
                        break;
                    };

                    const chunk = decoder.decode(value, {
                        stream: true
                    });
                    buffer += chunk;

                    const lines = buffer.split('\n');
                    //取出最后一个未完成的
                    buffer = lines.pop() || '';

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const jsonString = line.substring(6).trim();
                            if (jsonString === '[DONE]') {
                                break;
                            }
                            // 处理错误返回
                            if (jsonString.startsWith('[ERROR]')) {
                                isError = true;
                                const errorContent = jsonString.substring(7); // 去掉[ERROR]前缀
                                fullResponse = errorContent;
                                this.streamingResponse = fullResponse;
                                this.scrollToBottom();
                                continue;
                            }

                            try {
                                const jsonData = JSON.parse(jsonString);
                                if (jsonData && jsonData.content) {
                                    fullResponse += jsonData.content;
                                    this.streamingResponse = fullResponse;
                                    this.scrollToBottom();
                                }
                            } catch (e) {
                                console.error('AI内容报错:', jsonString, e);
                            }
                        }
                    }
                }

                // 将完整响应添加到消息列表
                this.messages.push({
                    role: 'assistant',
                    content: fullResponse
                });

                // 如果是错误响应，从对话历史中移除最后一条用户消息
                if (isError) {
                    this.conversationHistory.pop(); // 移除导致错误的用户消息
                } else {
                    // 不是错误响应才添加到对话历史
                    this.conversationHistory.push({
                        role: 'assistant',
                        content: fullResponse
                    });
                    
                    // 检查是否包含数学公式
                    const hasMathFormula = /\$|\^|\\frac|\\sqrt/.test(fullResponse);
                    
                    // 检查回答内容大小，超过1024KB或包含数学公式则不转语音
                    const contentSize = new Blob([fullResponse]).size;
                    if (contentSize <= 1024 * 1024 && !hasMathFormula) {
                        // 内容大小在1024KB以内且不包含数学公式，转换文字为语音
                        this.textToAudio(this.messages.length - 1);
                    }
                }
                this.streamingResponse = '';

            } catch (error) {
                console.error('Error:', error);
                this.messages.push({
                    role: 'assistant',
                    content: '抱歉，发生了错误，请稍后重试。'
                });
                // 发生错误时也需要移除最后一条用户消息
                this.conversationHistory.pop();
            } finally {
                this.isLoading = false;
                this.$nextTick(() => {
                    this.scrollToBottom();
                });
            }
        }
    },
    mounted() {
        this.init();
    }
});