// 每行按照片编号、中文图注、英文图注填写。相邻的方括号划分桌面版的各行。
const photo = (id, zh, en) => ({ id, zh, en });

export const albums = [
  {
    id: "auckland-christmas-parade-2026-12",
    title: { zh: "26.12 奥克兰圣诞巡演", en: "26.12 Auckland Christmas Parade" },
    cover: ["1395", "1247", "1323"],
    rows: [
      [
        photo("1222", "精灵帽一晃，街角的乐队开演了", "An elf conducts the street band"),
        photo("1232", "摩托开道，连警车都挂上了彩带", "Even the police car wears tinsel"),
      ],
      [
        photo("1245", "白熊朝这边挥了挥爪子", "A wave from a polar bear"),
        photo("1247", "独角兽把彩虹藏在翅膀底下", "A rainbow under each wing"),
        photo("1255", "皮卡丘捧着脸坐敞篷车", "Pikachu in a convertible"),
      ],
      [
        photo("1281", "小黄车身后，机械巨兽喷出一股白烟", "A metal beast puffs out steam"),
      ],
      [
        photo("1299", "奥克兰这么大的太阳，也没把雪宝晒化", "Olaf survives the Auckland sun"),
        photo("1304", "小驯鹿趴在工坊的栏杆上看热闹", "Reindeer on the workshop balcony"),
      ],
      [
        photo("1323", "马里奥换了辆红色老爷车，开进了泡泡雨", "Mario’s red roadster in a sea of bubbles"),
      ],
      [
        photo("1325", "弯下腰，和路边的小观众击个掌", "High fives for the front row"),
        photo("1333", "海盗船一路开进了市中心", "A pirate ship sails through town"),
      ],
      [
        photo("1340", "这回，灰姑娘坐着水晶鞋来了", "Cinderella rides in her glass slipper"),
        photo("1382", "蘑菇屋前坐了一排小精灵", "Fairies outside the mushroom house"),
      ],
      [
        photo("1395", "没下雪，圣诞老人的雪橇还是到了", "No snow, but Santa’s sleigh made it"),
      ],
    ],
  },
  {
    id: "south-island-2026-09",
    title: { zh: "26.09 新西兰南岛", en: "26.09 South Island, New Zealand" },
    cover: ["0134", "0376", "0790"],
    rows: [
      [
        photo("0013", "南岛的九月，樱花开了", "September blossoms on the South Island"),
        photo("0029", "走进城堡山的石阵，人就这么小", "A tiny figure among the Castle Hill rocks"),
      ],
      [
        photo("0057", "一缕低云，刚好停在雪线下", "A wisp of cloud below the snowline"),
        photo("0077", "小羊忙着吃草，头也没抬", "Too busy grazing to look up"),
      ],
      [
        photo("0084", "越过基督城的屋顶，海浪排成了行", "Rows of waves beyond the rooftops"),
        photo("0126", "快艇拐了个弯，留下一道白线", "A white wake around the bend"),
      ],
      [
        photo("0134", "蒂卡波湖的蓝，一层又一层", "Layer upon layer of blue at Lake Tekapo"),
      ],
      [
        photo("0141", "秋千荡得再高，海鸥也不挪窝", "The gull won't budge"),
        photo("0165", "傍晚的好牧羊人教堂", "Tekapo’s church at dusk"),
        photo("0216", "雪峰下，冰川湖泛着乳白色", "Milky water below the peaks"),
      ],
      [
        photo("0308", "给库克山拍照，捎上了脚边的小雪人", "A tiny snowman beneath Aoraki"),
      ],
      [
        photo("0346", "从黏土崖的缝隙里看河湾", "A gap in the Clay Cliffs"),
        photo("0361", "瓦纳卡湖里那棵树，发芽了", "New leaves on the Wānaka tree"),
        photo("0376", "岸上的樱花已经开满了枝头", "Pink blossoms along the shore"),
      ],
      [
        photo("0435", "云缝里漏下的光，正好照亮湖湾", "A patch of sunlight over the bay"),
        photo("0501", "雪山脚下，前方急左转", "A sharp left beneath the snow"),
      ],
      [
        photo("0604", "在米尔福德峡湾，和另一艘船擦肩而过", "Passing another boat in Milford Sound"),
      ],
      [
        photo("0790", "两只企鹅上了岸，一只看路，一只看我", "Two penguins ashore. One looks my way"),
        photo("0910", "千层岩，数到哪一层了？", "Losing count at the Pancake Rocks"),
      ],
      [
        photo("1045", "潮水退去，沙滩上又多了两座岛", "Two more islands at low tide"),
      ],
      [
        photo("1103", "从尼尔森的山坡望向海中小岛", "An island off Nelson"),
        photo("1167", "这块面包比海鸥的嘴还长", "More bread than beak"),
        photo("1216", "天还没黑，对岸的灯就亮了", "First lights across the bay"),
      ],
    ],
  },
];

export const photoWidths = [660, 1200, 2160];

export function photoPath(album, id, width) {
  return `/images/albums/${album.id}/${id}-${width}.webp`;
}
