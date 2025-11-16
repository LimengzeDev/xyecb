(function($) {
    // 动态加载CSS文件
    function loadCSS() {
        // 获取当前脚本的路径
        const scripts = document.getElementsByTagName('script');
        const currentScript = scripts[scripts.length - 1];
        const scriptPath = currentScript.src;
        const cssPath = scriptPath.replace('.js', '.css');

        // 创建link元素加载CSS
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = cssPath;
        document.head.appendChild(link);
    }

    // 在初始化时加载CSS
    loadCSS();
    
    // 跟踪初始化状态
    let isInitialized = false;

    // 创建并添加浮动GIF元素
    function createFloatingGif(options) {
        const floatingGif = `
            <div class="floating-gif" id="floatingGif">
            </div>
        `;
        $('body').append(floatingGif);
        
        // 应用自定义样式
        const $floatingGif = $('#floatingGif');
        $floatingGif.css({
            'width': options.width || '110px',
            'height': options.height || '82px',
            'background': `url(${options.imageUrl}) no-repeat center`,
            'background-size': 'contain'
        });
    }

    // 初始化浮动GIF功能
    function initFloatingGif(options) {
        const $floatingGif = $('#floatingGif');
        let isDragging = false;
        let startTime = 0;
        let lastTouch = { x: 0, y: 0 };
        const CLICK_THRESHOLD = 500;
        const STORAGE_KEY = 'floatingGifPosition';

        // 从localStorage获取保存的位置
        function getSavedPosition() {
            const savedPosition = localStorage.getItem(STORAGE_KEY);
            if (savedPosition) {
                try {
                    return JSON.parse(savedPosition);
                } catch (e) {
                    console.error('解析保存的位置数据失败', e);
                }
            }
            return null;
        }

        // 保存位置到localStorage
        function savePosition(x, y) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ x, y }));
            } catch (e) {
                console.error('保存位置数据失败', e);
            }
        }

        // 设置元素位置
        function setPosition(x, y) {
            const windowWidth = $(window).width();
            const windowHeight = $(window).height();
            const gifWidth = $floatingGif.width();
            const gifHeight = $floatingGif.height();

            x = Math.max(0, Math.min(x, windowWidth - gifWidth));
            y = Math.max(0, Math.min(y, windowHeight - gifHeight));

            $floatingGif.css({
                left: x + 'px',
                bottom: y + 'px'
            });
            
            // 保存新位置
            savePosition(x, y);
        }

        // 触摸开始
        $floatingGif.on('touchstart', function(e) {
            e.preventDefault();
            const touch = e.originalEvent.touches[0];
            startTime = Date.now();
            isDragging = false;

            const windowHeight = $(window).height();
            const gifOffset = $floatingGif.offset();
            const currentBottom = windowHeight - gifOffset.top - $floatingGif.height();
            
            lastTouch = {
                x: touch.pageX - gifOffset.left,
                y: touch.pageY + currentBottom,
                startX: touch.pageX,  // 记录起始点
                startY: touch.pageY   // 记录起始点
            };

            $floatingGif.addClass('dragging');
        });

        // 触摸移动
        $floatingGif.on('touchmove', function(e) {
            requestAnimationFrame(() => {
                if (!isDragging) return;
                
                const touch = e.originalEvent.touches[0];
                const windowHeight = $(window).height();
                
                const newX = touch.pageX - lastTouch.x;
                const newBottom = windowHeight - touch.pageY + (lastTouch.y - windowHeight);
                
                setPosition(newX, newBottom);
            });
            
            isDragging = true;
            e.preventDefault();
        });


        // 触摸结束
        $floatingGif.on('touchend', function(e) {
            e.preventDefault();
            $floatingGif.removeClass('dragging');

            const touchDuration = Date.now() - startTime;
            const touch = e.originalEvent.changedTouches[0];
            
            // 计算移动距离
            const moveDistance = Math.sqrt(
                Math.pow(touch.pageX - lastTouch.startX, 2) + 
                Math.pow(touch.pageY - lastTouch.startY, 2)
            );

            // 如果移动距离小于10像素且触摸时间小于200ms,则认为是点击
            if (!isDragging && moveDistance < 10 && touchDuration < CLICK_THRESHOLD) {
                // 使用延时确保点击事件正确触发
                setTimeout(() => {
                    try {
                        plus.webview.open(options.targetUrl);
                    } catch (error) {
                        console.error('打开页面失败:', error);
                    }
                }, 50);
            } else if (isDragging) {
                const currentLeft = parseInt($floatingGif.css('left'));
                const currentBottom = parseInt($floatingGif.css('bottom'));
                savePosition(currentLeft, currentBottom);
            }
        });

        // 窗口大小改变时调整位置
        $(window).on('resize', function() {
            const currentLeft = parseInt($floatingGif.css('left'));
            const currentBottom = parseInt($floatingGif.css('bottom'));
            setPosition(currentLeft, currentBottom);
        });

        // 防止页面滚动
        document.addEventListener('touchmove', function(e) {
            if (isDragging) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    // 默认配置
    const defaultOptions = {
        targetUrl: '../aichat.html',
        initialX: 40,
        initialY: 110,
        imageUrl: '../images/ai/floater.png',
        width: '110px',
        height: '82px',
    };

    // 提供配置接口
    window.FloatingGif = {
        // 初始化函数，允许自定义配置
        init: function(options = {}) {
            if(localStorage.getItem("AI")!="true") {
                $('#floatingGif').remove();
                return;
            }
            
            // 如果已经初始化，先移除现有元素
            if(isInitialized) {
                $('#floatingGif').remove();
            }
            
            const settings = $.extend({}, defaultOptions, options);

            // 创建元素
            createFloatingGif(settings);

            // 应用配置
            const $floatingGif = $('#floatingGif');
            
            // 从localStorage获取保存的位置
            const STORAGE_KEY = 'floatingGifPosition';
            const savedPosition = localStorage.getItem(STORAGE_KEY);
            let initialX = settings.initialX;
            let initialY = settings.initialY;
            
            if (savedPosition) {
                try {
                    const position = JSON.parse(savedPosition);
                    initialX = position.x;
                    initialY = position.y;
                } catch (e) {
                    console.error('解析保存的位置数据失败', e);
                }
            }
            
            $floatingGif.css({
                left: initialX + 'px',
                bottom: initialY + 'px'
            });

            // 初始化功能
            initFloatingGif(settings);
            
            // 标记为已初始化
            isInitialized = true;
        }
    };
    
    // 在DOM准备好后自动初始化
    $(function() {
        // 自动初始化，使用默认配置
        setTimeout(function(){
            if(!isInitialized) {
                window.FloatingGif.init();
            }
        },500)
        
    });
})(jQuery);
