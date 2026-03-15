import{c as r,j as f,f as c}from"./index-DZVwH6fB.js";/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]],m=r("layout-grid",h);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["path",{d:"M3 12h.01",key:"nlz23k"}],["path",{d:"M3 18h.01",key:"1tta3j"}],["path",{d:"M3 6h.01",key:"1rqtza"}],["path",{d:"M8 12h13",key:"1za7za"}],["path",{d:"M8 18h13",key:"1lx6n3"}],["path",{d:"M8 6h13",key:"ik3vkj"}]],w=r("list",d);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=[["circle",{cx:"12",cy:"8",r:"5",key:"1hypcn"}],["path",{d:"M20 21a8 8 0 0 0-16 0",key:"rfgkzh"}]],k=r("user-round",g),x={sm:"h-11 w-11",md:"h-14 w-14",lg:"h-20 w-20",xl:"h-40 w-full max-w-[280px]"};function j({src:t,alt:e,size:i="md",rounded:o="default",className:s,...l}){return f.jsx("img",{src:t,alt:e,className:c("shrink-0 border border-border/70 bg-surfaceAlt object-cover shadow-panel",x[i],o==="full"?"rounded-full":"rounded-2xl",s),...l})}const a=["/image1.jpg","/image3.png"];function p(t){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(t)}`}function n(t){return t.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;").split("'").join("&#39;")}function y(t){return t.split(" ").filter(Boolean).slice(0,2).map(e=>{var i;return((i=e[0])==null?void 0:i.toUpperCase())??""}).join("")}function v(t){if(t.profileImage)return t.profileImage;const e=n(y(t.name)),i=t.status==="active"?"Active":t.status==="on-leave"?"On Leave":"Archived";return p(`
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="driverBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f766e" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="36" fill="url(#driverBg)" />
      <circle cx="120" cy="88" r="42" fill="#f8fafc" opacity="0.18" />
      <circle cx="120" cy="86" r="34" fill="#e2e8f0" opacity="0.95" />
      <text x="120" y="100" text-anchor="middle" font-size="28" font-family="Arial, sans-serif" font-weight="700" fill="#0f172a">${e}</text>
      <rect x="36" y="152" width="168" height="26" rx="13" fill="#f97316" opacity="0.92" />
      <text x="120" y="169" text-anchor="middle" font-size="12" font-family="Arial, sans-serif" font-weight="700" fill="#ffffff">${n(i)}</text>
      <text x="120" y="208" text-anchor="middle" font-size="34" font-family="Arial, sans-serif" font-weight="700" fill="#f8fafc">${e}</text>
    </svg>
  `)}function I(t){if(t.profileImage)return t.profileImage;const e=t.id.split("").reduce((i,o)=>i+o.charCodeAt(0),0)%a.length;return a[e]}export{m as L,j as P,k as U,w as a,v as b,I as g};
