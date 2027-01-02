/**
 * 顶部导航栏组件（原生 ES Module）
 *
 * 功能：
 * - 三栏桌面布局：品牌 Logo + 徽标 / 五个分组下拉菜单 + Pricing / 深色切换 + 登录按钮
 * - 下拉菜单：悬停延时关闭、点击切换、方向键导航、Escape 关闭、模糊缩放过渡动画
 * - 滚动感知：向下滚动超过阈值后自动收缩为圆角毛玻璃胶囊条
 * - 响应式：窄屏切换为移动端顶栏与可展开的分组菜单抽屉
 *
 * 纯原生实现，零外部网络请求，所有图标均为内联 SVG。
 */

const MOON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 7C10 10.866 13.134 14 17 14C18.9584 14 20.729 13.1957 21.9995 11.8995C22 11.933 22 11.9665 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C12.0335 2 12.067 2 12.1005 2.00049C10.8043 3.27098 10 5.04157 10 7ZM4 12C4 16.4183 7.58172 20 12 20C15.0583 20 17.7158 18.2839 19.062 15.7621C18.3945 15.9187 17.7035 16 17 16C12.0294 16 8 11.9706 8 7C8 6.29648 8.08133 5.60547 8.2379 4.938C5.71611 6.28423 4 8.9417 4 12Z"></path></svg>';

const SUN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12Zm0-2a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM11 1h2v3h-2V1Zm0 19h2v3h-2v-3ZM3.515 4.929l1.414-1.414L7.05 5.636 5.636 7.05 3.515 4.93ZM16.95 18.364l1.414-1.414 2.121 2.121-1.414 1.414-2.121-2.121ZM1 11h3v2H1v-2Zm19 0h3v2h-3v-2ZM5.636 16.95l1.414 1.414-2.121 2.121-1.414-1.414 2.121-2.121ZM18.364 4.636l1.414 1.414-2.121 2.121-1.414-1.414 2.121-2.121Z"/></svg>';

const CHEVRON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9999 13.1714L16.9497 8.22168L18.3639 9.63589L11.9999 15.9999L5.63599 9.63589L7.0502 8.22168L11.9999 13.1714Z"></path></svg>';

const MENU_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>';

const CLOSE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

function logoSvg() {
  return (
    '<svg class="pc-nav-logo" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 128 128" aria-hidden="true">' +
    '<g class="pc-nav-logo-ink">' +
    '<circle cx="64" cy="88" r="49" fill="#16181d" fill-opacity="0.10"/>' +
    '<circle cx="64" cy="77" r="50" fill="#16181d" fill-opacity="0.20"/>' +
    '<circle cx="64" cy="56" r="51" fill="#16181d"/>' +
    '</g>' +
    '<g class="pc-nav-logo-silver">' +
    '<circle cx="64" cy="88" r="49" fill="#f4efe3" fill-opacity="0.14"/>' +
    '<circle cx="64" cy="77" r="50" fill="#f4efe3" fill-opacity="0.24"/>' +
    '<circle cx="64" cy="56" r="51" fill="#f4efe3"/>' +
    '</g>' +
    '</svg>'
  );
}

const MENU_GROUPS = [
  {
    "key": "image",
    "label": "Image",
    "items": [
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M20 3C20.5523 3 21 3.44772 21 4V5.757L19 7.757V5H5V13.1L9 9.1005L13.328 13.429L11.9132 14.8422L9 11.9289L5 15.928V19H15.533L16.2414 19.0012L17.57 17.671L18.8995 19H19V16.242L21 14.242V20C21 20.5523 20.5523 21 20 21H4C3.45 21 3 20.55 3 20V4C3 3.44772 3.44772 3 4 3H20ZM21.7782 7.80761L23.1924 9.22183L15.4142 17L13.9979 16.9979L14 15.5858L21.7782 7.80761ZM15.5 7C16.3284 7 17 7.67157 17 8.5C17 9.32843 16.3284 10 15.5 10C14.6716 10 14 9.32843 14 8.5C14 7.67157 14.6716 7 15.5 7Z\"></path></svg>",
        "title": "AI image studio",
        "desc": "Edit photos, generate from text and restyle images in one editor.",
        "href": "#heroRoot"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM7 12H9C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12H17C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12Z\"></path></svg>",
        "title": "AI Hairstyle Changer",
        "desc": "Preview a new cut, bangs or hair color on your own portrait.",
        "href": "#heroRoot"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M17.5858 5H14V3H21V10H19V6.41421L14.7071 10.7071L13.2929 9.29289L17.5858 5ZM3 14H5V17.5858L9.29289 13.2929L10.7071 14.7071L6.41421 19H10V21H3V14Z\"></path></svg>",
        "title": "AI Image Extender",
        "desc": "Extend a photo into a wider frame, like 16:9.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12.998 20H18.998V16H14.998V14H18.998V6H16.998V11L12.998 9.4V20ZM10.998 20V9.4L6.99805 11V6H4.99805V20H10.998ZM6.99805 4V3H16.998V4H19.998C20.5503 4 20.998 4.44772 20.998 5V21C20.998 21.5523 20.5503 22 19.998 22H3.99805C3.44576 22 2.99805 21.5523 2.99805 21V5C2.99805 4.44772 3.44576 4 3.99805 4H6.99805ZM11.998 8L15.498 5H8.49805L11.998 8Z\"></path></svg>",
        "title": "AI Clothes Changer",
        "desc": "Preview a new outfit on your own photo.",
        "href": "#heroRoot"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M15.1986 9.94447C14.7649 9.5337 14.4859 8.98613 14.4085 8.39384L14.0056 5.31138L11.275 6.79724C10.7503 7.08274 10.1433 7.17888 9.55608 7.06948L6.49998 6.50015L7.06931 9.55625C7.17871 10.1435 7.08257 10.7505 6.79707 11.2751L5.31121 14.0057L8.39367 14.4086C8.98596 14.4861 9.53353 14.7651 9.94431 15.1987L12.0821 17.4557L13.4178 14.6486C13.6745 14.1092 14.109 13.6747 14.6484 13.418L17.4555 12.0823L15.1986 9.94447ZM15.2238 15.5079L13.0111 20.1581C12.8687 20.4573 12.5107 20.5844 12.2115 20.442C12.1448 20.4103 12.0845 20.3665 12.0337 20.3129L8.49229 16.5741C8.39749 16.474 8.27113 16.4096 8.13445 16.3918L3.02816 15.7243C2.69958 15.6814 2.46804 15.3802 2.51099 15.0516C2.52056 14.9784 2.54359 14.9075 2.5789 14.8426L5.04031 10.3192C5.1062 10.1981 5.12839 10.058 5.10314 9.92253L4.16 4.85991C4.09931 4.53414 4.3142 4.22086 4.63997 4.16017C4.7126 4.14664 4.78711 4.14664 4.85974 4.16017L9.92237 5.10331C10.0579 5.12855 10.198 5.10637 10.319 5.04048L14.8424 2.57907C15.1335 2.42068 15.4979 2.52825 15.6562 2.81931C15.6916 2.88421 15.7146 2.95507 15.7241 3.02833L16.3916 8.13462C16.4095 8.2713 16.4739 8.39766 16.5739 8.49245L20.3127 12.0338C20.5533 12.2617 20.5636 12.6415 20.3357 12.8821C20.2849 12.9357 20.2246 12.9795 20.1579 13.0112L15.5078 15.224C15.3833 15.2832 15.283 15.3835 15.2238 15.5079ZM16.0206 17.435L17.4348 16.0208L21.6775 20.2634L20.2633 21.6776L16.0206 17.435Z\"></path></svg>",
        "title": "AI Tattoo Generator",
        "desc": "Preview a tattoo idea on a photo of your skin.",
        "href": "#heroRoot"
      }
    ],
    "footerLeft": {
      "text": "Image studio",
      "href": "#heroRoot"
    },
    "footerRight": {
      "text": "Free tools",
      "href": "#faqs"
    }
  },
  {
    "key": "video",
    "label": "Video",
    "items": [
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M3 3.9934C3 3.44476 3.44495 3 3.9934 3H20.0066C20.5552 3 21 3.44495 21 3.9934V20.0066C21 20.5552 20.5551 21 20.0066 21H3.9934C3.44476 21 3 20.5551 3 20.0066V3.9934ZM5 5V19H19V5H5ZM10.6219 8.41459L15.5008 11.6672C15.6846 11.7897 15.7343 12.0381 15.6117 12.2219C15.5824 12.2658 15.5447 12.3035 15.5008 12.3328L10.6219 15.5854C10.4381 15.708 10.1897 15.6583 10.0672 15.4745C10.0234 15.4088 10 15.3316 10 15.2526V8.74741C10 8.52649 10.1791 8.34741 10.4 8.34741C10.479 8.34741 10.5562 8.37078 10.6219 8.41459Z\"></path></svg>",
        "title": "AI video studio",
        "desc": "Generate, edit, restyle and upscale video with clear per-second pricing.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M2 3.9934C2 3.44476 2.45531 3 2.9918 3H21.0082C21.556 3 22 3.44495 22 3.9934V20.0066C22 20.5552 21.5447 21 21.0082 21H2.9918C2.44405 21 2 20.5551 2 20.0066V3.9934ZM8 5V19H16V5H8ZM4 5V7H6V5H4ZM18 5V7H20V5H18ZM4 9V11H6V9H4ZM18 9V11H20V9H18ZM4 13V15H6V13H4ZM18 13V15H20V13H18ZM4 17V19H6V17H4ZM18 17V19H20V17H18Z\"></path></svg>",
        "title": "Video Editor",
        "desc": "Change the content, lighting or mood of a short clip from a text instruction.",
        "href": "#peaksSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2C17.5222 2 22 5.97778 22 10.8889C22 13.9556 19.5111 16.4444 16.4444 16.4444H14.4778C13.5556 16.4444 12.8111 17.1889 12.8111 18.1111C12.8111 18.5333 12.9778 18.9222 13.2333 19.2111C13.5 19.5111 13.6667 19.9 13.6667 20.3333C13.6667 21.2556 12.9 22 12 22C6.47778 22 2 17.5222 2 12C2 6.47778 6.47778 2 12 2ZM10.8111 18.1111C10.8111 16.0843 12.451 14.4444 14.4778 14.4444H16.4444C18.4065 14.4444 20 12.851 20 10.8889C20 7.1392 16.4677 4 12 4C7.58235 4 4 7.58235 4 12C4 16.19 7.2226 19.6285 11.324 19.9718C10.9948 19.4168 10.8111 18.7761 10.8111 18.1111ZM7.5 12C6.67157 12 6 11.3284 6 10.5C6 9.67157 6.67157 9 7.5 9C8.32843 9 9 9.67157 9 10.5C9 11.3284 8.32843 12 7.5 12ZM16.5 12C15.6716 12 15 11.3284 15 10.5C15 9.67157 15.6716 9 16.5 9C17.3284 9 18 9.67157 18 10.5C18 11.3284 17.3284 12 16.5 12ZM12 9C11.1716 9 10.5 8.32843 10.5 7.5C10.5 6.67157 11.1716 6 12 6C12.8284 6 13.5 6.67157 13.5 7.5C13.5 8.32843 12.8284 9 12 9Z\"></path></svg>",
        "title": "Video Restyle",
        "desc": "Repaint footage in a new style, from watercolor to film looks.",
        "href": "#tideSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M4 5V19H20V5H4ZM3 3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3ZM7.5 11.25H9.5V9H11V15H9.5V12.75H7.5V15H6V9H7.5V11.25ZM14.5 10.5V13.5H16C16.2761 13.5 16.5 13.2761 16.5 13V11C16.5 10.7239 16.2761 10.5 16 10.5H14.5ZM13 9H16C17.1046 9 18 9.89543 18 11V13C18 14.1046 17.1046 15 16 15H13V9Z\"></path></svg>",
        "title": "Video Upscaler",
        "desc": "Enlarge a short video by 2x or 4x and enhance fine detail.",
        "href": "#islandsSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M7.61713 8.71233L10.8222 6.38373C11.174 6.12735 11.6087 5.98543 12.065 6.0008C13.1764 6.02813 14.1524 6.75668 14.4919 7.82036C14.6782 8.40431 14.8481 8.79836 15.0017 9.0025C15.914 10.2155 17.3655 11 19.0002 11V13C16.8255 13 14.8825 12.0083 13.5986 10.4526L12.901 14.4085L14.9621 16.138L17.1853 22.246L15.3059 22.93L13.266 17.3256L9.87576 14.4808C9.32821 14.0382 9.03139 13.3192 9.16231 12.5767L9.67091 9.6923L8.99407 10.1841L6.86706 13.1116L5.24902 11.9361L7.60016 8.7L7.61713 8.71233ZM13.5002 5.5C12.3956 5.5 11.5002 4.60457 11.5002 3.5C11.5002 2.39543 12.3956 1.5 13.5002 1.5C14.6047 1.5 15.5002 2.39543 15.5002 3.5C15.5002 4.60457 14.6047 5.5 13.5002 5.5ZM10.5286 18.6813L7.31465 22.5116L5.78257 21.226L8.75774 17.6803L9.50426 15.5L11.2954 17L10.5286 18.6813Z\"></path></svg>",
        "title": "Motion Transfer",
        "desc": "Make a portrait follow the motion and gestures of a reference clip.",
        "href": "#harborSection"
      }
    ],
    "footerLeft": {
      "text": "Video studio",
      "href": "#models"
    },
    "footerRight": {
      "text": "HappyWan",
      "href": "#models"
    }
  },
  {
    "key": "avatar",
    "label": "Avatar",
    "items": [
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M1 22C1 17.5817 4.58172 14 9 14C13.4183 14 17 17.5817 17 22H15C15 18.6863 12.3137 16 9 16C5.68629 16 3 18.6863 3 22H1ZM9 13C5.685 13 3 10.315 3 7.00002C3 3.68502 5.685 1.00002 9 1.00002C12.315 1.00002 15 3.68502 15 7.00002C15 10.315 12.315 13 9 13ZM9 11C11.21 11 13 9.21002 13 7.00002C13 4.79002 11.21 3.00002 9 3.00002C6.79 3.00002 5 4.79002 5 7.00002C5 9.21002 6.79 11 9 11ZM21.5476 0.783569C22.4773 2.65651 23 4.76723 23 7.00002C23 9.23281 22.4773 11.3435 21.5476 13.2165L19.9027 12.0201C20.6071 10.4928 21 8.79231 21 7.00002C21 5.20772 20.6071 3.5072 19.9027 1.9799L21.5476 0.783569ZM18.2463 3.18451C18.732 4.36026 19 5.64884 19 7.00002C19 8.35119 18.732 9.63977 18.2463 10.8155L16.5694 9.59595C16.8485 8.78194 17 7.90867 17 7.00002C17 6.09136 16.8485 5.21809 16.5694 4.40408L18.2463 3.18451Z\"></path></svg>",
        "title": "AI avatar studio",
        "desc": "Make a photo talk or sync an existing video to a new audio track.",
        "href": "#heroRoot"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M1 22C1 17.5817 4.58172 14 9 14C13.4183 14 17 17.5817 17 22H15C15 18.6863 12.3137 16 9 16C5.68629 16 3 18.6863 3 22H1ZM9 13C5.685 13 3 10.315 3 7.00002C3 3.68502 5.685 1.00002 9 1.00002C12.315 1.00002 15 3.68502 15 7.00002C15 10.315 12.315 13 9 13ZM9 11C11.21 11 13 9.21002 13 7.00002C13 4.79002 11.21 3.00002 9 3.00002C6.79 3.00002 5 4.79002 5 7.00002C5 9.21002 6.79 11 9 11ZM21.5476 0.783569C22.4773 2.65651 23 4.76723 23 7.00002C23 9.23281 22.4773 11.3435 21.5476 13.2165L19.9027 12.0201C20.6071 10.4928 21 8.79231 21 7.00002C21 5.20772 20.6071 3.5072 19.9027 1.9799L21.5476 0.783569ZM18.2463 3.18451C18.732 4.36026 19 5.64884 19 7.00002C19 8.35119 18.732 9.63977 18.2463 10.8155L16.5694 9.59595C16.8485 8.78194 17 7.90867 17 7.00002C17 6.09136 16.8485 5.21809 16.5694 4.40408L18.2463 3.18451Z\"></path></svg>",
        "title": "Talking Avatar",
        "desc": "Animate a portrait photo with a short voice recording to make it speak.",
        "href": "#peaksSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.9998 3C10.3429 3 8.99976 4.34315 8.99976 6V10C8.99976 11.6569 10.3429 13 11.9998 13C13.6566 13 14.9998 11.6569 14.9998 10V6C14.9998 4.34315 13.6566 3 11.9998 3ZM11.9998 1C14.7612 1 16.9998 3.23858 16.9998 6V10C16.9998 12.7614 14.7612 15 11.9998 15C9.23833 15 6.99976 12.7614 6.99976 10V6C6.99976 3.23858 9.23833 1 11.9998 1ZM3.05469 11H5.07065C5.55588 14.3923 8.47329 17 11.9998 17C15.5262 17 18.4436 14.3923 18.9289 11H20.9448C20.4837 15.1716 17.1714 18.4839 12.9998 18.9451V23H10.9998V18.9451C6.82814 18.4839 3.51584 15.1716 3.05469 11Z\"></path></svg>",
        "title": "Lip Sync",
        "desc": "Re-time the lip movement of an existing video to match new audio.",
        "href": "#crossingSection"
      }
    ],
    "footerLeft": {
      "text": "Avatar studio",
      "href": "#heroRoot"
    },
    "footerRight": null
  },
  {
    "key": "audio",
    "label": "Audio",
    "items": [
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.60282 10.0001L10 7.22056V16.7796L6.60282 14.0001H3V10.0001H6.60282ZM2 16.0001H5.88889L11.1834 20.3319C11.2727 20.405 11.3846 20.4449 11.5 20.4449C11.7761 20.4449 12 20.2211 12 19.9449V4.05519C12 3.93977 11.9601 3.8279 11.887 3.73857C11.7121 3.52485 11.3971 3.49335 11.1834 3.66821L5.88889 8.00007H2C1.44772 8.00007 1 8.44778 1 9.00007V15.0001C1 15.5524 1.44772 16.0001 2 16.0001ZM23 12C23 15.292 21.5539 18.2463 19.2622 20.2622L17.8445 18.8444C19.7758 17.1937 21 14.7398 21 12C21 9.26016 19.7758 6.80629 17.8445 5.15557L19.2622 3.73779C21.5539 5.75368 23 8.70795 23 12ZM18 12C18 10.0883 17.106 8.38548 15.7133 7.28673L14.2842 8.71584C15.3213 9.43855 16 10.64 16 12C16 13.36 15.3213 14.5614 14.2842 15.2841L15.7133 16.7132C17.106 15.6145 18 13.9116 18 12Z\"></path></svg>",
        "title": "AI audio studio",
        "desc": "Generate voiceovers, original music and custom sound effects from text.",
        "href": "#heroRoot"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.9998 3C10.3429 3 8.99976 4.34315 8.99976 6V10C8.99976 11.6569 10.3429 13 11.9998 13C13.6566 13 14.9998 11.6569 14.9998 10V6C14.9998 4.34315 13.6566 3 11.9998 3ZM11.9998 1C14.7612 1 16.9998 3.23858 16.9998 6V10C16.9998 12.7614 14.7612 15 11.9998 15C9.23833 15 6.99976 12.7614 6.99976 10V6C6.99976 3.23858 9.23833 1 11.9998 1ZM3.05469 11H5.07065C5.55588 14.3923 8.47329 17 11.9998 17C15.5262 17 18.4436 14.3923 18.9289 11H20.9448C20.4837 15.1716 17.1714 18.4839 12.9998 18.9451V23H10.9998V18.9451C6.82814 18.4839 3.51584 15.1716 3.05469 11Z\"></path></svg>",
        "title": "Voice Generator",
        "desc": "Convert text to speech with 12 previewable voices and two models.",
        "href": "#harborSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M20 3V17C20 19.2091 18.2091 21 16 21C13.7909 21 12 19.2091 12 17C12 14.7909 13.7909 13 16 13C16.7286 13 17.4117 13.1948 18 13.5351V5H9V17C9 19.2091 7.20914 21 5 21C2.79086 21 1 19.2091 1 17C1 14.7909 2.79086 13 5 13C5.72857 13 6.41165 13.1948 7 13.5351V3H20ZM5 19C6.10457 19 7 18.1046 7 17C7 15.8954 6.10457 15 5 15C3.89543 15 3 15.8954 3 17C3 18.1046 3.89543 19 5 19ZM16 19C17.1046 19 18 18.1046 18 17C18 15.8954 17.1046 15 16 15C14.8954 15 14 15.8954 14 17C14 18.1046 14.8954 19 16 19Z\"></path></svg>",
        "title": "Music Generator",
        "desc": "Create original music from a text description, with an instrumental option.",
        "href": "#cloudsSection"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.60282 10.0001L10 7.22056V16.7796L6.60282 14.0001H3V10.0001H6.60282ZM2 16.0001H5.88889L11.1834 20.3319C11.2727 20.405 11.3846 20.4449 11.5 20.4449C11.7761 20.4449 12 20.2211 12 19.9449V4.05519C12 3.93977 11.9601 3.8279 11.887 3.73857C11.7121 3.52485 11.3971 3.49335 11.1834 3.66821L5.88889 8.00007H2C1.44772 8.00007 1 8.44778 1 9.00007V15.0001C1 15.5524 1.44772 16.0001 2 16.0001ZM23 12C23 15.292 21.5539 18.2463 19.2622 20.2622L17.8445 18.8444C19.7758 17.1937 21 14.7398 21 12C21 9.26016 19.7758 6.80629 17.8445 5.15557L19.2622 3.73779C21.5539 5.75368 23 8.70795 23 12ZM18 12C18 10.0883 17.106 8.38548 15.7133 7.28673L14.2842 8.71584C15.3213 9.43855 16 10.64 16 12C16 13.36 15.3213 14.5614 14.2842 15.2841L15.7133 16.7132C17.106 15.6145 18 13.9116 18 12Z\"></path></svg>",
        "title": "Sound Effects",
        "desc": "Create custom sound effects from a short description, with loop support.",
        "href": "#faqs"
      }
    ],
    "footerLeft": {
      "text": "Audio studio",
      "href": "#heroRoot"
    },
    "footerRight": {
      "text": "Suno V6.1",
      "href": "#models"
    }
  },
  {
    "key": "models",
    "label": "Models",
    "items": [
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6 18H18V6H6V18ZM14 20H10V22H8V20H5C4.44772 20 4 19.5523 4 19V16H2V14H4V10H2V8H4V5C4 4.44772 4.44772 4 5 4H8V2H10V4H14V2H16V4H19C19.5523 4 20 4.44772 20 5V8H22V10H20V14H22V16H20V19C20 19.5523 19.5523 20 19 20H16V22H14V20ZM8 8H16V16H8V8Z\"></path></svg>",
        "title": "HappyWan",
        "desc": "Alibaba HappyWan and HappyWan Prime for native-audio video up to 4K.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6 18H18V6H6V18ZM14 20H10V22H8V20H5C4.44772 20 4 19.5523 4 19V16H2V14H4V10H2V8H4V5C4 4.44772 4.44772 4 5 4H8V2H10V4H14V2H16V4H19C19.5523 4 20 4.44772 20 5V8H22V10H20V14H22V16H20V19C20 19.5523 19.5523 20 19 20H16V22H14V20ZM8 8H16V16H8V8Z\"></path></svg>",
        "title": "Nano Banana",
        "desc": "Google Nano Banana 3 for consistent multi-image editing up to 8K.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6 18H18V6H6V18ZM14 20H10V22H8V20H5C4.44772 20 4 19.5523 4 19V16H2V14H4V10H2V8H4V5C4 4.44772 4.44772 4 5 4H8V2H10V4H14V2H16V4H19C19.5523 4 20 4.44772 20 5V8H22V10H20V14H22V16H20V19C20 19.5523 19.5523 20 19 20H16V22H14V20ZM8 8H16V16H8V8Z\"></path></svg>",
        "title": "GPT Image 2.6",
        "desc": "OpenAI GPT Image 2.6 Flare, Sunburst and Economy for typography and complex layouts.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6 18H18V6H6V18ZM14 20H10V22H8V20H5C4.44772 20 4 19.5523 4 19V16H2V14H4V10H2V8H4V5C4 4.44772 4.44772 4 5 4H8V2H10V4H14V2H16V4H19C19.5523 4 20 4.44772 20 5V8H22V10H20V14H22V16H20V19C20 19.5523 19.5523 20 19 20H16V22H14V20ZM8 8H16V16H8V8Z\"></path></svg>",
        "title": "Kling 4.5",
        "desc": "Kling 4.5 Preview generation, Omni Restyle and Motion Control in one family.",
        "href": "#models"
      },
      {
        "iconSvg": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M3 3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3ZM4 5V19H20V5H4ZM12 15H18V17H12V15ZM8.66685 12L5.83842 9.17157L7.25264 7.75736L11.4953 12L7.25264 16.2426L5.83842 14.8284L8.66685 12Z\"></path></svg>",
        "title": "Remote MCP",
        "desc": "Call models from AI agents over Streamable HTTP",
        "href": "#faqs"
      }
    ],
    "footerLeft": {
      "text": "All 36 models",
      "href": "#models"
    },
    "footerRight": {
      "text": "Remote MCP",
      "href": "#faqs"
    }
  }
];

const SCROLL_THRESHOLD = 13;

export function createSiteHeader(options = {}) {
  const opts = options && typeof options === "object" ? options : {};
  const doc = document;
  const win = window;

  let instanceCounter = (win.__pcHeaderCounter || 0) + 1;
  win.__pcHeaderCounter = instanceCounter;
  const uid = "pc-nav-" + instanceCounter;

  const wrap = doc.createElement("div");
  wrap.className = "pc-nav-sticky-wrap";

  const header = doc.createElement("header");
  header.className = "site-header";
  header.setAttribute("data-scrolled", "false");
  wrap.appendChild(header);

  const brandHtml =
    '<a class="pc-nav-brand" href="#heroRoot">' +
    logoSvg() +
    '<span class="pc-nav-brand-name">Pixel City</span>' +
    '<span class="pc-nav-beta">Beta</span>' +
    "</a>";

  const desktopNav = doc.createElement("nav");
  desktopNav.className = "pc-nav-desktop";
  desktopNav.setAttribute("aria-label", "Main navigation");

  const leftDiv = doc.createElement("div");
  leftDiv.className = "pc-nav-left";
  leftDiv.innerHTML = brandHtml;
  desktopNav.appendChild(leftDiv);

  const ul = doc.createElement("ul");
  ul.className = "pc-nav-menu";
  desktopNav.appendChild(ul);

  const rightDiv = doc.createElement("div");
  rightDiv.className = "pc-nav-actions";
  rightDiv.innerHTML =
    '<button type="button" id="themeBtn" class="pc-nav-theme-btn" aria-label="Switch to dark mode">' +
    '<span class="pc-nav-icon-moon">' + MOON_SVG + "</span>" +
    '<span class="pc-nav-icon-sun">' + SUN_SVG + "</span>" +
    "</button>" +
    '<button type="button" class="pc-nav-signin">Sign in</button>';
  desktopNav.appendChild(rightDiv);

  header.appendChild(desktopNav);

  const mobileBar = doc.createElement("div");
  mobileBar.className = "pc-nav-mobile";
  mobileBar.innerHTML =
    brandHtml +
    '<div class="pc-nav-mobile-actions">' +
    '<button type="button" class="pc-nav-signin">Sign in</button>' +
    '<button type="button" class="pc-nav-menu-toggle" aria-label="Open menu" aria-expanded="false">' +
    '<span class="pc-nav-toggle-open">' + MENU_SVG + "</span>" +
    '<span class="pc-nav-toggle-close">' + CLOSE_SVG + "</span>" +
    "</button>" +
    "</div>";
  header.appendChild(mobileBar);

  const dropdownState = new Map();
  MENU_GROUPS.forEach((group) => {
    const li = doc.createElement("li");
    li.className = "pc-nav-item";
    const panelId = `${uid}-panel-${group.key}`;
    const triggerId = `${uid}-trigger-${group.key}`;

    li.innerHTML =
      `<button type="button" id="${triggerId}" class="pc-nav-trigger" data-nav-trigger="${group.key}" aria-expanded="false" aria-controls="${panelId}" aria-haspopup="menu">` +
      `<span>${group.label}</span>${CHEVRON_SVG}</button>` +
      `<div class="pc-nav-dropdown" data-panel-for="${group.key}">` +
      `<div id="${panelId}" class="pc-nav-dropdown-card" role="menu" aria-labelledby="${triggerId}">` +
      '<ul class="pc-nav-dropdown-list">' +
      group.items
        .map(
          (it) =>
            `<li role="none"><a role="menuitem" class="pc-nav-dropdown-item" href="${it.href}">` +
            `<span class="pc-nav-item-icon">${it.iconSvg}</span>` +
            '<span class="pc-nav-item-text">' +
            `<span class="pc-nav-item-title">${it.title}</span>` +
            `<span class="pc-nav-item-desc">${it.desc}</span>` +
            "</span></a></li>"
        )
        .join("") +
      "</ul>" +
      '<div class="pc-nav-divider"></div>' +
      '<div class="pc-nav-dropdown-footer">' +
      `<a class="pc-nav-footer-main" href="${group.footerLeft.href}"><span class="pc-nav-footer-label">${group.footerLeft.text}</span><span class="pc-nav-arrow" aria-hidden="true">→</span></a>` +
      (group.footerRight
        ? `<a class="pc-nav-footer-sub" href="${group.footerRight.href}">${group.footerRight.text}</a>`
        : "") +
      "</div>" +
      "</div></div>";
    ul.appendChild(li);

    dropdownState.set(group.key, {
      group,
      li,
      trigger: li.querySelector(".pc-nav-trigger"),
      panel: li.querySelector(".pc-nav-dropdown"),
      closeTimer: null,
      hoverTrigger: false,
      hoverPanel: false,
      pinned: false,
    });
  });

  const pricingLi = doc.createElement("li");
  pricingLi.className = "pc-nav-item";
  pricingLi.innerHTML = '<a class="pc-nav-plain-link" href="#faqs">Pricing</a>';
  ul.appendChild(pricingLi);

  const drawer = doc.createElement("div");
  drawer.className = "pc-nav-drawer";
  drawer.hidden = true;
  const drawerInner = doc.createElement("nav");
  drawerInner.className = "pc-nav-mobile-list";
  drawerInner.setAttribute("aria-label", "Main navigation");
  drawerInner.innerHTML = MENU_GROUPS.map((group) => {
    const itemsHtml = group.items
      .map((it) => `<li><a class="pc-nav-mobile-link" href="${it.href}">${it.title}</a></li>`)
      .join("");
    const footHtml =
      `<li class="pc-nav-mobile-foot">` +
      `<a class="pc-nav-mobile-main" href="${group.footerLeft.href}"><span>${group.footerLeft.text}</span><span aria-hidden="true">→</span></a>` +
      (group.footerRight
        ? `<a class="pc-nav-mobile-sub" href="${group.footerRight.href}">${group.footerRight.text}</a>`
        : "") +
      `</li>`;
    return `<section class="pc-nav-mobile-section" aria-label="${group.label}"><p class="pc-nav-mobile-caption">${group.label}</p><ul class="pc-nav-mobile-ul">${itemsHtml}${footHtml}</ul></section>`;
  }).join("");

  const drawerFooter = doc.createElement("div");
  drawerFooter.className = "pc-nav-drawer-footer";
  drawerFooter.innerHTML =
    '<button type="button" class="pc-nav-signin pc-nav-signin-block">Sign in</button>' +
    '<div class="pc-nav-drawer-theme-row">' +
    '<div class="pc-nav-mode-group" role="group" aria-label="Theme">' +
    `<button type="button" class="pc-nav-mode-btn" data-mode="light" aria-label="Light mode">${SUN_SVG}</button>` +
    `<button type="button" class="pc-nav-mode-btn" data-mode="dark" aria-label="Dark mode">${MOON_SVG}</button>` +
    "</div></div>";
  drawerInner.appendChild(drawerFooter);
  drawer.appendChild(drawerInner);
  wrap.appendChild(drawer);

  let destroyed = false;
  let drawerOpen = false;
  let focusTimer = 0;
  const cleanups = [];

  function clearCloseTimer(st) {
    if (st && st.closeTimer !== null) {
      clearTimeout(st.closeTimer);
      st.closeTimer = null;
    }
  }

  function setDropdownOpen(key, open, pinned) {
    const st = dropdownState.get(key);
    if (!st) return;
    clearCloseTimer(st);
    if (open) {
      for (const [otherKey, other] of dropdownState) {
        if (otherKey !== key && other.li.classList.contains("is-open")) {
          clearCloseTimer(other);
          other.pinned = false;
          other.li.classList.remove("is-open");
          other.trigger.setAttribute("aria-expanded", "false");
        }
      }
    }
    st.li.classList.toggle("is-open", open);
    st.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && typeof pinned === "boolean") st.pinned = pinned;
    if (!open) st.pinned = false;
  }

  function closeAllDropdowns() {
    for (const key of dropdownState.keys()) {
      setDropdownOpen(key, false);
    }
  }

  function scheduleClose(st) {
    clearCloseTimer(st);
    st.closeTimer = setTimeout(() => {
      st.closeTimer = null;
      if (!st.hoverTrigger && !st.hoverPanel && !st.pinned) {
        setDropdownOpen(st.group.key, false);
      }
    }, 160);
  }

  for (const st of dropdownState.values()) {
    const onTriggerEnter = () => {
      st.hoverTrigger = true;
      if (win.matchMedia("(hover: hover)").matches) {
        setDropdownOpen(st.group.key, true, false);
      }
    };
    const onTriggerLeave = () => {
      st.hoverTrigger = false;
      scheduleClose(st);
    };
    const onPanelEnter = () => {
      st.hoverPanel = true;
      clearCloseTimer(st);
    };
    const onPanelLeave = () => {
      st.hoverPanel = false;
      scheduleClose(st);
    };
    const onTriggerClick = (event) => {
      event.stopPropagation();
      const isOpen = st.li.classList.contains("is-open");
      if (isOpen && !st.pinned) {
        setDropdownOpen(st.group.key, true, true);
      } else {
        setDropdownOpen(st.group.key, !isOpen, !isOpen);
      }
    };
    const onTriggerKeyDown = (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setDropdownOpen(st.group.key, true, true);
        const first = st.panel.querySelector("a");
        if (first) first.focus();
      } else if (event.key === "Escape" && st.li.classList.contains("is-open")) {
        event.preventDefault();
        setDropdownOpen(st.group.key, false);
      }
    };
    const onPanelKeyDown = (event) => {
      const links = Array.from(st.panel.querySelectorAll("a"));
      const idx = links.indexOf(doc.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const next = links[(idx + 1) % links.length];
        if (next) next.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prev = links[(idx - 1 + links.length) % links.length];
        if (prev) prev.focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        setDropdownOpen(st.group.key, false);
        st.trigger.focus();
      } else if (event.key === "Tab" && !event.shiftKey && idx === links.length - 1) {
        setDropdownOpen(st.group.key, false);
      }
    };

    st.trigger.addEventListener("mouseenter", onTriggerEnter);
    st.trigger.addEventListener("mouseleave", onTriggerLeave);
    st.panel.addEventListener("mouseenter", onPanelEnter);
    st.panel.addEventListener("mouseleave", onPanelLeave);
    st.trigger.addEventListener("click", onTriggerClick);
    st.trigger.addEventListener("keydown", onTriggerKeyDown);
    st.panel.addEventListener("keydown", onPanelKeyDown);

    cleanups.push(() => {
      st.trigger.removeEventListener("mouseenter", onTriggerEnter);
      st.trigger.removeEventListener("mouseleave", onTriggerLeave);
      st.panel.removeEventListener("mouseenter", onPanelEnter);
      st.panel.removeEventListener("mouseleave", onPanelLeave);
      st.trigger.removeEventListener("click", onTriggerClick);
      st.trigger.removeEventListener("keydown", onTriggerKeyDown);
      st.panel.removeEventListener("keydown", onPanelKeyDown);
      clearCloseTimer(st);
    });
  }

  const themeBtn = header.querySelector("#themeBtn");
  function isDark() {
    return doc.documentElement.classList.contains("dark");
  }
  function syncThemeUi() {
    const dark = isDark();
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    drawerFooter.querySelectorAll(".pc-nav-mode-btn").forEach((b) => {
      const active = b.dataset.mode === (dark ? "dark" : "light");
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
  function toggleDark() {
    doc.documentElement.classList.toggle("dark");
    syncThemeUi();
  }
  themeBtn.addEventListener("click", toggleDark);
  cleanups.push(() => themeBtn.removeEventListener("click", toggleDark));

  drawerFooter.querySelectorAll(".pc-nav-mode-btn").forEach((b) => {
    const onClick = () => {
      doc.documentElement.classList.toggle("dark", b.dataset.mode === "dark");
      syncThemeUi();
    };
    b.addEventListener("click", onClick);
    cleanups.push(() => b.removeEventListener("click", onClick));
  });

  const signinBtns = wrap.querySelectorAll(".pc-nav-signin");
  const onSigninClick = () => {
    closeAllDropdowns();
    if (drawerOpen) setDrawerOpen(false);
    win.scrollTo({ top: 0, behavior: "smooth" });
    const input = doc.getElementById("promptInput");
    if (input) {
      focusTimer = win.setTimeout(() => {
        try {
          input.focus({ preventScroll: true });
        } catch (_) {
          input.focus();
        }
      }, 350);
    }
  };
  signinBtns.forEach((b) => {
    b.addEventListener("click", onSigninClick);
    cleanups.push(() => b.removeEventListener("click", onSigninClick));
  });

  const menuToggle = mobileBar.querySelector(".pc-nav-menu-toggle");
  function setDrawerOpen(open) {
    drawerOpen = Boolean(open);
    drawer.hidden = !drawerOpen;
    wrap.classList.toggle("is-drawer-open", drawerOpen);
    header.setAttribute("data-drawer-open", drawerOpen ? "true" : "false");
    menuToggle.setAttribute("aria-expanded", drawerOpen ? "true" : "false");
    menuToggle.setAttribute("aria-label", drawerOpen ? "Close menu" : "Open menu");
    if (drawerOpen) closeAllDropdowns();
  }
  const onMenuToggleClick = (event) => {
    event.stopPropagation();
    setDrawerOpen(!drawerOpen);
  };
  menuToggle.addEventListener("click", onMenuToggleClick);
  cleanups.push(() => menuToggle.removeEventListener("click", onMenuToggleClick));

  const onInternalLinkClick = (event) => {
    const a = event.target.closest("a[href^='#']");
    if (!a || !wrap.contains(a)) return;
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    const target = doc.querySelector(href);
    if (!target) return;
    event.preventDefault();
    closeAllDropdowns();
    if (drawerOpen) setDrawerOpen(false);
    if (href === "#heroRoot") {
      win.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    try {
      win.history.replaceState(null, "", href);
    } catch (_) {}
  };

  const onDocPointerDown = (event) => {
    if (!wrap.contains(event.target)) {
      closeAllDropdowns();
      if (drawerOpen) setDrawerOpen(false);
    }
  };
  const onDocKeyDown = (event) => {
    if (event.key === "Escape") {
      closeAllDropdowns();
      if (drawerOpen) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    }
  };
  const onScroll = () => {
    const scrolled = win.scrollY > SCROLL_THRESHOLD;
    header.setAttribute("data-scrolled", scrolled ? "true" : "false");
  };
  const onResize = () => {
    if (win.innerWidth >= 1024 && drawerOpen) {
      setDrawerOpen(false);
    }
  };
  doc.addEventListener("pointerdown", onDocPointerDown);
  doc.addEventListener("keydown", onDocKeyDown);
  win.addEventListener("scroll", onScroll, { passive: true });
  win.addEventListener("resize", onResize);
  wrap.addEventListener("click", onInternalLinkClick);
  cleanups.push(() => {
    doc.removeEventListener("pointerdown", onDocPointerDown);
    doc.removeEventListener("keydown", onDocKeyDown);
    win.removeEventListener("scroll", onScroll);
    win.removeEventListener("resize", onResize);
    wrap.removeEventListener("click", onInternalLinkClick);
  });

  syncThemeUi();
  onScroll();

  if (opts.mount && opts.mount.appendChild) {
    opts.mount.appendChild(wrap);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cleanups.forEach((fn) => fn());
    if (focusTimer) clearTimeout(focusTimer);
    for (const st of dropdownState.values()) clearCloseTimer(st);
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
  }

  return { element: wrap, header, destroy };
}
