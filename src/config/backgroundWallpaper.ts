import type { BackgroundWallpaperConfig } from "@/types/backgroundWallpaper";
import { profileConfig } from "./profileConfig";

export const backgroundWallpaper: BackgroundWallpaperConfig = {
	// 壁纸模式："banner" 横幅壁纸，"fullscreen" 全屏壁纸，"overlay" 覆盖透明，"none" 纯色背景无壁纸
	mode: "fullscreen",
	// 是否启用背景视频播放，配置后将在导航栏显示视频播放按钮
	// 批二下架主题自带背景视频（流萤 MP4，作者图床外链）；想恢复：改回 true 并放开下方 playerUrl
	playerEnable: false,
	/**
	 * 背景图片配置
	 * 图片路径支持三种格式：
	 * 1. public 目录（以 "/" 开头，不优化）："/assets/images/banner.avif"
	 * 2. src 目录（不以 "/" 开头，自动优化但会增加构建时间，推荐）："assets/images/banner.avif"
	 * 3. 远程 URL："https://example.com/banner.jpg"
	 * 注意：远程URL和public目录的图片不会被优化，请确保图片体积足够小以免影响加载速度
	 *
	 * 建议不要替换d1-d6，m1-m6这些默认示例图片，但你可以删除掉节省空间
	 * 因为以后可能会更换示例图片，导致你自定义的图片被覆盖
	 * 所以建议使用自己的图片的时候命名为其他名称，不要使用d1-d6，m1-m6这些名称
	 *
	 * 如果只使用一张图片或者使用随机图API，推荐直接使用字符串格式：
	 * desktop: "https://t.alcy.cc/pc",   // 随机图API
	 * desktop: "assets/images/DesktopWallpaper/d1.avif", // 单张图片
	 *
	 * mobile: "https://t.alcy.cc/mp", // 随机图API
	 * mobile: "assets/images/MobileWallpaper/m1.avif", // 单张图片
	 *
	 * 支持配置多张图片（数组），每次刷新页面随机显示一张：
	 * desktop: [
	 * "assets/images/DesktopWallpaper/d1.avif",
	 * "assets/images/DesktopWallpaper/d2.avif",
	 * ],
	 *
	 * mobile:[
	 *   "assets/images/MobileWallpaper/m1.avif",
	 *   "assets/images/MobileWallpaper/m2.avif",
	 * ],
	 */
	src: {
		// 桌面背景图片（支持单张或多张随机）
		// 批六起主组 = 通用池（四季常驻轮播）+ 季节池（desktopSeasonal，只在对应季节并入）
		// 批七起新增主题配对池（desktopThemePairs）：同景亮/暗双版占一个轮播位，
		// 按当前亮暗色主题只下载显示对应版本；配对成员不再出现在单张数组里
		desktop: [
			"assets/images/DesktopWallpaper/starry-main.jpg",
			"assets/images/DesktopWallpaper/galaxy-blue.jpg",
			"assets/images/DesktopWallpaper/starry-seeds.jpg",
		],
		// 移动背景图片（支持单张或多张随机）；garden-m6 批六按用户清单剔除
		mobile: [
			"assets/images/MobileWallpaper/starry-main.jpg",
			"assets/images/MobileWallpaper/galaxy-blue.jpg",
			"assets/images/MobileWallpaper/starry-seeds.jpg",
		],
		// 季节池（批六/批七）：只收季节特征极强的图（雪=冬、落瓣=春、柿子/落叶=秋…），
		// 客户端按访问月份把当季池并入轮播，其余季节的图躺在 <template> 里不会被下载；
		// 打标依据 = 生成提示词 + 目视核对；批六特型按生成脚本注释打标
		// （cd065-068/cm029-030 冬，cd069-070/cm031 春，cd071-073/cm032 秋，cd074/cm033-034 通用）
		// 批七：季节感极强的对成员移入 desktopThemePairs/mobileThemePairs 带 season 字段
		desktopSeasonal: {
			spring: [],
			summer: [],
			autumn: [],
			winter: [],
		},
		mobileSeasonal: {
			spring: [],
			summer: [],
			autumn: [],
			winter: [],
		},
		desktopThemePairs: [],
		mobileThemePairs: [],
		// 背景视频播放地址
		// 支持单个视频路径（字符串）或多个视频循环（数组，参考上面壁纸配置）
		// 支持远程视频URL，本地视频请放在 public/assets/videos/ 目录下
		// playerUrl: "/assets/videos/firefly.mp4",
		// 主题原配视频（作者图床）批二下架；换成自己的视频时放开并改地址，同时把 playerEnable 改回 true
		// playerUrl: "https://bed.twoleaf.cn/file/1785658612716_firefly.mp4",
	},
	// 备用壁纸组：主题原配流萤壁纸（批四恢复入库，d3-d6 / m3-m6 一并启用凑满 6+6）
	// 设置面板「壁纸风格」可在 主组(田园) / 这组(流萤) 间切换，默认田园；
	// 图片躺在 <template> 里，不切到流萤就不会下载，不影响默认加载速度
	altSrc: {
		desktop: [
			"assets/images/DesktopWallpaper/d1.avif",
			"assets/images/DesktopWallpaper/d2.avif",
			"assets/images/DesktopWallpaper/d3.avif",
			"assets/images/DesktopWallpaper/d4.avif",
			"assets/images/DesktopWallpaper/d5.avif",
			"assets/images/DesktopWallpaper/d6.avif",
		],
		mobile: [
			"assets/images/MobileWallpaper/m1.avif",
			"assets/images/MobileWallpaper/m2.avif",
			"assets/images/MobileWallpaper/m3.avif",
			"assets/images/MobileWallpaper/m4.avif",
			"assets/images/MobileWallpaper/m5.avif",
			"assets/images/MobileWallpaper/m6.avif",
		],
	},
	// 横幅壁纸和全屏壁纸共享配置
	common: {
		// 壁纸遮罩暗度，让横幅文字显示更清晰，0-1之间，值越大越暗
		dimOpacity: 0.28,
		// 多视频播放模式："order" 顺序循环，"random" 随机切换（仅当 playerUrl 为数组时生效）
		playerMode: "random",
		// 主页横幅文字
		homeText: {
			// 是否启用主页横幅文字
			enable: true,
			// 主页横幅主标题
			title: "种星记",
			// 主页横幅主标题字体大小
			titleSize: "3rem",
			// 主页横幅副标题（打字机文案池）
			// 风格基调：「地里又冒了点新东西」——田园比喻 + 随手记录的口气，
			// 可爱但不作：短句、无感叹号、不堆网络梗；农活/写字两块穿插排列
			// 避免「想怎样就怎样」的任性口气：原「想种什么种什么」已换成「留一垄给意外」
			subtitle: [
				"今晚的星星又多了一颗",
				"今天也种下了一颗",
				"慢慢长，不着急",
				"暗的那颗，还没到时候",
				"攒够了就是一片星空",
				"又亮了一小格",
				"写下来的都算数",
				"星星在土里睡懒觉",
				"这颗有点歪，也留着",
				"睡前数了数，多了三颗",
				"有些星，自己会亮",
				"今天没种，看看月亮",
				"零星几颗，也很好",
				"长成什么样，之后再说",
			],
			// 主页横幅副标题字体大小
			subtitleSize: "1.5rem",
			typewriter: {
				// 是否启用打字机效果
				// 打字机开启 → 循环显示所有副标题
				// 打字机关闭 → 每次刷新随机显示一条副标题
				enable: true,
				// 打字速度（毫秒/字）：中文手打的从容节奏，不追求慢到焦心
				speed: 150,
				// 删除速度（毫秒/字）：比打字略快，是回格的直觉
				deleteSpeed: 80,
				// 完全显示后的暂停时间（毫秒）：留足读完一句再回味一下的工夫
				pauseTime: 4000,
			},
			// 是否显示标题下方的链接图标
			linksEnable: true,
			// 首页横幅标题下方的链接图标（可选，支持 showName 显示文字）
			// 单一数据源：与侧栏身份卡、导航「链接」下拉共用 profileConfig.links ——
			// 加/改社交入口只需改 profileConfig.ts 的 links 数组，三处自动同步
			links: profileConfig.links,
		},
		// 壁纸轮播配置，横幅壁纸和全屏壁纸共享，仅在配置多张图片时生效
		carousel: {
			// 是否启用壁纸轮播；关闭时保持每次刷新随机显示一张
			// 批四打开：轮播默认转起来，访客侧菜单也能随时开关
			enable: true,
			// 轮播切换间隔（毫秒）
			interval: 8000,
			// 过渡效果: 'fade' 渐变 | 'zoom' 缩放 | 'slide' 滑动 | 'kenburns' 旋转木马
			transitionEffect: "fade",
		},
		// 水波纹动画效果配置，开启会影响页面性能，增加内存占用，请根据自己的喜好开启
		waves: {
			enable: {
				// 桌面端是否启用水波纹动画效果
				desktop: true,
				// 移动端是否启用水波纹动画效果
				mobile: true,
			},
		},
		// 渐变过渡效果配置，当水波纹关闭时自动启用，提供壁纸底部到背景色的平滑过渡
		gradient: {
			enable: {
				// 桌面端是否启用渐变过渡
				desktop: true,
				// 移动端是否启用渐变过渡
				mobile: true,
			},
			// 渐变高度
			height: "10%",
		},
	},
	// Banner模式特有配置
	banner: {
		// 图片位置
		// 支持所有CSS object-position值，如: 'top', 'center', 'bottom', 'left top', 'right bottom', '25% 75%', '10px 20px'..
		// 如果不知道怎么配置百分百之类的配置，推荐直接使用：'center'居中，'top'顶部居中，'bottom' 底部居中，'left'左侧居中，'right'右侧居中
		position: "0% 20%",
		// 文章横幅信息："description" 显示描述，"meta" 显示日期、字数和阅读时长
		postInfo: {
			mode: "description",
		},
		// 导航栏配置
		navbar: {
			// 导航栏透明模式："semi" 半透明，"semifull" 动态透明，"none" 纯色不透明
			transparentMode: "semifull",
			// 毛玻璃模糊度，0 即关闭导航栏的毛玻璃
			// 注意：导航栏子菜单与浮动面板始终保留毛玻璃，模糊度跟随此项但有最小值
			blur: 12,
		},
	},
	// 覆盖透明覆盖模式特有配置
	overlay: {
		// 层级，确保壁纸在背景层
		zIndex: -1,
		// 壁纸透明度
		opacity: 0.67,
		// 背景模糊度
		blur: 3.5,
		// 卡片透明度，0-1之间，值越小越透明
		cardOpacity: 0.79,
	},
	// 全屏壁纸模式特有配置
	// 壁纸模糊度(blur)、卡片透明度(cardOpacity)、层级(zIndex) 复用上方 overlay 模式的配置；
	// 背景透明度(opacity)不适用（全屏壁纸不透明）；导航栏透明模式由 fullscreen.navbar.transparentMode 控制，脱离 banner 的 navbar 配置
	fullscreen: {
		// 布局模式："classic" 经典文档流全屏壁纸，"hero" 固定全屏首屏壁纸
		layout: "hero",
		// 图片位置
		position: "center",
		// 全屏壁纸模式的导航栏配置
		navbar: {
			// 导航栏透明模式："semi" 半透明，"semifull" 动态透明（仅首页顶部透明、下滑玻璃化；非首页均跟卡片半透明）
			transparentMode: "semifull",
			// 导航栏毛玻璃模糊度，0 即关闭（玻璃态生效）
			blur: 12,
		},
		// 首页下滑时壁纸模糊渐变开关（从 0 渐变为 overlay.blur 的最大模糊）
		// 关闭后该设备上全屏壁纸保持清晰（首页与非首页都不模糊），设置面板的模糊度滑块也会隐藏
		blurRamp: {
			enable: {
				// 桌面端是否启用模糊渐变
				desktop: true,
				// 移动端是否启用模糊渐变
				mobile: true,
			},
		},
	},
};
