import * as React from "react"

import { cn } from "@/lib/utils"

export function VelonYIcon({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  const id = React.useId()
  const fillId = `${id}-fill`
  const rimId = `${id}-rim`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid meet"
      className={cn("aspect-square", className)}
      {...props}
    >
      <defs>
        <linearGradient
          id={fillId}
          gradientUnits="userSpaceOnUse"
          x1="180"
          y1="150"
          x2="770"
          y2="850"
        >
          <stop offset="0%" stopColor="#FF5855" />
          <stop offset="24%" stopColor="#EF4971" />
          <stop offset="50%" stopColor="#BC4A9C" />
          <stop offset="76%" stopColor="#7E54BD" />
          <stop offset="100%" stopColor="#4C6BC8" />
        </linearGradient>
        <linearGradient
          id={rimId}
          gradientUnits="userSpaceOnUse"
          x1="180"
          y1="150"
          x2="770"
          y2="850"
        >
          <stop offset="0%" stopColor="#E64143" />
          <stop offset="35%" stopColor="#C43A75" />
          <stop offset="70%" stopColor="#6B43A8" />
          <stop offset="100%" stopColor="#3C5AB5" />
        </linearGradient>
      </defs>

      <path
        fill={`url(#${fillId})`}
        fillRule="evenodd"
        stroke={`url(#${rimId})`}
        strokeWidth={2}
        strokeLinejoin="round"
        d="M 472,123 C 675,123 851,195 851,355 C 851,460 812,558 748,650 C 684,742 610,874 525,874 C 440,874 348,758 268,645 C 196,543 145,435 145,325 C 145,178 290,123 472,123 Z M 378,281 C 342,281 314,310 314,346 C 314,480 420,623 558,623 C 635,623 728,415 741,328 C 743,319 738,317 734,322 C 702,368 654,452 616,452 C 558,452 475,281 378,281 Z"
      />
    </svg>
  )
}

export function VelonYWordmark({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  const id = React.useId()
  const gradientId = `${id}-y-gradient`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 4096 1024"
      preserveAspectRatio="xMidYMid meet"
      className={cn("aspect-4/1", className)}
      {...props}
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="3250.1"
          y1="66.3"
          x2="3887.8"
          y2="820.9"
        >
          <stop offset="0%" stopColor="#FF5A5F" />
          <stop offset="10%" stopColor="#FF585F" />
          <stop offset="20%" stopColor="#FA5564" />
          <stop offset="30%" stopColor="#EF526E" />
          <stop offset="40%" stopColor="#DE517C" />
          <stop offset="50%" stopColor="#CD4F8A" />
          <stop offset="60%" stopColor="#BC4F94" />
          <stop offset="70%" stopColor="#9F53A4" />
          <stop offset="80%" stopColor="#7C5AB4" />
          <stop offset="90%" stopColor="#5E61BF" />
          <stop offset="100%" stopColor="#4964C2" />
        </linearGradient>
      </defs>
      <g fill="currentColor">
        <path d="M589.0 964.9 L382.7 964.8 L50.9 74.4 L249.7 74.4 L489.1 765.1 L728.6 74.4 L923.7 74.4 Z" />
        <path
          fillRule="evenodd"
          d="M1512.3 683.0 L1278.0 683.3 L1161.0 683.3 L1102.0 683.3 L1073.0 683.3 L1058.0 683.3 L1051.0 683.3 C1049.3 683.7 1045.4 682.6 1044.4 684.0 C1048.1 742.7 1080.4 798.7 1136.0 821.9 C1145.5 826.6 1155.8 829.5 1166.0 832.2 C1204.5 840.6 1245.8 837.9 1282.0 822.0 C1312.0 808.7 1336.5 785.6 1353.0 757.5 C1378.1 763.9 1403.1 772.1 1428.2 779.0 C1453.2 786.6 1478.4 793.2 1503.0 801.3 C1502.0 806.0 1498.7 811.3 1496.8 816.0 L1489.6 830.0 C1484.6 839.0 1478.9 847.6 1473.0 856.0 C1461.1 872.5 1447.3 887.4 1432.3 901.0 C1401.1 929.0 1364.3 949.3 1325.0 963.2 C1244.3 989.4 1151.9 988.4 1072.9 957.0 C986.6 924.1 918.9 853.0 888.7 766.0 C864.5 693.4 862.1 612.1 881.4 538.0 C901.1 462.6 946.0 393.8 1011.0 349.6 C1084.5 298.2 1178.4 282.4 1266.0 298.8 C1343.7 313.9 1414.2 358.0 1457.7 425.0 C1480.5 458.8 1496.0 497.2 1505.0 536.9 C1510.0 559.6 1512.9 582.7 1514.1 606.0 L1514.4 646.0 L1513.5 665.0 C1513.2 670.9 1513.6 677.4 1512.3 683.0 Z M1340.3 568.0 C1336.5 489.8 1274.4 426.2 1194.0 430.5 C1116.1 430.8 1054.7 491.7 1047.9 568.0 Z"
        />
        <path d="M1786.8 964.9 L1612.8 964.9 L1613.1 41.5 L1787.2 41.5 Z" />
        <path
          fillRule="evenodd"
          d="M2227.0 981.5 C2136.4 982.4 2044.8 948.4 1980.3 884.0 C1914.9 819.6 1881.4 729.3 1882.4 638.0 C1882.2 606.0 1885.8 573.8 1894.1 543.0 C1911.2 473.3 1952.4 409.7 2009.0 365.4 C2071.3 316.4 2149.0 292.0 2228.0 292.6 C2318.7 292.1 2408.0 326.9 2472.4 391.0 C2537.1 455.1 2571.3 545.3 2570.5 636.0 C2571.7 727.3 2537.7 818.6 2472.2 883.0 C2407.7 947.9 2318.1 981.9 2227.0 981.5 Z M2393.7 643.0 C2394.6 593.7 2383.0 543.1 2351.0 504.6 C2321.2 467.8 2275.0 447.2 2228.0 446.9 C2144.8 445.6 2079.0 505.7 2064.3 586.0 C2060.6 602.0 2059.1 618.6 2058.9 635.0 C2059.1 652.8 2060.3 670.7 2064.4 688.0 C2078.6 767.3 2142.8 827.9 2225.0 827.5 C2271.9 828.2 2317.3 809.0 2347.9 773.0 C2379.4 737.6 2392.5 689.7 2393.7 643.0 Z"
        />
        <path d="M3097.0 964.5 L3096.8 734.0 L3096.3 579.0 L3093.2 551.0 C3091.0 539.4 3087.9 527.9 3083.3 517.0 C3061.5 463.3 3003.3 438.0 2948.0 450.4 C2895.4 461.2 2856.7 502.1 2844.8 554.0 C2842.6 563.2 2841.4 572.5 2840.6 582.0 L2840.4 758.0 L2840.0 964.7 L2667.0 965.0 C2665.5 962.3 2666.7 957.3 2666.3 954.0 L2666.3 944.0 L2666.3 924.0 L2666.4 883.0 L2666.4 801.0 L2666.4 638.0 L2666.5 311.0 C2721.1 310.2 2776.7 310.3 2831.4 311.0 L2832.0 395.3 C2885.2 314.1 2983.1 279.7 3077.0 296.7 C3120.7 304.3 3161.8 324.9 3193.6 356.0 C3225.1 386.2 3245.2 425.5 3257.2 467.0 C3268.5 505.9 3271.5 546.6 3270.7 587.0 L3270.6 710.0 L3270.6 838.0 L3270.6 902.0 L3270.5 934.0 L3270.5 950.0 C3270.1 954.7 3271.3 960.6 3270.0 964.9 L3182.0 964.9 L3138.0 964.9 L3116.0 964.9 C3110.0 964.4 3102.5 965.7 3097.0 964.5 Z" />
      </g>
      <path
        fill={`url(#${gradientId})`}
        d="M3726.4 964.8 L3542.5 964.8 L3542.1 620.0 L3226.1 74.6 L3436.6 74.6 L3634.5 449.2 L3832.8 74.6 L4039.8 74.6 L3726.3 617.0 Z"
      />
    </svg>
  )
}
