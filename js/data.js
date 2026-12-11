    const RESORTS = [
      // --- HOKKAIDO (14: Ikon first, then Rusutsu, Teine, Kokusai, Moiwa, then by size) ---
      { id: 'niseko', tags: ['hokkaido'], ikon: true, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '二世古 Niseko United', nameEn: 'Niseko United', baseZh: '俱知安', baseEn: 'Kutchan', commuteZh: '俱知安站至 Hirafu 約 15 分鐘，暴風雪日留意山頂 Gate 與 Ace 吊椅風控', commuteEn: '~15 min from Kutchan; watch upper gates & wind holds on storm days', lat: 42.8620, lon: 140.6870, baseLat: 42.9010, baseLon: 140.7580, summitElev: 1200, baseElev: 260, townElev: 180, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-niseko-hirafu/livecam/' },
      { id: 'furano', tags: ['hokkaido'], ikon: true, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '富良野 Furano', nameEn: 'Furano', baseZh: '富良野', baseEn: 'Furano', commuteZh: '市區去雪場約 10 分鐘；內陸乾粉低溫，清晨路面極易結薄冰跣胎', commuteEn: '~10 min from town; cold inland snow, watch morning black ice', lat: 43.3320, lon: 142.3570, baseLat: 43.3420, baseLon: 142.3830, summitElev: 1074, baseElev: 235, townElev: 180, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-furano/livecam/' },
      { id: 'rusutsu', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '留壽都 Rusutsu', nameEn: 'Rusutsu', baseZh: '留壽都', baseEn: 'Rusutsu', commuteZh: '新千歲機場約 90 分鐘（經中山峠易有暴風雪與吹雪）', commuteEn: '~90 min from CTS via Nakayama Pass; watch blowing snow', lat: 42.7520, lon: 140.9030, baseLat: 42.7500, baseLon: 140.8970, summitElev: 994, baseElev: 400, townElev: 390, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-rusutsu/livecam/' },
      { id: 'teine', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '札幌手稻 Teine', nameEn: 'Sapporo Teine', baseZh: '札幌', baseEn: 'Sapporo', commuteZh: '札幌市區出發約 40 分鐘，冬奧賽道坡度夠、視野望石狩灣', commuteEn: '~40 min from Sapporo; Olympic runs with Ishikari Bay views', lat: 43.0790, lon: 141.1920, baseLat: 43.1200, baseLon: 141.2430, summitElev: 1023, baseElev: 340, townElev: 30, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-sapporo-teine/livecam/' },
      { id: 'kokusai', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '札幌國際 Kokusai', nameEn: 'Sapporo Kokusai', baseZh: '定山溪', baseEn: 'Jozankei', commuteZh: '札幌出發約 60 分鐘、定山溪約 25 分鐘；降雪量冠絕札幌周邊', commuteEn: '~60 min from Sapporo / 25 min Jozankei; heaviest snow near Sapporo', lat: 43.0720, lon: 141.0710, baseLat: 42.9670, baseLon: 141.1630, summitElev: 1100, baseElev: 630, townElev: 320, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-sapporo-kokusai/livecam/' },
      { id: 'moiwa', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '二世古 Moiwa', nameEn: 'Niseko Moiwa', baseZh: '昆布溫泉', baseEn: 'Konbu Onsen', commuteZh: '緊鄰 Annupuri，人流少過 Niseko United 好多，粉雪日首選秘境', commuteEn: 'Next to Annupuri; far fewer crowds on deep powder days', lat: 42.8520, lon: 140.6310, baseLat: 42.8450, baseLon: 140.6500, summitElev: 800, baseElev: 350, townElev: 300, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-niseko-moiwa/livecam/' },
      { id: 'tomamu', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '星野 Tomamu', nameEn: 'Tomamu', baseZh: '占冠', baseEn: 'Shimukappu', commuteZh: '道東自動車道直達；內陸極寒可達 -20°C 以下，務必做足面部保暖', commuteEn: 'Direct via Doto Expy; extreme inland cold (below -20°C common)', lat: 43.0630, lon: 142.6280, baseLat: 43.0590, baseLon: 142.6250, summitElev: 1239, baseElev: 540, townElev: 530, tz: 'Asia/Tokyo', camUrl: 'https://www.snowtomamu.jp/winter/en/ski/ski-slope/condition/' },
      { id: 'kamui', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '神居 Kamui', nameEn: 'Kamui Ski Links', baseZh: '旭川', baseEn: 'Asahikawa', commuteZh: '旭川市區自駕約 30 分鐘；道北乾粉極輕、人少性價比高', commuteEn: '~30 min from Asahikawa; ultra-dry powder & uncrowded slopes', lat: 43.7030, lon: 142.2050, baseLat: 43.7700, baseLon: 142.3650, summitElev: 751, baseElev: 150, townElev: 120, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-kamui-ski-links/livecam/' },
      { id: 'asahidake', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '旭岳 Asahidake', nameEn: 'Daisetsuzan Asahidake', baseZh: '東川・旭川', baseEn: 'Higashikawa / Asahikawa', commuteZh: '旭川機場約 50 分鐘；北海道頂級行山／Backcountry 雪山（單纜車上 1,600m、全山近 9 成非壓雪，必備雪崩三寶／Skin 或嚮導）', commuteEn: '~50 min from Asahikawa Airport; Hokkaido premier hike-to-ski & backcountry peak (single tram to 1,600m, ~90% ungroomed, avalanche gear/guide essential)', lat: 43.6580, lon: 142.8120, baseLat: 43.6531, baseLon: 142.7989, summitElev: 1600, baseElev: 1100, townElev: 1100, tz: 'Asia/Tokyo', camUrl: 'https://asahidake.hokkaido.jp/en/' },
      { id: 'kurodake', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '黑岳 Kurodake', nameEn: 'Daisetsuzan Kurodake', baseZh: '層雲峽', baseEn: 'Sounkyo', commuteZh: '旭川約 90 分鐘、層雲峽溫泉街直上大纜車（670m→1,300m）轉雙人吊椅上 1,520m 七合目；纜車下非雪道切勿滑落，出界須填登山屆及帶雪崩三寶', commuteEn: '~90 min from Asahikawa; Ropeway from Sounkyo (670m→1,300m) + Pair Lift to 1,520m 7th Sta. Never ski under the ropeway; mountain permit & avy gear required for BC', lat: 43.7063, lon: 142.9330, baseLat: 43.7240, baseLon: 142.9470, summitElev: 1520, baseElev: 670, townElev: 670, tz: 'Asia/Tokyo', camUrl: 'https://www.rinyu.co.jp/kurodake/' },
      { id: 'kiroro', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '喜樂樂 Kiroro', nameEn: 'Kiroro', baseZh: '赤井川', baseEn: 'Akaigawa', commuteZh: '小樽自駕上山約 40 分鐘；豪雪地帶，留意山路積雪與山頂纜車', commuteEn: '~40 min from Otaru; heavy snowfall zone, snow tires essential', lat: 43.0690, lon: 140.9850, baseLat: 43.1900, baseLon: 140.9940, summitElev: 1180, baseElev: 570, townElev: 30, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-kiroro/livecam/' },
      { id: 'sahoro', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '佐幌 Sahoro', nameEn: 'Sahoro', baseZh: '新得', baseEn: 'Shintoku', commuteZh: '十勝晴天率高，從 Tomamu 過去約 35 分鐘，經狩勝峠留意積雪', commuteEn: 'High sunshine rate in Tokachi; ~35 min from Tomamu via Karikachi Pass', lat: 43.1680, lon: 142.7900, baseLat: 43.1570, baseLon: 142.8010, summitElev: 1030, baseElev: 420, townElev: 380, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-sahoro/livecam/' },
      { id: 'asarigawa', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '朝里川溫泉 Asarigawa', nameEn: 'Asarigawa Onsen', baseZh: '小樽', baseEn: 'Otaru', commuteZh: '小樽市區僅 15 分鐘、札幌約 40 分鐘；3km 山頂望日本海長滑加溫泉街最寫意', commuteEn: 'Only 15 min from Otaru / 40 min Sapporo; 3km Sea of Japan panorama & onsen village', lat: 43.1380, lon: 141.0260, baseLat: 43.1442, baseLon: 141.0364, summitElev: 680, baseElev: 190, townElev: 20, tz: 'Asia/Tokyo', camUrl: 'https://asari-ski.com/' },
      { id: 'bankei', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '札幌盤溪 Bankei', nameEn: 'Sapporo Bankei', baseZh: '札幌', baseEn: 'Sapporo', commuteZh: '札幌市區僅 20 分鐘即達，開到夜晚 22:00 最適合補滑夜場', commuteEn: 'Only 20 min from Sapporo; night skiing open late', lat: 43.0286, lon: 141.2785, baseLat: 43.0620, baseLon: 141.3540, summitElev: 482, baseElev: 214, townElev: 30, tz: 'Asia/Tokyo', camUrl: 'https://www.bankei.co.jp/home-english/ski-en/' },
      { id: 'tenguyama', tags: ['hokkaido'], ikon: false, country: 'JP', regionZh: '北海道', regionEn: 'Hokkaido', nameZh: '小樽天狗山 Tenguyama', nameEn: 'Otaru Tenguyama', baseZh: '小樽', baseEn: 'Otaru', commuteZh: '小樽站搭巴士約 17 分鐘，可順路睇夜景兼滑海景陡坡', commuteEn: '~17 min bus from Otaru Stn; harbour views & steep pitches', lat: 43.1800, lon: 140.9740, baseLat: 43.1900, baseLon: 140.9940, summitElev: 532, baseElev: 150, townElev: 20, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-otaru-tenguyama/livecam/' },

      // --- HONSHU (15: Tohoku 3, Niigata 2, Nagano & Gunma 4, Hakuba Valley 6) ---
      { id: 'appi', tags: ['honshu'], subRegion: 'tohoku', ikon: true, country: 'JP', regionZh: '岩手縣', regionEn: 'Iwate', nameZh: '安比高原 APPI', nameEn: 'APPI Resort', baseZh: '八幡平', baseEn: 'Hachimantai', commuteZh: '盛岡站過去約 50 分鐘；長距離壓雪道極適合練刻滑走刃', commuteEn: '~50 min from Morioka; long groomed runs ideal for carving', lat: 39.9845, lon: 140.9639, baseLat: 40.0040, baseLon: 140.9700, summitElev: 1304, baseElev: 620, townElev: 550, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-appi-kogen/livecam/' },
      { id: 'zao', tags: ['honshu'], subRegion: 'tohoku', ikon: true, country: 'JP', regionZh: '山形縣', regionEn: 'Yamagata', nameZh: '藏王溫泉 Zao', nameEn: 'Zao Onsen', baseZh: '山形', baseEn: 'Yamagata', commuteZh: '山形站巴士上山約 40 分鐘；樹冰山頂常有強風與極低能見度', commuteEn: '~40 min bus from Yamagata; summit snow-monsters often windy & whiteout', lat: 38.1600, lon: 140.4060, baseLat: 38.1680, baseLon: 140.3970, summitElev: 1661, baseElev: 780, townElev: 880, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-zao-onsen/livecam/' },
      { id: 'nekoma', tags: ['honshu'], subRegion: 'tohoku', ikon: true, country: 'JP', regionZh: '福島縣', regionEn: 'Fukushima', nameZh: '貓魔 Nekoma', nameEn: 'Nekoma Mountain', baseZh: '裏磐梯', baseEn: 'Urabandai', commuteZh: '裏磐梯酒店過去約 15–20 分鐘；南北連結吊椅視風速開放', commuteEn: '15–20 min from Urabandai; North-South link depends on wind', lat: 37.6040, lon: 140.0360, baseLat: 37.6510, baseLon: 140.0880, summitElev: 1338, baseElev: 720, townElev: 800, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-nekoma/livecam/' },
      { id: 'arai', tags: ['honshu'], subRegion: 'niigata', ikon: true, country: 'JP', regionZh: '新潟縣', regionEn: 'Niigata', nameZh: '樂天新井 Lotte Arai', nameEn: 'Arai Mountain', baseZh: '妙高', baseEn: 'Myoko', commuteZh: '接駁車約 30 分鐘；新潟暴雪日留意大雪延誤與 Freeride 區開放時間', commuteEn: '30-min shuttle; watch heavy Niigata snow & freeride zone openings', lat: 36.9884, lon: 138.1602, baseLat: 37.0810, baseLon: 138.2480, summitElev: 1280, baseElev: 329, townElev: 100, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-lotte-arai/livecam/' },
      { id: 'suginohara', tags: ['honshu'], subRegion: 'niigata', ikon: true, country: 'JP', regionZh: '新潟縣', regionEn: 'Niigata', nameZh: '妙高杉之原 Suginohara', nameEn: 'Myoko Suginohara', baseZh: '妙高高原', baseEn: 'Myoko Kogen', commuteZh: '妙高高原站上去約 10–15 分鐘，擁有 8.5km 超長順滑兜風雪道', commuteEn: '~10–15 min from Myoko Kogen; famous 8.5km long groomer', lat: 36.8642, lon: 138.1350, baseLat: 36.8720, baseLon: 138.1990, summitElev: 1855, baseElev: 731, townElev: 650, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-suginohara/livecam/' },
      { id: 'madarao', tags: ['honshu'], subRegion: 'nagano', ikon: true, country: 'JP', regionZh: '長野縣', regionEn: 'Nagano', nameZh: '斑尾高原 Madarao', nameEn: 'Madarao', baseZh: '飯山', baseEn: 'Iiyama', commuteZh: '飯山站巴士上山約 30 分鐘，樹林粉雪（Madapow）必帶增光鏡片', commuteEn: '~30 min bus from Iiyama; tree-run terrain, bring low-light lens', lat: 36.8484, lon: 138.2770, baseLat: 36.8530, baseLon: 138.3030, summitElev: 1350, baseElev: 910, townElev: 950, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-madarao/livecam/' },
      { id: 'mtt', tags: ['honshu'], subRegion: 'nagano', ikon: true, country: 'JP', regionZh: '群馬縣', regionEn: 'Gunma', nameZh: '天神平 Mt.T', nameEn: 'Mt.T (Tanigawadake)', baseZh: '水上', baseEn: 'Minakami', commuteZh: '水上溫泉自駕約 20 分鐘；高山氣象變化快，纜車易受大風影響', commuteEn: '~20 min from Minakami; alpine weather shifts fast, watch ropeway wind', lat: 36.8350, lon: 138.9490, baseLat: 36.8170, baseLon: 138.9690, summitElev: 1502, baseElev: 746, townElev: 600, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-tenjindaira/livecam/' },
      { id: 'shiga', tags: ['honshu'], subRegion: 'nagano', ikon: true, country: 'JP', regionZh: '長野縣', regionEn: 'Nagano', nameZh: '志賀高原（中央・燒額・奧志賀）', nameEn: 'Shiga Kogen (Central & North)', baseZh: '山之內', baseEn: 'Yamanouchi', commuteZh: '國道 292 號上山約 35–45 分鐘（中央＋燒額＋奧志賀 15 場相連），冬季必須雪胎或防滑鏈', commuteEn: 'Route 292 climb (~35–45 min, 15 interconnected Central & North areas), snow tires/chains mandatory', lat: 36.7436, lon: 138.5105, baseLat: 36.7370, baseLon: 138.4140, summitElev: 2125, baseElev: 1340, townElev: 600, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-yakebitaiyama/livecam/' },
      { id: 'yokoteyama', tags: ['honshu'], subRegion: 'nagano', ikon: true, country: 'JP', regionZh: '長野縣', regionEn: 'Nagano', nameZh: '志賀高原（橫手山・渋峠・熊の湯）', nameEn: 'Shiga Kogen (Yokoteyama & Kumanoyu)', baseZh: '山之內', baseEn: 'Yamanouchi', commuteZh: '日本最高 2,307m 雪場（橫手山・渋峠・熊の湯 3 場）；中央區有免費接駁巴直達', commuteEn: 'Japan highest 2,307m ski area (Yokoteyama, Shibutoge & Kumanoyu); free shuttle from Central', lat: 36.6765, lon: 138.5110, baseLat: 36.7370, baseLon: 138.4140, summitElev: 2307, baseElev: 1690, townElev: 600, tz: 'Asia/Tokyo', camUrl: 'https://snolio.ski/en/resorts/jp-yokoteyama/livecam/' },

      // --- HAKUBA VALLEY (7) ---
      { id: 'jigatake', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '爺岳 Jigatake', nameEn: 'Jigatake Snow Resort', baseZh: '大町', baseEn: 'Omachi', commuteZh: 'JR 信濃大町站接駁約 15 分鐘；70% 超寬初級道＋Toroika 魔毯，新手同家庭首選', commuteEn: '~15 min from Shinano-Omachi; 70% wide beginner slopes & uncrowded vibe', lat: 36.5605, lon: 137.7980, baseLat: 36.5030, baseLon: 137.8570, summitElev: 1215, baseElev: 920, townElev: 720, tz: 'Asia/Tokyo', camUrl: 'https://www.hakubavalley.com/en/weather_en/detail_jiigatake_en/' },
      { id: 'kashimayari', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '鹿島槍 Kashimayari', nameEn: 'Kashimayari Family Park', baseZh: '大町', baseEn: 'Omachi', commuteZh: 'JR 信濃大町站雪巴約 25 分鐘；全日本唯一官方比卡超 Pokémon Snow Adventure 親子雪樂園＋5km 中綱湖全景長滑', commuteEn: '~25 min from Shinano-Omachi; Japan\'s only official Pokémon Snow Adventure park + 5km Lake Nakatsuna view run', lat: 36.5973, lon: 137.8250, baseLat: 36.5030, baseLon: 137.8570, summitElev: 1550, baseElev: 830, townElev: 720, tz: 'Asia/Tokyo', camUrl: 'https://www.kashimayari.net/snow/' },
      { id: 'goryu', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '五龍 Goryu', nameEn: 'ABLE Hakuba Goryu', baseZh: '白馬村', baseEn: 'Hakuba Village', commuteZh: '白馬站雪巴約 15 分鐘；Toomi 設夜場兼 24h Escal Plaza 大廳，山頂與 Hakuba47 互通', commuteEn: '~15 min HV shuttle; Alps-daira summit links with Hakuba47 + Toomi night skiing', lat: 36.6635, lon: 137.8260, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1676, baseElev: 750, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://www.hakubavalley.com/en/weather_en/detail_goryu_en/' },
      { id: 'hakuba47', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: 'Hakuba47', nameEn: 'Hakuba47', baseZh: '白馬村', baseEn: 'Hakuba Village', commuteZh: '白馬站雪巴約 15 分鐘；全白馬最強 Park＋登記制北向樹林粉雪區，山頂直連五龍', commuteEn: '~15 min HV shuttle; top terrain park & registered north-facing tree zone linked to Goryu', lat: 36.6750, lon: 137.8215, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1614, baseElev: 820, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://hakuba47.co.jp/en/mountain-report/' },
      { id: 'happo', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '八方尾根 Happo-One', nameEn: 'Hakuba Happo-One', baseZh: '白馬村', baseEn: 'Hakuba Village', commuteZh: '八方巴士總站步行即達；白馬谷王者＋1998 冬奧滑降賽道＋1,071m 垂直落差＋8km 超長景觀滑行', commuteEn: 'Walk from Happo Bus Terminal; Hakuba\'s flagship 1998 Olympic resort with 1,071m vertical & 8km runs', lat: 36.6975, lon: 137.8158, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1831, baseElev: 760, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://www.happo-one.jp/en/gelande/livecamera/' },
      { id: 'iwatake', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '岩岳 Iwatake', nameEn: 'Hakuba Iwatake', baseZh: '白馬村', baseEn: 'Hakuba Village', commuteZh: '八方巴士總站約 10 分鐘；1,289m Mountain Harbor 絕景露台＋City Bakery，人流較少', commuteEn: '~10 min from Happo; Mountain Harbor cliff deck & 360° Northern Alps panorama', lat: 36.7260, lon: 137.8440, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1289, baseElev: 750, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://iwatake.panomax.com/' },
      { id: 'tsugaike', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '栂池高原 Tsugaike', nameEn: 'Tsugaike Mountain Resort', baseZh: '小谷村', baseEn: 'Otari', commuteZh: '白馬站巴士約 20 分鐘；1.2km 超闊初心者大斜坡＋官方 TSUGAPOW DBD 樹林粉雪區', commuteEn: '~20 min shuttle from Hakuba; 1.2km ultra-wide beginner slope + TSUGAPOW DBD glades', lat: 36.7575, lon: 137.8505, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1704, baseElev: 800, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://www.hakubavalley.com/en/weather_en/detail_tsugaike_en/' },
      { id: 'norikura', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '乗鞍溫泉 Norikura', nameEn: 'Hakuba Norikura Onsen', baseZh: '小谷村', baseEn: 'Otari', commuteZh: '南小谷站接駁約 15 分鐘；100% 天然雪＋Sky View 38° 粉雪坡，山頂與 Cortina 直通', commuteEn: '~15 min from Minami-Otari; 100% natural snow & uncrowded slopes linked directly to Cortina', lat: 36.7685, lon: 137.8730, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1300, baseElev: 700, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://www.hakubavalley.com/en/weather_en/detail_norikura_en/' },
      { id: 'cortina', tags: ['honshu'], subRegion: 'hakuba', ikon: false, country: 'JP', regionZh: '白馬谷', regionEn: 'Hakuba Valley', nameZh: '白馬Cortina', nameEn: 'Hakuba Cortina', baseZh: '小谷村', baseEn: 'Otari', commuteZh: '南小谷站接駁約 20 分鐘；白馬最北端降雪量最高，傳奇深粉樹林全部匯聚酒店正門，並與乗鞍相通', commuteEn: '~20 min from Minami-Otari; deepest snowfall & legendary tree runs funneling back to hotel base, linked to Norikura', lat: 36.7805, lon: 137.8800, baseLat: 36.6980, baseLon: 137.8615, summitElev: 1402, baseElev: 872, townElev: 700, tz: 'Asia/Tokyo', camUrl: 'https://www.hakubavalley.com/en/weather_en/detail_cortina_en/' },

      // --- IKON CHINA ---
      { id: 'yunding', tags: ['ikon-cn'], ikon: true, country: 'CN', regionZh: '河北省', regionEn: 'Hebei', nameZh: '崇禮雲頂 Yunding', nameEn: 'Yunding Snow Park', baseZh: '崇禮', baseEn: 'Chongli', commuteZh: '高鐵太子城站過去約 15 分鐘；乾冷大風天留意山頂纜車風速', commuteEn: '~15 min from Taizicheng HSR; dry cold & wind holds at summit', lat: 40.9600, lon: 115.4250, baseLat: 40.9740, baseLon: 115.2800, summitElev: 2100, baseElev: 1700, townElev: 1250, tz: 'Asia/Shanghai', camUrl: 'https://www.secretgardenresorts.com/' },
      { id: 'beidahu', tags: ['ikon-cn'], ikon: true, country: 'CN', regionZh: '吉林省', regionEn: 'Jilin', nameZh: '吉林北大湖 Beidahu', nameEn: 'Beidahu', baseZh: '吉林市', baseEn: 'Jilin City', commuteZh: '吉林市區車程約 1 小時；三面環山風細、降雪厚，極少因風停纜車', commuteEn: '~1 hr from Jilin City; sheltered bowl with light winds & deep snow', lat: 43.4145, lon: 126.6084, baseLat: 43.8370, baseLon: 126.5500, summitElev: 1408, baseElev: 538, townElev: 200, tz: 'Asia/Shanghai', camUrl: 'https://www.ikonpass.com/en/destinations' },
      { id: 'songhua', tags: ['ikon-cn'], ikon: true, country: 'CN', regionZh: '吉林省', regionEn: 'Jilin', nameZh: '吉林松花湖 Songhua', nameEn: 'Lake Songhua', baseZh: '吉林市', baseEn: 'Jilin City', commuteZh: '吉林市區約 30–40 分鐘即達，夜場與初中級寬雪道極適合練技術', commuteEn: '~30–40 min from Jilin City; wide groomers & night skiing', lat: 43.6725, lon: 126.6200, baseLat: 43.8370, baseLon: 126.5500, summitElev: 935, baseElev: 330, townElev: 200, tz: 'Asia/Shanghai', camUrl: 'https://www.ikonpass.com/en/destinations' },

      // --- IKON KOREA ---
      { id: 'yongpyong', tags: ['ikon-kr'], ikon: true, country: 'KR', regionZh: '江原道', regionEn: 'Gangwon', nameZh: '韓國龍平 Yongpyong', nameEn: 'Mona Yongpyong', baseZh: '平昌', baseEn: 'Pyeongchang', commuteZh: 'KTX 珍富站接駁約 20 分鐘；江原道乾冷風大，適合練長距離刻滑', commuteEn: '~20 min shuttle from Jinbu KTX; crisp dry snow & long groomers', lat: 37.6285, lon: 128.6785, baseLat: 37.6560, baseLon: 128.7050, summitElev: 1458, baseElev: 700, townElev: 700, tz: 'Asia/Seoul', camUrl: 'https://www.ikonpass.com/en/destinations' },

      // --- NEW ZEALAND SOUTH ISLAND (BIG 5) ---
      { id: 'coronet', tags: ['nz'], ikon: true, country: 'NZ', regionZh: '皇后鎮', regionEn: 'Queenstown', nameZh: 'Coronet Peak', nameEn: 'Coronet Peak', baseZh: 'Queenstown', baseEn: 'Queenstown', commuteZh: '皇后鎮自駕全柏油山路約 20 分鐘（降雪日須帶雪鏈）；週三五有夜滑', commuteEn: '~20 min sealed road from Queenstown (carry chains on snow days); night ski Wed/Fri', lat: -44.9269, lon: 168.7361, baseLat: -45.0312, baseLon: 168.6626, summitElev: 1649, baseElev: 1187, townElev: 310, tz: 'Pacific/Auckland', camUrl: 'https://www.coronetpeak.co.nz/weather-report' },
      { id: 'remarkables', tags: ['nz'], ikon: true, country: 'NZ', regionZh: '皇后鎮', regionEn: 'Queenstown', nameZh: 'The Remarkables', nameEn: 'The Remarkables', baseZh: 'Queenstown', baseEn: 'Queenstown', commuteZh: '皇后鎮約 40 分鐘（後段高山彎路降雪日強制雪鏈，或搭官方雪巴）；望瓦卡蒂普湖景', commuteEn: '~40 min from Queenstown (chains mandatory on snow days, or Ski Bus); Lake Wakatipu views', lat: -45.0542, lon: 168.8147, baseLat: -45.0312, baseLon: 168.6626, summitElev: 1943, baseElev: 1585, townElev: 310, tz: 'Pacific/Auckland', camUrl: 'https://www.theremarkables.co.nz/weather-report' },
      { id: 'cardrona', tags: ['nz'], ikon: false, country: 'NZ', regionZh: '瓦納卡', regionEn: 'Wānaka', nameZh: 'Cardrona', nameEn: 'Cardrona Alpine Resort', baseZh: 'Wānaka', baseEn: 'Wānaka', commuteZh: 'Wānaka 約 40 分鐘／皇后鎮經 Crown Range 約 60 分鐘；新西蘭最大雪場兼最強公園', commuteEn: '~40 min from Wānaka / 60 min Queenstown via Crown Range; NZ largest ski area & parks', lat: -44.8736, lon: 168.9489, baseLat: -44.7000, baseLon: 169.1321, summitElev: 1894, baseElev: 1260, townElev: 300, tz: 'Pacific/Auckland', camUrl: 'https://cardrona-treblecone.com/snow-report' },
      { id: 'treblecone', tags: ['nz'], ikon: false, country: 'NZ', regionZh: '瓦納卡', regionEn: 'Wānaka', nameZh: 'Treble Cone', nameEn: 'Treble Cone', baseZh: 'Wānaka', baseEn: 'Wānaka', commuteZh: 'Wānaka 約 35 分鐘（未鋪裝碎石山路須帶雪鏈）；700m 南島最大落差＋瓦納卡湖景', commuteEn: '~35 min from Wānaka (unsealed mountain road, carry chains); 700m vertical & Lake Wānaka views', lat: -44.6345, lon: 168.8967, baseLat: -44.7000, baseLon: 169.1321, summitElev: 1960, baseElev: 1260, townElev: 300, tz: 'Pacific/Auckland', camUrl: 'https://cardrona-treblecone.com/snow-report' },
      { id: 'mthutt', tags: ['nz'], ikon: true, country: 'NZ', regionZh: '坎特伯雷', regionEn: 'Canterbury', nameZh: 'Mt Hutt', nameEn: 'Mt Hutt', baseZh: 'Methven', baseEn: 'Methven', commuteZh: 'Methven 上山約 35 分鐘／基督城約 90 分鐘；2,086m 高海拔雪期最長，大風日留意開山公告', commuteEn: '~35 min from Methven / 90 min Christchurch; 2,086m summit, check morning wind/road report', lat: -43.4970, lon: 171.5370, baseLat: -43.6333, baseLon: 171.6500, summitElev: 2086, baseElev: 1438, townElev: 320, tz: 'Pacific/Auckland', camUrl: 'https://www.mthutt.co.nz/weather-report' },

      // Europe (8)
      { id: 'zermatt', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇨🇭 瑞士', regionEn: '🇨🇭 Switzerland', nameZh: '策馬特 Zermatt', nameEn: 'Zermatt – Cervinia', baseZh: '策馬特鎮 (無車鎮)', baseEn: 'Zermatt (Car-Free)', commuteZh: '自駕須停 Täsch 轉火車 12 分鐘入鎮；可經 Testa Grigia (3,480m) 跨境直滑意大利 Breuil-Cervinia', commuteEn: 'Park at Täsch + 12-min train; ski cross-border to Breuil-Cervinia (Italy) via Testa Grigia (3,480m)', lat: 45.9683, lon: 7.7309, baseLat: 46.0207, baseLon: 7.7491, summitElev: 3883, baseElev: 1620, townElev: 1608, tz: 'Europe/Zurich', camUrl: 'https://www.matterhornparadise.ch/en/information/lifts-and-pistes' },
      { id: 'stmoritz', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇨🇭 瑞士', regionEn: '🇨🇭 Switzerland', nameZh: '聖莫里茨 St. Moritz', nameEn: 'St. Moritz Corviglia', baseZh: '聖莫里茨鎮', baseEn: 'St. Moritz', commuteZh: '蘇黎世約 3 小時（火車或自駕過 Julier Pass 留意大雪封路）', commuteEn: '~3 hrs from Zurich; watch snow closures on Julier Pass', lat: 46.5060, lon: 9.8180, baseLat: 46.4908, baseLon: 9.8355, summitElev: 3057, baseElev: 1720, townElev: 1822, tz: 'Europe/Zurich', camUrl: 'https://www.engadin.ch/en/reports/snowsports-report' },
      { id: 'chamonix', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇫🇷 法國', regionEn: '🇫🇷 France', nameZh: '霞慕尼 Chamonix', nameEn: 'Chamonix Mont-Blanc', baseZh: '霞慕尼鎮', baseEn: 'Chamonix Town', commuteZh: '日內瓦機場約 75 分鐘；各雪區靠免費雪巴串連，高山區極度視乎風速', commuteEn: '~75 min from Geneva; free valley bus links areas, watch high-alpine wind', lat: 45.9520, lon: 6.8900, baseLat: 45.9237, baseLon: 6.8694, summitElev: 3275, baseElev: 1035, townElev: 1035, tz: 'Europe/Paris', camUrl: 'https://www.montblancnaturalresort.com/en/info-live' },
      { id: 'megeve', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇫🇷 法國', regionEn: '🇫🇷 France', nameZh: '梅傑夫 Megève', nameEn: 'Megève', baseZh: '梅傑夫村', baseEn: 'Megève Village', commuteZh: '日內瓦約 1 小時；Ikon 包 Évasion Mont-Blanc 全區（須先到 Megève 票口換實體卡）；Jaillet 與 Rochebrune 間靠免費 Meg\'Bus 接駁', commuteEn: '~1 hr from Geneva; Ikon covers Évasion Mont-Blanc (pick up local card at Megève ticket office); free Meg\'Bus links Jaillet ↔ Rochebrune', lat: 45.8490, lon: 6.6300, baseLat: 45.8567, baseLon: 6.6176, summitElev: 2353, baseElev: 1113, townElev: 1113, tz: 'Europe/Paris', camUrl: 'https://bulletinv3.lumiplan.pro/bulletin.php?station=megeve&region=alpes&pays=france&lang=en' },
      { id: 'ischgl', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇦🇹 奧地利', regionEn: '🇦🇹 Austria', nameZh: '伊施格爾 Ischgl', nameEn: 'Ischgl – Samnaun', baseZh: '伊施格爾村', baseEn: 'Ischgl Village', commuteZh: '因斯布魯克約 75 分鐘；Silvretta Arena 跨境連通瑞士 Samnaun 免稅村，高海拔雪況極穩', commuteEn: '~75 min from Innsbruck; cross-border Silvretta Arena linking to duty-free Samnaun (CH)', lat: 46.9760, lon: 10.3300, baseLat: 47.0101, baseLon: 10.2880, summitElev: 2872, baseElev: 1377, townElev: 1377, tz: 'Europe/Vienna', camUrl: 'https://www.ischgl.com/en/winter/silvretta-arena/webcams' },
      { id: 'kitzbuehel', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇦🇹 奧地利', regionEn: '🇦🇹 Austria', nameZh: '基茨比厄爾 Kitzbühel', nameEn: 'Kitzbühel (KitzSki)', baseZh: '基茨比厄爾鎮', baseEn: 'Kitzbühel Town', commuteZh: '因斯布魯克／薩爾茨堡約 75 分鐘；世界盃 Streif 賽道、3S 跨谷纜車連通 Pass Thurn 及獨立 Kitzbüheler Horn', commuteEn: '~75 min from Innsbruck/Salzburg; World Cup Streif, 3S-Bahn link to Pass Thurn + Kitzbüheler Horn', lat: 47.3920, lon: 12.3680, baseLat: 47.4432, baseLon: 12.3894, summitElev: 2004, baseElev: 800, townElev: 762, tz: 'Europe/Vienna', camUrl: 'https://www.kitzski.at/en/current-info/webcams.html' },
      { id: 'dolomiti', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇮🇹 意大利', regionEn: '🇮🇹 Italy', nameZh: '多洛米蒂 Dolomiti', nameEn: 'Dolomiti Superski', baseZh: 'Selva Val Gardena', baseEn: 'Selva Val Gardena', commuteZh: '威尼斯／因斯布魯克約 2–2.5 小時；Sella Ronda 四大谷環線（Val Gardena · Alta Badia · Arabba · Val di Fassa）留意 15:30 末班山口纜車', commuteEn: '~2–2.5 hrs from Venice/Innsbruck; 4-valley Sella Ronda circuit (cross final pass before 15:30)', lat: 46.5280, lon: 11.8250, baseLat: 46.5533, baseLon: 11.7617, summitElev: 3269, baseElev: 1236, townElev: 1563, tz: 'Europe/Rome', camUrl: 'https://www.dolomitisuperski.com/en/live-info/webcam' },
      { id: 'aosta', tags: ['ikon-eu'], ikon: true, country: 'EU', regionZh: '🇮🇹 意大利', regionEn: '🇮🇹 Italy', nameZh: '奧斯塔 Courmayeur', nameEn: "Courmayeur · Valle d'Aosta", baseZh: 'Courmayeur 鎮', baseEn: 'Courmayeur', commuteZh: '都靈／日內瓦約 90 分鐘（經白朗峰隧道即達）；Ikon Valle d\'Aosta 涵蓋 Courmayeur、Cervinia、Pila、La Thuile、Monterosa 五大場', commuteEn: '~90 min from Turin/Geneva via Mont Blanc Tunnel; Ikon Valle d\'Aosta covers Courmayeur, Cervinia, Pila, La Thuile & Monterosa', lat: 45.7940, lon: 6.9380, baseLat: 45.7926, baseLon: 6.9638, summitElev: 3462, baseElev: 1205, townElev: 1224, tz: 'Europe/Rome', camUrl: 'https://www.courmayeur-montblanc.com/en/meteo-cam/' }
    ];

    const _tagCnt = tag => RESORTS.filter(r => r.tags.includes(tag)).length;
    const FILTERS = [
      { id: 'all', zh: `全部 (${RESORTS.length})`, en: `All (${RESORTS.length})` },
      { id: 'hokkaido', zh: `北海道 (${_tagCnt('hokkaido')})`, en: `Hokkaido (${_tagCnt('hokkaido')})` },
      { id: 'honshu', zh: `日本本州 (${_tagCnt('honshu')})`, en: `Honshu (${_tagCnt('honshu')})` },
      { id: 'nz', zh: `紐西蘭 (${_tagCnt('nz')})`, en: `New Zealand (${_tagCnt('nz')})` },
      { id: 'ikon-eu', zh: `Ikon 歐洲 (${_tagCnt('ikon-eu')})`, en: `Ikon Europe (${_tagCnt('ikon-eu')})` },
      { id: 'ikon-cn', zh: `Ikon 中國 (${_tagCnt('ikon-cn')})`, en: `Ikon CN (${_tagCnt('ikon-cn')})` },
      { id: 'ikon-kr', zh: `Ikon 韓國 (${_tagCnt('ikon-kr')})`, en: `Ikon KR (${_tagCnt('ikon-kr')})` }
    ];

    const HONSHU_SUBGROUPS = [
      { id: 'hakuba', zh: '白馬谷 · Hakuba Valley', en: 'Hakuba Valley' },
      { id: 'nagano', zh: '長野・群馬', en: 'Nagano & Gunma' },
      { id: 'niigata', zh: '新潟・妙高', en: 'Niigata & Myoko' },
      { id: 'tohoku', zh: '東北地區', en: 'Tohoku' }
    ];

    const I18N = {
      zh: {
        appTitle: '滑雪大管家', refresh: '更新',
        tabs: { overview: '總覽', weather: '天氣', resort: '雪場', lifts: '纜車', map: '地圖' },
        layerCardTitle: '今日穿搭與雪鏡推薦', riderMen: '男裝', riderWomen: '女裝',
        wxCompareTitle: '山頂 vs 山下即時對比',
        hourlyTitle: '未來 24 小時降雪與氣溫', dailyTitle: '未來 16 日降雪預報',
        total16Prefix: '16日累計', trendDivider: '── 第 8–16 日中長期趨勢參考 ──',
        roadCardTitle: '上山路況與交通入口', routesCardTitle: '必滑風景路線 · Gate 入口',
        resortSpecsTitle: '雪場資料與今日雪質', resortLinksTitle: '即時 Live Cam 與雪場資源', liftLinksTitle: '官方即時纜車與開道核對', liftCardTitle: '即時纜車與吊椅狀態', restCardTitle: '雪場餐廳 · 咖啡 · 酒吧', restLegendText: '餐飲／咖啡／酒吧', pisteCardTitle: '3D 地形雪道與纜車圖', pisteBadge: '3D 山形', pisteNote: '純雪山 3D 地形＋單線雪道（已隱藏街道雜訊）；雪道及纜車線旁直接顯示名稱，雙指可縮放及旋轉山形。',
        mapCardTitle: '全球精選雪場分佈地圖', mapCountBadge: `${RESORTS.length} 個雪場`,
        zAll: '全球全覽', zHok: '北海道', zHon: '日本本州', zCnKr: '中韓', zNz: '紐西蘭', zEu: '歐洲', zCur: '定位目前',
        legIkon: 'Ikon Pass 雪場', legHok: '其他精選雪場', switchHere: '切換到此雪場',
        summit: '山頂', town: '山下市鎮', feelsLike: '體感', gusts: '陣風',
        snow24: '今日預計降雪', snowLine: '雪線高度', snowRatio: '預估雪水比',
        visibility: '能見度', roadFreeze: '路面結冰風險', vertical: '有效落差',
        elevation: '雪場海拔', surface: '推算雪質', verdictTag: '出發建議', updatedAt: '資料更新於',
        basis: '依據：Open-Meteo 分海拔即時氣象 · 山頂陣風 · 24h 降雪 · 體感低溫 · 能見度'
      },
      en: {
        appTitle: 'Ski Butler', refresh: 'Update',
        tabs: { overview: 'Overview', weather: 'Weather', resort: 'Resort', lifts: 'Lifts', map: 'Map' },
        layerCardTitle: 'Layers & Goggle Lens', riderMen: 'Men', riderWomen: 'Women',
        wxCompareTitle: 'Summit vs Base Live',
        hourlyTitle: 'Next 24h Snowfall & Temp', dailyTitle: '16-Day Snow Forecast',
        total16Prefix: '16d Total', trendDivider: '── Days 8–16 Extended Trend ──',
        roadCardTitle: 'Mountain Road & Access', routesCardTitle: 'Scenic Runs · Gate Info',
        resortSpecsTitle: 'Resort Specs & Snow Quality', resortLinksTitle: 'Live Cams & Resort Info', liftLinksTitle: 'Official Live Lift & Run Status', liftCardTitle: 'Live Chairlift & Gondola Status', restCardTitle: 'Dining, Cafés & Bars', restLegendText: 'Dining / Café / Bar', pisteCardTitle: '3D Relief Piste & Lift Map', pisteBadge: '3D Relief', pisteNote: 'Clean 3D snow-mountain relief with inline run & lift names (no street clutter). Drag/pinch to tilt & tap any line.',
        mapCardTitle: 'Global Resort Map', mapCountBadge: `${RESORTS.length} Resorts`,
        zAll: 'Global', zHok: 'Hokkaido', zHon: 'Honshu', zCnKr: 'CN / KR', zNz: 'NZ', zEu: 'Europe', zCur: 'Current',
        legIkon: 'Ikon Pass Resort', legHok: 'Other Resorts', switchHere: 'Switch to Resort',
        summit: 'Summit', town: 'Base Town', feelsLike: 'Feels', gusts: 'Gusts',
        snow24: 'Today Snowfall', snowLine: 'Snow Line', snowRatio: 'Snow Ratio',
        visibility: 'Visibility', roadFreeze: 'Black Ice Risk', vertical: 'Vertical Drop',
        elevation: 'Elevation', surface: 'Est. Surface', verdictTag: 'GO / NO-GO', updatedAt: 'Updated',
        basis: 'Basis: Open-Meteo elevation-adjusted telemetry · gusts · 24h snow · wind chill'
      }
    };

    const JP_LIFT_URLS = {
      niseko: 'https://www.niseko.ne.jp/en/niseko-lift-status/',
      furano: 'https://www.princehotels.co.jp/ski/furano/winter/coursemap/',
      rusutsu: 'https://rusutsu.com/lift-and-trail-status/',
      kiroro: 'https://www.kiroro.co.jp/ja/dashboard/',
      tomamu: 'https://www.snowtomamu.jp/winter/ski/ski-slope/condition/',
      sahoro: 'https://sahoro-resort.com/winter/ski/course-info?lang=en',
      kamui: 'https://www.kamui-skilinks.com/en/today/',
      asahidake: 'https://asahidake.hokkaido.jp/en/',
      kurodake: 'https://www.rinyu.co.jp/kurodake/',
      asarigawa: 'https://asari-ski.com/',
      teine: 'https://sapporo-teine.com/snow/lang/en/trailstatus/',
      kokusai: 'https://www.sapporo-kokusai.jp/en/slopes/',
      bankei: 'https://www.bankei.co.jp/home-english/ski-en/',
      moiwa: 'https://niseko-moiwa.jp/ja/',
      tenguyama: 'https://tenguyama.ckk.chuo-bus.co.jp/en/',
      shiga: 'https://www.shigakogen-ski.or.jp/lift/index-en.php',
      yokoteyama: 'https://www.shigakogen-ski.or.jp/lift/index-en.php',
      arai: 'https://www.lottehotel.com/arai-resort/en/snow/slopes-guide',
      suginohara: 'https://www.princehotels.co.jp/ski/myoko/winter/coursemap/',
      madarao: 'https://www.madarao.jp/ski',
      nekoma: 'https://www.nekoma.co.jp/liftguide/',
      mtt: 'https://tanigawadake-joch.com/mt-t/conditions/',
      zao: 'https://zaomountainresort.com/ropeway-lift-information/',
      appi: 'https://www.appi.co.jp/snow-mountain-resort/info/',
      jigatake: 'https://www.hakubavalley.com/en/weather_en/detail_jiigatake_en/',
      kashimayari: 'https://www.kashimayari.net/snow/',
      goryu: 'https://www.hakubavalley.com/en/weather_en/detail_goryu_en/',
      hakuba47: 'https://hakuba47.co.jp/en/mountain-report/',
      happo: 'https://www.happo-one.jp/en/gelande/lift/',
      iwatake: 'https://www.hakubavalley.com/en/weather_en/detail_iwatake_en/',
      tsugaike: 'https://www.hakubavalley.com/en/weather_en/detail_tsugaike_en/',
      norikura: 'https://www.hakubavalley.com/en/weather_en/detail_norikura_en/',
      cortina: 'https://www.hakubavalley.com/en/weather_en/detail_cortina_en/',
      yunding: 'https://www.secretgardenresorts.com/xdkfqk/?lang=en',
      beidahu: 'https://en.beidahu.com/',
      songhua: 'https://www.princehotels.co.jp/syoukako/ski.html',
      yongpyong: 'https://www.yongpyong.co.kr/zh-TW/skiNboard/openStatusBoard.do',
      coronet: 'https://www.coronetpeak.co.nz/weather-report',
      remarkables: 'https://www.theremarkables.co.nz/weather-report',
      cardrona: 'https://cardrona-treblecone.com/snow-report',
      treblecone: 'https://cardrona-treblecone.com/snow-report',
      mthutt: 'https://www.mthutt.co.nz/weather-report',
      chamonix: 'https://en.chamonix.com/informations-remontees-mecaniques-en-temps-reel',
      megeve: 'https://www.evasionmontblanc.com/#meteo',
      zermatt: 'https://www.matterhornparadise.ch/en/information/lifts-and-pistes',
      stmoritz: 'https://www.engadin.ch/en/reports/snowsports-report',
      ischgl: 'https://www.ischgl.com/en/winter/silvretta-arena/open-facilities',
      kitzbuehel: 'https://www.kitzbuehel.com/en/live/',
      dolomiti: 'https://www.dolomitisuperski.com/en/live-info/lifts',
      aosta: 'https://www.courmayeur-montblanc.com/en/slopes-lifts/live-situation/'
    };

    const OFFICIAL_TRAIL_MAPS = {
      niseko: { img: 'https://www.niseko.ne.jp/en/wp-content/uploads/2026/09/2026-27_NU_Trail-Map_EN-scaled.jpg', capZh: 'Niseko United 官方雪道圖（點擊放大原圖）', capEn: 'Niseko United Official Trail Map' },
      furano: { img: 'https://www.princehotels.co.jp/image.jsp?id=526343', capZh: 'Furano 富良野官方雪道圖（點擊放大原圖）', capEn: 'Furano Official Trail Map' },
      rusutsu: { img: 'https://rusutsu.com/wp-content/uploads/trail-map-winter.jpg', capZh: 'Rusutsu 留壽都官方雪道圖（點擊放大原圖）', capEn: 'Rusutsu Official Trail Map' },
      teine: { url: 'https://sapporo-teine.com/snow/lang/en/wp-content/themes/teine-snow/assets/pdf/trail_map.pdf', capZh: '札幌手稻官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Sapporo Teine Trail Map PDF' },
      kokusai: { img: 'https://www.sapporo-kokusai.jp/en/slopes/images/slopemap.png', capZh: '札幌國際官方雪道圖（點擊放大原圖）', capEn: 'Sapporo Kokusai Official Trail Map' },
      moiwa: { url: 'https://niseko-moiwa.jp/wp-content/themes/moiwa/images/slopemap.pdf', capZh: 'Niseko Moiwa 官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Niseko Moiwa Trail Map PDF' },
      tomamu: { url: 'https://www.snowtomamu.jp/assets/ski/pdf/areamap/map2526-en.pdf', capZh: '星野 Tomamu 官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Hoshino Tomamu Trail Map PDF' },
      kamui: { url: 'https://kamuiresort.com/wp-content/uploads/2023/12/Kamui_Trail.pdf', capZh: '神居 Kamui 官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Kamui Ski Links Trail Map PDF' },
      asahidake: { img: './data/maps/asahidake.jpg', url: 'https://www.asahidake-vc-2291.jp/wp-content/uploads/2024/12/asahidake_skicoursemap_english.pdf', capZh: '大雪山旭岳官方雪道圖（點擊放大原圖）', capEn: 'Daisetsuzan Asahidake Official Trail Map' },
      kurodake: { img: './data/maps/kurodake.jpg', url: 'https://www.rinyu.co.jp/kurodake/ski_slope/pdf/map-2025.pdf', capZh: '大雪山黑岳官方雪道圖（點擊放大原圖）', capEn: 'Daisetsuzan Kurodake Official Trail Map' },
      asarigawa: { img: './data/maps/asarigawa.jpg', url: 'https://asari-ski.com/slopes/', capZh: '朝里川溫泉官方雪道圖（點擊放大原圖）', capEn: 'Asarigawa Onsen Official Trail Map' },
      kiroro: { img: 'https://www.kiroro.co.jp/wp-content/webp-express/webp-images/uploads/2026/10/map_260730_en-002.jpg.webp', capZh: '喜樂樂 Kiroro 官方雪道圖（點擊放大原圖）', capEn: 'Kiroro Official Trail Map' },
      sahoro: { img: 'https://se.snow-forecast.com/pistemaps/SahoroResort_pistemap.jpg', capZh: '佐幌 Sahoro 官方雪道圖（點擊放大原圖）', capEn: 'Sahoro Official Trail Map' },
      bankei: { img: './data/maps/bankei.jpg', capZh: '札幌盤溪 Bankei 官方雪道圖（點擊放大原圖）', capEn: 'Sapporo Bankei Official Trail Map' },
      tenguyama: { url: 'https://www.snow-forecast.com/resorts/OtaruTenguyama/pistemap', capZh: '小樽天狗山雪道圖（點擊開啟原頁）', capEn: 'Otaru Tenguyama Trail Map' },
      appi: { url: 'https://www.appi.co.jp/snow-mountain-resort/assets/pdf/skiablearea2024-25.pdf', capZh: '安比高原 APPI 官方雪道圖 PDF（點擊開啟／放大）', capEn: 'APPI Resort Trail Map PDF' },
      zao: { url: 'https://zaomountainresort.com/wp-content/uploads/2023/11/2024ZAO_Map_English.pdf', capZh: '藏王溫泉 Zao 官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Zao Onsen Trail Map PDF' },
      madarao: { url: 'https://madaraokogen.com/wp-content/uploads/2024/11/madarao-trail-map-2024.pdf', capZh: '斑尾高原 Madarao 官方雪道圖（點擊放大原圖）', capEn: 'Madarao Official Trail Map' },
      nekoma: { img: 'https://www.snow-forecast.com/pistemaps/UrabandaiNekoma_pistemap_full.png', capZh: '貓魔 Nekoma 官方雪道圖（點擊放大原圖）', capEn: 'Nekoma Mountain Official Trail Map' },
      arai: { img: './data/maps/arai.jpg', capZh: '樂天新井 Lotte Arai 官方雪道圖（點擊放大原圖）', capEn: 'Lotte Arai Official Trail Map' },
      suginohara: { img: 'https://www.princehotels.co.jp/image.jsp?id=528992', capZh: '妙高杉之原官方雪道圖（點擊放大原圖）', capEn: 'Myoko Suginohara Official Trail Map' },
      mtt: { img: './data/maps/mtt.jpg', capZh: '天神平 Mt.T 官方雪道圖（點擊放大原圖）', capEn: 'Mt.T Official Trail Map' },
      shiga: { img: 'https://shigakogen.info/wp-content/uploads/2024/06/shiga-kogen-trail-map-full-scaled.jpg', capZh: '志賀高原官方全山雪道圖（點擊放大原圖）', capEn: 'Shiga Kogen Official Trail Map' },
      yokoteyama: { img: './data/maps/yokoteyama.jpg', capZh: '橫手山・渋峠 ＋ 熊の湯 官方雪道圖（點擊放大原圖）', capEn: 'Yokoteyama, Shibutoge & Kumanoyu Official Trail Maps' },
      jigatake: { img: './data/maps/jigatake.jpg?v=20261205b', url: 'https://jiigatake.com/new-site/wp-content/themes/jigatake/assets/images/gelande/map-2026.jpg', capZh: '爺岳 2026 官方雪道圖（點擊放大原圖）', capEn: 'Jigatake 2026 Official Trail Map' },
      kashimayari: { img: './data/maps/kashimayari.jpg?v=20261206b', url: 'https://www.kashimayari.net/snow/wp-content/themes/kashimayari/assets/img/fields/field_map.pdf', capZh: '鹿島槍官方高清雪道圖（點擊放大原圖）', capEn: 'Kashimayari Official HD Trail Map' },
      goryu: { img: './data/maps/goryu.jpg', url: 'https://japanskiexperience.com/wp-content/uploads/2026/04/hakuba-47-goryu-trail-map-2526.pdf', capZh: '白馬五龍・Hakuba47 聯通官方雪道圖（點擊放大原圖）', capEn: 'Goryu & Hakuba47 Official Trail Map' },
      hakuba47: { img: './data/maps/goryu.jpg', url: 'https://japanskiexperience.com/wp-content/uploads/2026/04/hakuba-47-goryu-trail-map-2526.pdf', capZh: 'Hakuba47・五龍聯通官方雪道圖（點擊放大原圖）', capEn: 'Hakuba47 & Goryu Official Trail Map' },
      happo: { img: './data/maps/happo.jpg?v=20261206', url: 'https://www.happo-one.jp/en/info/pamphlet/', capZh: '白馬八方尾根 26/27 官方高清雪道圖（點擊放大原圖）', capEn: 'Hakuba Happo-One 26/27 Official HD Trail Map' },
      iwatake: { img: './data/maps/iwatake.jpg?v=20261205b', url: 'https://iwatake-mountain-resort.com/wp-content/uploads/2026/02/2025_JAP_A4_ol_t_s.pdf', capZh: '白馬岩岳 25/26 官方雪道圖（點擊放大原圖）', capEn: 'Hakuba Iwatake 25/26 Official Trail Map' },
      tsugaike: { img: './data/maps/tsugaike.jpg', url: 'https://www.hakubavalley.com/en/weather_en/detail_tsugaike_en/', capZh: '栂池高原官方雪道圖（點擊放大原圖）', capEn: 'Tsugaike Mountain Resort Official Trail Map' },
      norikura: { img: './data/maps/cortina.jpg?v=20261205b', url: 'https://www.hakunori.com/cms/wp-content/themes/hakunori/img/hakunori_gelande_map2025_en.pdf', capZh: '白馬乗鞍・Cortina 25/26 聯通官方雪道圖（點擊放大原圖）', capEn: 'Hakuba Norikura & Cortina 25/26 Official Trail Map' },
      cortina: { img: './data/maps/cortina.jpg?v=20261205b', url: 'https://www.hakunori.com/cms/wp-content/themes/hakunori/img/hakunori_gelande_map2025_en.pdf', capZh: '白馬Cortina・乗鞍 25/26 聯通官方雪道圖（點擊放大原圖）', capEn: 'Hakuba Cortina & Norikura 25/26 Official Trail Map' },
      yunding: { img: 'https://piste-maps.co.uk/pistemaps/China/Genting-Snow-Park-Piste-Map.jpg', capZh: '崇禮雲頂官方雪道圖（點擊放大原圖）', capEn: 'Yunding Snow Park Trail Map' },
      beidahu: { url: 'https://www.beidahu.com/about/6.html', capZh: '吉林北大湖官方雪道圖（點擊開啟官網）', capEn: 'Beidahu Official Trail Map' },
      songhua: { url: 'https://d18slle4wlf9ku.cloudfront.net/seibuprince.com-1509694152/cms/pressroom/2024_1.pdf', capZh: '吉林松花湖官方雪道圖 PDF（點擊開啟／放大）', capEn: 'Lake Songhua Trail Map PDF' },
      yongpyong: { url: 'https://www.yongpyong.co.kr/zh-TW/skiNboard/slopeMap.do', capZh: '韓國龍平官方雪道圖與 PDF 入口', capEn: 'Mona Yongpyong Official Trail Map' },
      coronet: { img: './data/maps/coronet.jpg', url: 'https://www.coronetpeak.co.nz/mountain-info', capZh: 'Coronet Peak 官方雪道圖（點擊放大原圖）', capEn: 'Coronet Peak Official Trail Map' },
      remarkables: { img: './data/maps/remarkables.jpg', url: 'https://www.theremarkables.co.nz/mountain-info', capZh: 'The Remarkables 官方雪道圖（點擊放大原圖）', capEn: 'The Remarkables Official Trail Map' },
      cardrona: { img: './data/maps/cardrona.jpg', url: 'https://cardrona-treblecone.com/mountains/maps', capZh: 'Cardrona 官方雪道圖（點擊放大原圖）', capEn: 'Cardrona Official Trail Map' },
      treblecone: { img: './data/maps/treblecone.jpg', url: 'https://cardrona-treblecone.com/mountains/maps', capZh: 'Treble Cone 官方雪道圖（點擊放大原圖）', capEn: 'Treble Cone Official Trail Map' },
      mthutt: { img: './data/maps/mthutt.jpg', url: 'https://www.mthutt.co.nz/mountain-info', capZh: 'Mt Hutt 官方雪道圖（點擊放大原圖）', capEn: 'Mt Hutt Official Trail Map' },
      zermatt: { img: './data/maps/zermatt.jpg', url: 'https://www.matterhornparadise.ch/en/information/lifts-and-pistes', capZh: 'Zermatt – Cervinia 官方雪道圖（點擊放大原圖）', capEn: 'Zermatt – Cervinia Official Trail Map' },
      stmoritz: { img: './data/maps/stmoritz.jpg', url: 'https://www.engadin.ch/en/reports/snowsports-report', capZh: 'St. Moritz Corviglia 官方雪道圖（點擊放大原圖）', capEn: 'St. Moritz Corviglia Official Trail Map' },
      megeve: { img: './data/maps/megeve.jpg', url: 'https://lumiplay.link/interactive-map/evasion-mont-blanc/fr', capZh: 'Megève · Évasion Mont-Blanc 26/27 官方雪道圖（點擊放大原圖）', capEn: 'Megève · Évasion Mont-Blanc 26/27 Official Trail Map' },
      chamonix: { img: './data/maps/chamonix.jpg', url: 'https://www.montblancnaturalresort.com/en/info-live', capZh: 'Chamonix Mont-Blanc 五大雪區官方雪道圖（點擊放大原圖）', capEn: 'Chamonix Mont-Blanc 5-Area Official Trail Map' },
      ischgl: { img: './data/maps/ischgl.jpg?v=20261205b', url: 'https://www.ischgl.com/en/winter/silvretta-arena/piste-map', capZh: 'Silvretta Arena Ischgl–Samnaun 官方雪道圖（點擊放大原圖）', capEn: 'Silvretta Arena Ischgl–Samnaun Official Trail Map' },
      kitzbuehel: { img: './data/maps/kitzbuehel.jpg?v=20261205b', url: 'https://www.bergfex.com/kitzbuehel-kirchberg/panorama/', capZh: 'KitzSki Kitzbühel 官方全景雪道圖（點擊放大原圖）', capEn: 'KitzSki Kitzbühel Official Trail Map' },
      dolomiti: { img: './data/maps/dolomiti.jpg?v=20261205b', url: 'https://www.dolomitisuperski.com/en/live-info/ski-map', capZh: 'Dolomiti Superski · Sella Ronda 26/27 官方雪道圖（點擊放大原圖）', capEn: 'Dolomiti Superski · Sella Ronda 26/27 Official Trail Map' },
      aosta: { img: './data/maps/aosta.jpg?v=20261205', url: 'https://www.courmayeur-montblanc.com/en/slopes-lifts/skirama/', capZh: 'Courmayeur Mont Blanc 26/27 官方雪道圖（點擊放大原圖）', capEn: 'Courmayeur Mont Blanc 26/27 Official Trail Map' }
    };

    // Loaded lazily on 3D map init from ./data/map-meta.json
    let OFFICIAL_MAP_BEARINGS = {}, RESORT_SECTORS = {}, RESORT_SHUTTLES = {}, NZ_CARPARKS = {};

    function kanaToRomaji(str) {
      const dig = {
        'キャ':'kya','キュ':'kyu','キョ':'kyo','シャ':'sha','シュ':'shu','ショ':'sho',
        'チャ':'cha','チュ':'chu','チョ':'cho','ニャ':'nya','ニュ':'nyu','ニョ':'nyo',
        'ヒャ':'hya','ヒュ':'hyu','ヒョ':'hyo','ミャ':'mya','ミュ':'myu','ミョ':'myo',
        'リャ':'rya','リュ':'ryu','リョ':'ryo','ギャ':'gya','ギュ':'gyu','ギョ':'gyo',
        'ジャ':'ja','ジュ':'ju','ジョ':'jo','ビャ':'bya','ビュ':'byu','ビョ':'byo',
        'ピャ':'pya','ピュ':'pyu','ピョ':'pyo','ファ':'fa','フィ':'fi','フェ':'fe','フォ':'fo',
        'ティ':'ti','ディ':'di','デュ':'dyu','ウィ':'wi','ウェ':'we','ウォ':'wo','ヴァ':'va','ヴィ':'vi','ヴ':'v','ヴェ':'ve','ヴォ':'vo'
      };
      const mon = {
        'ア':'a','イ':'i','ウ':'u','エ':'e','オ':'o','カ':'ka','キ':'ki','ク':'ku','ケ':'ke','コ':'ko',
        'サ':'sa','シ':'shi','ス':'su','セ':'se','ソ':'so','タ':'ta','チ':'chi','ツ':'tsu','テ':'te','ト':'to',
        'ナ':'na','ニ':'ni','ヌ':'nu','ネ':'ne','ノ':'no','ハ':'ha','ヒ':'hi','フ':'fu','ヘ':'he','ホ':'ho',
        'マ':'ma','ミ':'mi','ム':'mu','メ':'me','モ':'mo','ヤ':'ya','ユ':'yu','ヨ':'yo',
        'ラ':'ra','リ':'ri','ル':'ru','レ':'re','ロ':'ro','ワ':'wa','ヲ':'o','ン':'n',
        'ガ':'ga','ギ':'gi','グ':'gu','ゲ':'ge','ゴ':'go','ザ':'za','ジ':'ji','ズ':'zu','ゼ':'ze','ゾ':'zo',
        'ダ':'da','ヂ':'ji','ヅ':'zu','デ':'de','ド':'do','バ':'ba','ビ':'bi','ブ':'bu','ベ':'be','ボ':'bo',
        'パ':'pa','ピ':'pi','プ':'pu','ペ':'pe','ポ':'po','ァ':'a','ィ':'i','ゥ':'u','ェ':'e','ォ':'o','・':' '
      };
      // Convert hiragana to katakana first
      let s = str.replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));
      let out = '';
      for (let i = 0; i < s.length; i++) {
        const c = s[i], nx = s[i + 1] || '';
        if (c === 'ッ' && nx) {
          const r = dig[s.slice(i + 1, i + 3)] || mon[nx] || '';
          if (r) out += r[0];
          continue;
        }
        if (c === 'ー') { if (out && /[aeiou]/.test(out[out.length - 1])) out += out[out.length - 1]; continue; }
        if (dig[c + nx]) { out += dig[c + nx]; i++; continue; }
        out += mon[c] || c;
      }
      return out.replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase()).replace(/\s+/g, ' ').trim();
    }

    function jaToEnLabel(raw) {
      let s = (raw || '').replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
      const dict = [
        ['杉ノ原ゴンドラ', 'Suginohara Gondola'], ['杉ノ原', 'Suginohara '], ['三田原', 'Mitahara '],
        ['一の瀬', 'Ichinose '], ['山の神', 'Yamanokami '], ['西館山', 'Nishidateyama '], ['東館山', 'Higashidateyama '],
        ['西館', 'Nishidate '], ['東館', 'Higashidate '], ['高天ヶ原', 'Takamagahara '],
        ['黒姫', 'Kurohime '], ['中央', 'Chuo '], ['温泉', 'Onsen '], ['竜山', 'Tatsuyama '],
        ['横倉の壁', 'Yokokura Wall '], ['横倉', 'Yokokura '], ['大森', 'Omori '], ['中森', 'Nakamori '], ['唐松', 'Karamatsu '],
        ['片貝', 'Katagai '], ['菖蒲沼', 'Shobunuma '], ['蔵王', 'Zao '], ['樹氷原', 'Juhyogen '],
        ['ザンゲ坂', 'Zangezaka '], ['クマ落とし', 'Kumaotoshi '], ['木落し', 'Kiotoshi '],
        ['タンネの森', 'Tanne no Mori'], ['ブナ平', 'Bunadaira '], ['太平', 'Taihei '], ['見返り', 'Mikaeri '], ['高鳥', 'Takatori '],
        ['六本木ロード', 'Roppongi Road'], ['妙高ロングラン', 'Myoko Long Run'],
        ['天狗', 'Tengu '], ['白熊', 'Shirokuma '], ['山麓', ' Base '], ['正面', ' Front '], ['林間', ' Forest '], ['連絡', 'Link '],
        ['初級', 'Beginner '], ['中級', 'Intermediate '], ['上級', 'Advanced '], ['上部', 'Upper'], ['下部', 'Lower'],
        ['迂回コース', 'Bypass'], ['ジャイアントスラローム', 'Giant Slalom'], ['スーパージャイアント', 'Super Giant'],
        ['ジャイアントコース', 'Giant Course'], ['ジャイアント', 'Giant'], ['ダイヤモンド', 'Diamond'],
        ['パラダイス', 'Paradise'], ['ユートピア', 'Utopia'], ['アストリア', 'Astoria'],
        ['サンライズ', 'Sunrise'], ['かもしか', 'Kamoshika'], ['イースト', 'East'], ['オリンピック', 'Olympic'],
        ['パノラマ', 'Panorama'], ['クレセント', 'Crescent'], ['クリフサイド', 'Cliffside'],
        ['ナイアガラ', 'Niagara'], ['エキサイター', 'Exciter'], ['ディスカバリー', 'Discovery'],
        ['レジェンダリー', 'Legendary'], ['プライマリーライン', 'Primary Line'],
        ['アンコール', 'Encore'], ['ビーフリー', 'Be Free'], ['ベアバレー', 'Bear Valley'], ['ヴィレッジロード', 'Village Road'],
        ['ハーネンカム', 'Hahnenkamm '], ['コネクション', 'Connection '], ['スーパー', 'Super '],
        ['サウス', 'South '], ['ダウンヒル', 'Downhill '], ['パーフェクター', 'Perfector '], ['ヒルサイド', 'Hillside '],
        ['ミドル', 'Middle '], ['メイン', 'Main '], ['モンキー', 'Monkey '], ['ラビット', 'Rabbit '],
        ['ワールドカップ', 'World Cup '], ['ファミリー', 'Family '], ['マンモス', 'Mammoth '],
        ['チューブスライダー', 'Tube Slider'], ['ソリエリア', 'Sled Area'],
        ['高速リフト', ' High-Speed'], ['ロマンスリフト', ' Romance'], ['ペアリフト', ' Pair'],
        ['クワッドリフト', ' Quad'], ['トリプルリフト', ' Triple'], ['ケーブル', ' Cable'],
        ['ゴンドラ', ' Gondola'], ['クワッド', ' Quad'], ['クワトロ', ' Quattro'],
        ['トリプル', ' Triple'], ['ペア', ' Pair'], ['リフト', ' Lift'], ['コース', ' Course'], ['ゲレンデ', ' Slope'],
        ['A線', ' Line A'], ['B線', ' Line B'], ['・', ' / ']
      ];
      for (const [ja, en] of dict) s = s.split(ja).join(en);
      s = s.replace(/第(\d+)/g, ' #$1').replace(/([A-Za-z0-9])\s*([AB])\b/g, '$1 $2');
      if (/[\u3040-\u30ff]/.test(s)) s = kanaToRomaji(s);
      return s.replace(/\s+/g, ' ').trim();
    }

    function formatMapLabel(txt, country) {
      if (!txt) return '';
      const parts = txt.split(',').map(x => x.trim()).filter(Boolean);
      if (country === 'CN') {
        let zh = parts.find(p => /[\u4e00-\u9fff]/.test(p));
        if (zh) return zh;
        const raw = parts[0] || '';
        const cnMap = { chair_lift: '吊椅纜車', drag_lift: '拖牽', gondola: '箱型纜車', cable_car: '纜車' };
        if (cnMap[raw]) return cnMap[raw];
        if (/^(A|B|C|D|E|F|G|H|J|K|L|UU)$/i.test(raw)) return `${raw.toUpperCase()}索`;
        return raw;
      }
      const pureEn = parts.find(p => /[A-Za-z]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(p));
      if (pureEn) return pureEn;
      if (country === 'JP') return jaToEnLabel(parts.find(p => /[A-Za-z]/.test(p)) || parts[0] || '');
      return parts.find(p => /[A-Za-z]/.test(p)) || parts[0] || '';
    }
