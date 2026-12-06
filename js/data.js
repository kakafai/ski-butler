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

    const FILTERS = [
      { id: 'all', zh: '全部 (45)', en: 'All (45)' },
      { id: 'hokkaido', zh: '北海道 (12)', en: 'Hokkaido (12)' },
      { id: 'honshu', zh: '日本本州 (16)', en: 'Honshu (16)' },
      { id: 'nz', zh: '紐西蘭 (5)', en: 'New Zealand (5)' },
      { id: 'ikon-eu', zh: 'Ikon 歐洲 (8)', en: 'Ikon Europe (8)' },
      { id: 'ikon-cn', zh: 'Ikon 中國 (3)', en: 'Ikon CN (3)' },
      { id: 'ikon-kr', zh: 'Ikon 韓國 (1)', en: 'Ikon KR (1)' }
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
        mapCardTitle: '全球精選雪場分佈地圖', mapCountBadge: '45 個雪場',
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
        mapCardTitle: 'Global Resort Map', mapCountBadge: '45 Resorts',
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
      hakuba47: { img: './data/maps/hakuba47.jpg', url: 'https://japanskiexperience.com/wp-content/uploads/2026/04/hakuba-47-goryu-trail-map-2526.pdf', capZh: 'Hakuba47・五龍聯通官方雪道圖（點擊放大原圖）', capEn: 'Hakuba47 & Goryu Official Trail Map' },
      happo: { img: './data/maps/happo.jpg?v=20261206', url: 'https://www.happo-one.jp/en/info/pamphlet/', capZh: '白馬八方尾根 26/27 官方高清雪道圖（點擊放大原圖）', capEn: 'Hakuba Happo-One 26/27 Official HD Trail Map' },
      iwatake: { img: './data/maps/iwatake.jpg?v=20261205b', url: 'https://iwatake-mountain-resort.com/wp-content/uploads/2026/02/2025_JAP_A4_ol_t_s.pdf', capZh: '白馬岩岳 25/26 官方雪道圖（點擊放大原圖）', capEn: 'Hakuba Iwatake 25/26 Official Trail Map' },
      tsugaike: { img: './data/maps/tsugaike.jpg', url: 'https://www.hakubavalley.com/en/weather_en/detail_tsugaike_en/', capZh: '栂池高原官方雪道圖（點擊放大原圖）', capEn: 'Tsugaike Mountain Resort Official Trail Map' },
      norikura: { img: './data/maps/norikura.jpg?v=20261205b', url: 'https://www.hakunori.com/cms/wp-content/themes/hakunori/img/hakunori_gelande_map2025_en.pdf', capZh: '白馬乗鞍・Cortina 25/26 聯通官方雪道圖（點擊放大原圖）', capEn: 'Hakuba Norikura & Cortina 25/26 Official Trail Map' },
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

    const OFFICIAL_MAP_BEARINGS = {
      asahidake: 68,
      asarigawa: 235,
      jigatake: 298,
      kashimayari: 265,
      goryu: 258,
      hakuba47: 214,
      happo: 270,
      iwatake: 292,
      tsugaike: 304,
      norikura: 304,
      cortina: 316,
      remarkables: 145,
      cardrona: -35,
      coronet: 5,
      mthutt: -38,
      treblecone: -105,
      songhua: 175,
      yongpyong: 195,
      zermatt: 185,
      stmoritz: 315,
      chamonix: 135,
      megeve: 205,
      ischgl: 180,
      kitzbuehel: 185,
      dolomiti: 0,
      aosta: 285
    };

    const RESORT_SECTORS = {
      asahidake: [
        { coords: [142.85411, 43.66359], zh: '旭岳山頂 2,291m (BC)', en: 'Mt. Asahidake 2,291m (BC)' },
        { coords: [142.83320, 43.66141], zh: '姿見の池 Sugatami BC', en: 'Sugatami Pond BC' },
        { coords: [142.79888, 43.65306], zh: '山麓基地 Sanroku Base', en: 'Sanroku Base' }
      ],
      teine: [
        { coords: [141.19684, 43.07535], zh: '高地區 Highland', en: 'Highland Zone' },
        { coords: [141.21107, 43.09509], zh: '奧林匹亞 Olympia', en: 'Olympia Zone' }
      ],
      kokusai: [
        { coords: [141.05911, 43.06889], zh: '山頂 Summit', en: 'Summit' },
        { coords: [141.08222, 43.07160], zh: '山麓 Ski Center', en: 'Base Center' }
      ],
      moiwa: [
        { coords: [140.63274, 42.86229], zh: '山頂 Summit', en: 'Summit' },
        { coords: [140.63087, 42.84880], zh: '山麓 Base Lodge', en: 'Base Lodge' }
      ],
      tomamu: [
        { coords: [142.59856, 43.07691], zh: 'Tomamu Mountain', en: 'Tomamu Mountain' },
        { coords: [142.63030, 43.07324], zh: 'Tower Mountain', en: 'Tower Mountain' }
      ],
      kamui: [
        { coords: [142.21230, 43.69528], zh: '山頂 Summit', en: 'Summit' },
        { coords: [142.20554, 43.70898], zh: '北面粉雪 North Bowl', en: 'North Bowl' },
        { coords: [142.18762, 43.70490], zh: '山麓 Center House', en: 'Center House' }
      ],
      kiroro: [
        { coords: [141.02670, 43.05667], zh: '朝里岳 Asari', en: 'Asari Peak' },
        { coords: [141.01937, 43.07234], zh: '長峰岳 Nagamine', en: 'Nagamine Peak' },
        { coords: [140.99068, 43.06751], zh: '山麓 Mountain Center', en: 'Mountain Center' }
      ],
      sahoro: [
        { coords: [142.78875, 43.18532], zh: '北面粉雪 North', en: 'North Slope' },
        { coords: [142.78355, 43.17417], zh: '山頂 Summit', en: 'Summit' },
        { coords: [142.80775, 43.17423], zh: '山麓 Base', en: 'Base' }
      ],
      bankei: [
        { coords: [141.27253, 43.02583], zh: '西面 West', en: 'West Area' },
        { coords: [141.28117, 43.02632], zh: '東面 East', en: 'East Area' },
        { coords: [141.27853, 43.03045], zh: '山麓 Center Lodge', en: 'Center Lodge' }
      ],
      tenguyama: [
        { coords: [140.96954, 43.16889], zh: '山頂 Summit', en: 'Summit' },
        { coords: [140.97510, 43.17781], zh: '山麓 Base', en: 'Base' }
      ],
      appi: [
        { coords: [140.96028, 39.97816], zh: '前森山頂 Maemori', en: 'Maemori Summit' },
        { coords: [140.96414, 39.97506], zh: '西森 Nishimori', en: 'Nishimori' },
        { coords: [140.98163, 39.98607], zh: 'ザイラー Sailer', en: 'Sailer' },
        { coords: [140.97137, 40.00062], zh: '中央 Central', en: 'Central' }
      ],
      zao: [
        { coords: [140.42774, 38.15973], zh: '天堂・樹冰 Paradise', en: 'Paradise / Juhyo' },
        { coords: [140.41530, 38.16577], zh: '中央 Chuo', en: 'Chuo' },
        { coords: [140.41397, 38.14928], zh: '烏托邦 Utopia', en: 'Utopia' },
        { coords: [140.39474, 38.16110], zh: '橫倉 Yokokura', en: 'Yokokura' },
        { coords: [140.39820, 38.17312], zh: '竜山 Ryuzan', en: 'Ryuzan' }
      ],
      arai: [
        { coords: [138.13858, 36.99319], zh: '膳棚 Zendana', en: 'Zendana' },
        { coords: [138.14753, 36.98937], zh: '小毛無 Kogenashi', en: 'Kogenashi' },
        { coords: [138.18020, 36.99084], zh: '山麓 Village', en: 'Village' }
      ],
      suginohara: [
        { coords: [138.11570, 36.87658], zh: '三田原 Mitahara', en: 'Mitahara' },
        { coords: [138.15699, 36.85565], zh: '杉之原 Suginohara', en: 'Suginohara' }
      ],
      madarao: [
        { coords: [138.27531, 36.84133], zh: '山頂 Summit', en: 'Summit' },
        { coords: [138.27069, 36.84756], zh: '水晶碗 Crystal Bowl', en: 'Crystal Bowl' },
        { coords: [138.28478, 36.85041], zh: '山麓 Base', en: 'Base' }
      ],
      mtt: [
        { coords: [138.94608, 36.81565], zh: '天神峠 Tenjin-toge', en: 'Tenjin-toge' },
        { coords: [138.95462, 36.81621], zh: '高倉山 Takakura', en: 'Takakura' },
        { coords: [138.94975, 36.81820], zh: '天神平 Tenjindaira', en: 'Tenjindaira' }
      ],
      yokoteyama: [
        { coords: [138.5230, 36.6665], zh: '橫手山 Yokoteyama', en: 'Yokoteyama' },
        { coords: [138.5320, 36.6605], zh: '渋峠 Shibutoge', en: 'Shibutoge' },
        { coords: [138.5045, 36.6870], zh: '熊の湯 Kumanoyu', en: 'Kumanoyu' }
      ],
      jigatake: [
        { coords: [137.79052, 36.56282], zh: '山頂 Summit', en: 'Summit' },
        { coords: [137.80272, 36.55894], zh: '山麓 Base', en: 'Base' }
      ],
      hakuba47: [
        { coords: [137.8235, 36.6785], zh: 'Hakuba47', en: 'Hakuba47' },
        { coords: [137.8145, 36.6635], zh: '五龍 Alps-daira', en: 'Goryu Alps-daira' }
      ],
      norikura: [
        { coords: [137.8730, 36.7665], zh: '乗鞍 Norikura', en: 'Norikura' },
        { coords: [137.8825, 36.7815], zh: '白馬Cortina', en: 'Hakuba Cortina' }
      ],
      asarigawa: [
        { coords: [141.01557, 43.13120], zh: '山頂 Purple Summit', en: 'Purple Summit' },
        { coords: [141.02862, 43.14093], zh: '中段 Green / Red', en: 'Green / Red Mid' },
        { coords: [141.03640, 43.14419], zh: '朝里川基地 Center Base', en: 'Center Base' }
      ],
      goryu: [
        { zh: '五龍 Alps-daira', en: 'Goryu Alps-daira', coords: [137.8145, 36.6635] },
        { zh: '五龍 Toomi 基地', en: 'Goryu Toomi', coords: [137.8325, 36.6635] },
        { zh: '五龍 Iimori 飯森', en: 'Goryu Iimori', coords: [137.8355, 36.6675] },
        { zh: 'Hakuba47', en: 'Hakuba47', coords: [137.8235, 36.6785] }
      ],
      cortina: [
        { zh: '白馬Cortina', en: 'Hakuba Cortina', coords: [137.8825, 36.7815] },
        { zh: '乗鞍 Norikura', en: 'Norikura', coords: [137.8730, 36.7665] }
      ],
      tsugaike: [
        { zh: '栂の森 Tsuga-no-mori', en: 'Tsuga-no-mori', coords: [137.8345, 36.7655] },
        { zh: 'ハンの木 Han-no-ki', en: 'Han-no-ki', coords: [137.8485, 36.7555] },
        { zh: '鐘の鳴る丘 Base', en: 'Kane-no-naru-oka', coords: [137.8655, 36.7485] }
      ],
            happo: [
        { coords: [137.8158, 36.6975], zh: '兎平 Usagidaira', en: 'Usagidaira' },
        { coords: [137.8085, 36.7010], zh: '黒菱 Kurobishi', en: 'Kurobishi' },
        { coords: [137.8385, 36.6982], zh: '名木山 Nakiyama', en: 'Nakiyama' },
        { coords: [137.8310, 36.7102], zh: '咲花 Sakka', en: 'Sakka' }
      ],
      kashimayari: [
        { coords: [137.8249, 36.5968], zh: '中央 Central', en: 'Central' },
        { coords: [137.8383, 36.5945], zh: '中綱 Nakatsuna', en: 'Nakatsuna' }
      ],
      iwatake: [
        { zh: '山頂 Mountain Harbor', en: 'Mountain Harbor', coords: [137.8395, 36.7290] },
        { zh: '岩岳後碗 Iwatake Back Bowl', en: 'Iwatake Back Bowl', coords: [137.8330, 36.7325] },
        { zh: '山麓 Noah Base', en: 'Noah Base', coords: [137.8555, 36.7175] }
      ],
      niseko: [
        { zh: '安努普利 Annupuri', en: 'Annupuri', coords: [140.6540, 42.8565] },
        { zh: '新雪谷村 Village', en: 'Niseko Village', coords: [140.6730, 42.8560] },
        { zh: '比羅夫 Hirafu', en: 'Grand Hirafu', coords: [140.6880, 42.8675] },
        { zh: '花園 Hanazono', en: 'Hanazono', coords: [140.6955, 42.8840] }
      ],
      shiga: [
        { zh: '奧志賀 Okushiga', en: 'Okushiga', coords: [138.5230, 36.7740] },
        { zh: '燒額山 Yakebitai', en: 'Yakebitaiyama', coords: [138.5230, 36.7500] },
        { zh: '一の瀬 Ichinose', en: 'Ichinose', coords: [138.5167, 36.7370] },
        { zh: '高天ヶ原 Takamagahara', en: 'Takamagahara', coords: [138.5094, 36.7299] },
        { zh: '寺小屋 Terakoya', en: 'Terakoya', coords: [138.5234, 36.7302] },
        { zh: '東館山 Higashitateyama', en: 'Higashitateyama', coords: [138.5154, 36.7276] },
        { zh: '西館山 Nishitateyama', en: 'Nishitateyama', coords: [138.5061, 36.7318] },
        { zh: 'ブナ平 Bunadaira', en: 'Bunadaira', coords: [138.5045, 36.7228] },
        { zh: '巨人雪場 Giant', en: 'Giant', coords: [138.4964, 36.7166] },
        { zh: '蓮池 Hasuike', en: 'Hasuike', coords: [138.4922, 36.7144] },
        { zh: '丸池 Maruike', en: 'Maruike', coords: [138.4890, 36.7154] },
        { zh: '熊の湯 Kumanoyu', en: 'Kumanoyu', coords: [138.4955, 36.6795] },
        { zh: '橫手山 Yokoteyama', en: 'Yokoteyama', coords: [138.5170, 36.6730] },
        { zh: '渋峠 Shibutoge', en: 'Shibutoge', coords: [138.5260, 36.6660] }
      ],
      rusutsu: [
        { zh: 'West Mt.', en: 'West Mt.', coords: [140.9035, 42.7500] },
        { zh: 'East Mt.', en: 'East Mt.', coords: [140.9200, 42.7420] },
        { zh: 'Mt. Isola', en: 'Mt. Isola', coords: [140.9270, 42.7175] }
      ],
      nekoma: [
        { zh: '北ゲート North', en: 'North Gate', coords: [140.0365, 37.6200] },
        { zh: '南ゲート South', en: 'South Gate', coords: [140.0360, 37.5960] }
      ],
      furano: [
        { zh: '富良野區 Furano', en: 'Furano Zone', coords: [142.3330, 43.3290] },
        { zh: '北之峰區 Kitanomine', en: 'Kitanomine Zone', coords: [142.3490, 43.3385] }
      ],
      beidahu: [
        { zh: '南樓山', en: 'Nanlou Peak', coords: [126.6430, 43.4105] },
        { zh: '大頂子山', en: 'Dadingzi Peak', coords: [126.6040, 43.4015] },
        { zh: '西南岔 M/O索', en: 'Xinan Cha (M/O)', coords: [126.5860, 43.4135] }
      ],
      yongpyong: [
        { zh: '發旺山 Rainbow', en: 'Dragon Peak (Rainbow)', coords: [128.6700, 37.6145] },
        { zh: 'Gold 區', en: 'Gold Zone', coords: [128.6865, 37.6305] },
        { zh: '主基地區 Base', en: 'Base (Red / Green / Yellow)', coords: [128.6795, 37.6415] }
      ],
      zermatt: [
        { zh: 'Sunnegga – Rothorn (CH)', en: 'Sunnegga – Rothorn (CH)', coords: [7.7810, 46.0170] },
        { zh: 'Gornergrat (CH)', en: 'Gornergrat (CH)', coords: [7.7720, 45.9870] },
        { zh: 'Glacier Paradise (CH)', en: 'Glacier Paradise (CH)', coords: [7.7216, 45.9550] },
        { zh: 'Testa Grigia · CH/IT Border', en: 'Testa Grigia · CH/IT Border', coords: [7.7075, 45.9355] },
        { zh: 'Breuil-Cervinia (IT)', en: 'Breuil-Cervinia (IT)', coords: [7.6380, 45.9350] },
        { zh: 'Valtournenche (IT)', en: 'Valtournenche (IT)', coords: [7.6240, 45.8960] }
      ],
      stmoritz: [
        { zh: 'Piz Nair', en: 'Piz Nair', coords: [9.7920, 46.5080] },
        { zh: 'Corviglia', en: 'Corviglia', coords: [9.8194, 46.5048] },
        { zh: 'Marguns', en: 'Marguns', coords: [9.8260, 46.5165] },
        { zh: 'Suvretta', en: 'Suvretta', coords: [9.8120, 46.4910] }
      ],
      chamonix: [
        { zh: 'Brévent', en: 'Brévent', coords: [6.8375, 45.9332] },
        { zh: 'Flégère', en: 'Flégère', coords: [6.8855, 45.9605] },
        { zh: 'Grands Montets', en: 'Grands Montets', coords: [6.9560, 45.9650] },
        { zh: 'Le Domaine de Balme', en: 'Le Domaine de Balme', coords: [6.9680, 46.0200] },
        { zh: 'Les Houches', en: 'Les Houches', coords: [6.7860, 45.8820] }
      ],
      megeve: [
        { zh: 'Rochebrune', en: 'Rochebrune', coords: [6.6250, 45.8390] },
        { zh: 'Côte 2000', en: 'Côte 2000', coords: [6.6480, 45.8190] },
        { zh: 'Mont d\'Arbois', en: 'Mont d\'Arbois', coords: [6.6480, 45.8510] },
        { zh: 'Mont Joly', en: 'Mont Joly', coords: [6.6845, 45.8335] },
        { zh: 'Saint-Gervais · Bettex', en: 'Saint-Gervais · Bettex', coords: [6.6950, 45.8710] },
        { zh: 'Saint-Nicolas de Véroce', en: 'Saint-Nicolas de Véroce', coords: [6.7050, 45.8400] },
        { zh: 'Jaillet · Combloux', en: 'Jaillet · Combloux', coords: [6.6050, 45.8640] },
        { zh: 'La Giettaz', en: 'La Giettaz', coords: [6.5420, 45.8620] }
      ],
      ischgl: [
        { zh: 'Idalp (AT)', en: 'Idalp (AT)', coords: [10.3170, 46.9825] },
        { zh: 'Pardatschgrat (AT)', en: 'Pardatschgrat (AT)', coords: [10.3241, 46.9916] },
        { zh: 'Palinkopf (AT)', en: 'Palinkopf (AT)', coords: [10.3094, 46.9507] },
        { zh: 'Piz Val Gronda (AT)', en: 'Piz Val Gronda (AT)', coords: [10.2912, 46.9236] },
        { zh: 'Greitspitz · AT/CH Border', en: 'Greitspitz · AT/CH Border', coords: [10.3342, 46.9701] },
        { zh: 'Alp Trida (CH)', en: 'Alp Trida (CH)', coords: [10.3752, 46.9783] },
        { zh: 'Samnaun (CH)', en: 'Samnaun (CH)', coords: [10.3747, 46.9514] }
      ],
      kitzbuehel: [
        { zh: 'Hahnenkamm', en: 'Hahnenkamm', coords: [12.3725, 47.4268] },
        { zh: 'Kirchberg · Maierl', en: 'Kirchberg · Maierl', coords: [12.3459, 47.4198] },
        { zh: 'Pengelstein', en: 'Pengelstein', coords: [12.3480, 47.3906] },
        { zh: 'Jochberg', en: 'Jochberg', coords: [12.3905, 47.3474] },
        { zh: 'Resterhöhe · Pass Thurn', en: 'Resterhöhe · Pass Thurn', coords: [12.3862, 47.3130] },
        { zh: 'Kitzbüheler Horn', en: 'Kitzbüheler Horn', coords: [12.4293, 47.4668] }
      ],
      dolomiti: [
        { zh: 'Val Gardena · Selva', en: 'Val Gardena · Selva', coords: [11.7617, 46.5533] },
        { zh: 'Seceda · Ortisei', en: 'Seceda · Ortisei', coords: [11.7243, 46.5979] },
        { zh: 'Alta Badia · Corvara', en: 'Alta Badia · Corvara', coords: [11.8715, 46.5487] },
        { zh: 'La Villa · Piz La Ila', en: 'La Villa · Piz La Ila', coords: [11.9061, 46.5655] },
        { zh: 'Arabba · Porta Vescovo', en: 'Arabba · Porta Vescovo', coords: [11.8720, 46.4943] },
        { zh: 'Val di Fassa · Canazei', en: 'Val di Fassa · Canazei', coords: [11.8013, 46.4822] }
      ],
      aosta: [
        { zh: 'Plan Chécrouit', en: 'Plan Chécrouit', coords: [6.9462, 45.7909] },
        { zh: 'Col Chécrouit', en: 'Col Chécrouit', coords: [6.9236, 45.7827] },
        { zh: 'Cresta Youla · Arp', en: 'Cresta Youla · Arp', coords: [6.9110, 45.7732] },
        { zh: 'Val Veny · Zerotta', en: 'Val Veny · Zerotta', coords: [6.9396, 45.7988] },
        { zh: 'Skyway Monte Bianco', en: 'Skyway Monte Bianco', coords: [6.9500, 45.8290] }
      ]
    };

    const RESORT_SHUTTLES = {
      shiga: [
        {
          zh: '免費接駁巴 · 國道292 (中央 ↔ 熊の湯・橫手山)',
          en: 'Free Shuttle Bus · Route 292 (Central ↔ Yokoteyama)',
          coords: [
            [138.4922, 36.7172], [138.4932, 36.7135], [138.4918, 36.7090],
            [138.4926, 36.7042], [138.4942, 36.6995], [138.4950, 36.6948],
            [138.4946, 36.6902], [138.4956, 36.6858], [138.4962, 36.6838],
            [138.4998, 36.6836], [138.5045, 36.6808], [138.5096, 36.6778]
          ]
        }
      ],
      chamonix: [
        {
          zh: 'Free Chamonix Ski Bus · 谷底接駁車 (Les Houches ↔ Brévent/Flégère ↔ Grands Montets ↔ Balme)',
          en: 'Free Chamonix Ski Bus (Les Houches ↔ Brévent/Flégère ↔ Grands Montets ↔ Balme)',
          coords: [
            [6.7985, 45.8905], [6.8150, 45.8980], [6.8380, 45.9080],
            [6.8560, 45.9175], [6.8685, 45.9237], [6.8780, 45.9345],
            [6.8855, 45.9445], [6.8990, 45.9560], [6.9150, 45.9680],
            [6.9260, 45.9810], [6.9308, 45.9808], [6.9380, 45.9935],
            [6.9475, 46.0038]
          ]
        }
      ],
      megeve: [
        {
          zh: 'Free Meg\'Bus · 免費雪巴 (Jaillet ↔ Megève ↔ Rochebrune ↔ Mont d\'Arbois)',
          en: 'Free Meg\'Bus Shuttle (Jaillet ↔ Megève ↔ Rochebrune ↔ Mont d\'Arbois)',
          coords: [
            [6.6145, 45.8620], [6.6168, 45.8588], [6.6176, 45.8567],
            [6.6225, 45.8495], [6.6265, 45.8528], [6.6330, 45.8560],
            [6.6380, 45.8655], [6.6410, 45.8752]
          ]
        }
      ],
      kitzbuehel: [
        {
          zh: 'Free KitzSki Bus · 免費雪巴 (Kitzbüheler Horn ↔ Hahnenkamm ↔ Fleckalm · Kirchberg)',
          en: 'Free KitzSki Bus (Kitzbüheler Horn ↔ Hahnenkamm ↔ Fleckalm · Kirchberg)',
          coords: [
            [12.3949, 47.4502], [12.3922, 47.4468], [12.3894, 47.4432],
            [12.3755, 47.4472], [12.3560, 47.4505], [12.3351, 47.4504]
          ]
        }
      ]
    };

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

    const NZ_CARPARKS = {
      remarkables: [
        { coords: [168.8146, -45.0531], kind: 'info', nameZh: 'The Remarkables Ticket & Guest Services', nameEn: 'Remarkables Ticket & Guest Services', noteZh: '主基地大樓票務、租具及 Ikon Pass 核驗處。', noteEn: 'Main Base Building ticket desk, rentals & Ikon Pass support.' },
        { coords: [168.8063, -45.0453], nameZh: 'Homeward / Outward Bound 接駁巴上車點', nameEn: 'Homeward / Outward Bound Shuttle Pick-up', noteZh: '兩條黑色滑出雪道（Homeward Bound & Outward Bound）終點直落上山公路，可乘免費接駁巴返回主基地大樓。', noteEn: 'Free resort shuttle pick-up at the bottom of Homeward Bound & Outward Bound off-piste ski-out runs back to Base.' },
        { coords: [168.8142, -45.0528], nameZh: '主基地停車場（Carpool 3+）', nameEn: 'Base Car Park (Carpool 3+)', noteZh: '3 人或以上共乘可泊頂部主基地，否則泊下層 Car Park 4 搭免費接駁巴上山。', noteEn: 'Top base parking reserved for 3+ carpool; lower lots served by free mountain shuttle.' }
      ],
      cardrona: [
        { coords: [168.9495, -44.8722], kind: 'info', nameZh: 'Cardrona Ticket & Guest Services', nameEn: 'Cardrona Ticket & Guest Services', noteZh: 'Base Building 售票處、自助取票機及雪場資訊中心。', noteEn: 'Base Building ticket office, kiosks & guest services.' },
        { coords: [168.9498, -44.8726], nameZh: 'Cardrona 主基地停車場', nameEn: 'Cardrona Base Car Park', noteZh: '鄰近 Base Building 與 McDougall\'s 吊車；旺季建議早到或改泊 Valley View。', noteEn: 'Main car park beside Base Building & McDougall\'s Chondola.' },
        { coords: [168.9636, -44.8756], nameZh: 'Valley View 停車場（Ski-in/out）', nameEn: 'Valley View Car Park (Ski-in/out)', noteZh: '直接滑落停車場旁嘅 Valley View 吊椅與 Little Meg 咖啡店，免迫主基地。', noteEn: 'Ski straight to Valley View Chairlift & Little Meg café without base crowds.' }
      ],
      coronet: [
        { coords: [168.7362, -44.9273], kind: 'info', nameZh: 'Coronet Peak Ticket & Guest Services', nameEn: 'Coronet Peak Ticket & Guest Services', noteZh: '主基地大樓票務處、租具及 Ikon Pass 支援。', noteEn: 'Base Building ticket desk, rentals & Ikon Pass support.' },
        { coords: [168.7365, -44.9278], nameZh: 'Coronet Peak 基地停車場', nameEn: 'Coronet Peak Base Car Park', noteZh: '皇后鎮出發約 20 分鐘全柏油路；下層停車場設全日免費接駁巴直達基地。', noteEn: '20 min sealed road from Queenstown; free shuttle loops from lower lots to Base.' }
      ],
      mthutt: [
        { coords: [171.5404, -43.4953], kind: 'info', nameZh: 'Mt Hutt Ticket & Guest Services', nameEn: 'Mt Hutt Ticket & Guest Services', noteZh: '主基地大樓票務、租具及 Ikon Pass 服務處。', noteEn: 'Base Building ticket office, rentals & Ikon Pass support.' },
        { coords: [171.5408, -43.4956], nameZh: 'Mt Hutt 基地停車場（1,610m）', nameEn: 'Mt Hutt Base Car Park (1,610m)', noteZh: '850 個車位，鄰近主基地大樓與 Summit Six 吊椅；降雪日必須攜帶雪鏈。', noteEn: '850 spaces right beside Base Building & Summit Six Chair; carry chains on snow days.' }
      ],
      treblecone: [
        { coords: [168.8964, -44.6327], kind: 'info', nameZh: 'Treble Cone Ticket & Guest Services', nameEn: 'Treble Cone Ticket & Guest Services', noteZh: 'Home Basin 主基地售票處與租具中心。', noteEn: 'Home Basin Base ticket desk & guest services.' },
        { coords: [168.8968, -44.6331], nameZh: 'Treble Cone 基地停車場', nameEn: 'Treble Cone Base Car Park', noteZh: 'Home Basin Express 山腳旁；上山碎石路降雪日必須帶雪鏈，可於山腳搭免費接駁車。', noteEn: 'Beside Home Basin Express base; carry chains on the unsealed access road.' }
      ],
      niseko: [
        { coords: [140.7018, 42.8648], kind: 'info', nameZh: 'Hirafu Welcome Center Ticket & Info', nameEn: 'Hirafu Welcome Center Ticket & Info', noteZh: '比羅夫主纜車站山腳中心！可辦理 All-Mountain / Ikon Pass 換領、查詢雪崩 Gate 狀態。', noteEn: 'Grand Hirafu main ticket & info hub for All-Mountain / Ikon Pass & gate status.' },
        { coords: [140.6994, 42.8922], kind: 'info', nameZh: 'Hanazono 308 Ticket & Info', nameEn: 'Hanazono 308 Ticket & Info', noteZh: '花園 308 主大樓售票與資訊處，緊鄰 Symphony Gondola。', noteEn: 'Hanazono 308 base ticket & info center beside Symphony Gondola.' },
        { coords: [140.6842, 42.8470], kind: 'info', nameZh: 'Niseko Village Gondola Ticket & Info', nameEn: 'Niseko Village Gondola Ticket & Info', noteZh: '新雪谷村 Hilton 旁主吊車站售票處。', noteEn: 'Niseko Village Gondola base ticket & info desk.' },
        { coords: [140.6486, 42.8482], kind: 'info', nameZh: 'Annupuri Center House Ticket & Info', nameEn: 'Annupuri Center House Ticket & Info', noteZh: '安努普利 Nook Annupuri 售票與資訊處，直達 Annupuri Gondola。', noteEn: 'Nook Annupuri ticket & info desk beside Annupuri Gondola.' },
        { coords: [140.7012, 42.8642], nameZh: '比羅夫 Hirafu 停車場', nameEn: 'Grand Hirafu Parking', noteZh: 'Ace / King Gondola 山腳停車場，旺季建議 08:15 前到。', noteEn: 'Base parking at Grand Hirafu; arrive early on powder mornings.' },
        { coords: [140.6988, 42.8917], nameZh: '花園 Hanazono 308 免費停車場', nameEn: 'Hanazono 308 Free Parking', noteZh: '花園 308 超大免費停車場，自駕首選（比比羅夫易泊得多）。', noteEn: 'Large free car park at Hanazono 308 — easiest self-drive base.' },
        { coords: [140.6848, 42.8465], nameZh: '新雪谷村 Niseko Village 免費停車場', nameEn: 'Niseko Village Free Parking', noteZh: 'Hilton 與 Niseko Village Gondola 旁免費日歸停車場。', noteEn: 'Free day parking beside Hilton & Niseko Village Gondola.' },
        { coords: [140.6480, 42.8478], nameZh: '安努普利 Annupuri 免費停車場', nameEn: 'Annupuri Free Parking', noteZh: '安努普利纜車站免費大停車場，泊完即上山。', noteEn: 'Free base car park right at Annupuri Gondola.' }
      ],
      furano: [
        { coords: [142.36009, 43.34397], kind: 'info', nameZh: '北の峰 Kitanomine Ticket & Info', nameEn: 'Kitanomine Terminal Ticket & Info', noteZh: '北之峰吊車站主票務與資訊處，近市區民宿區。', noteEn: 'Kitanomine Gondola terminal ticket & info desk.' },
        { coords: [142.35382, 43.32608], kind: 'info', nameZh: '富良野區 Furano Ropeway Ticket & Info', nameEn: 'Furano Ropeway Ticket & Info', noteZh: '富良野 101 人大纜車站售票處（新富良野王子大酒店旁）。', noteEn: 'Furano Ropeway base ticket & info desk beside New Furano Prince Hotel.' },
        { coords: [142.3598, 43.3436], nameZh: '北の峰免費停車場', nameEn: 'Kitanomine Free Parking', noteZh: '北之峰吊車站前免費大型停車場。', noteEn: 'Large free car park right outside Kitanomine Gondola.' },
        { coords: [142.3530, 43.3252], nameZh: '富良野纜車站免費停車場', nameEn: 'Furano Ropeway Free Parking', noteZh: '富良野大纜車站底免費停車場。', noteEn: 'Free car park at Furano Ropeway base.' }
      ],
      rusutsu: [
        { coords: [140.8999, 42.7495], kind: 'info', nameZh: 'Rusutsu Resort Ticket & Info', nameEn: 'Rusutsu Resort Ticket & Info', noteZh: '留壽都主大樓售票與資訊處，同時連接西山與東山纜車。', noteEn: 'Main Rusutsu Resort ticket & info center linking West & East Gondolas.' },
        { coords: [140.8991, 42.7490], nameZh: '留壽都日歸大停車場', nameEn: 'Rusutsu Day Parking', noteZh: '西山／東山纜車站對面大型停車場。', noteEn: 'Large day car park right across from West & East Gondolas.' }
      ],
      teine: [
        { coords: [141.21114, 43.09503], kind: 'info', nameZh: 'Olympia Ski Center Ticket & Info（下區）', nameEn: 'Olympia Ski Center Ticket & Info (Lower)', noteZh: '手稻下區 Olympia 主中心票務、租具及初學者基地（緊鄰 Eight Gondola）。', noteEn: 'Teine lower Olympia Ski Center ticket, rentals & beginner base beside Eight Gondola.' },
        { coords: [141.20426, 43.08405], kind: 'info', nameZh: 'Highland Ski Center Ticket & Info（上區）', nameEn: 'Highland Ski Center Ticket & Info (Upper)', noteZh: '手稻上區 Highland 主大樓售票與資訊處，直上 Summit Express 及冬奧賽道。', noteEn: 'Teine upper Highland Ski Center ticket & info desk beside Summit Express.' },
        { coords: [141.2108, 43.0948], nameZh: '手稻 Olympia 免費大停車場（下區）', nameEn: 'Teine Olympia Free Parking (Lower)', noteZh: '下區 Olympia Ski Center 前超大免費停車場，鄰近白樺初級道與 Eight Gondola。', noteEn: 'Large free car park at lower Olympia base beside Eight Gondola.' },
        { coords: [141.2035, 43.0845], nameZh: '手稻 Highland 免費停車場（上區）', nameEn: 'Teine Highland Free Parking (Upper)', noteZh: '上區 Highland Ski Center 旁免費停車場，自駕直上高海拔粉雪區最快。', noteEn: 'Upper Highland base free parking right beside Summit Express.' }
      ],
      kokusai: [
        { coords: [141.08247, 43.07157], kind: 'info', nameZh: '札幌國際 Ski Center Ticket & Info', nameEn: 'Sapporo Kokusai Ticket & Info', noteZh: '主滑雪中心售票與資訊處，直達 Sky Cabin 8 吊廂。', noteEn: 'Main Ski Center ticket & info desk beside Sky Cabin 8 Gondola.' },
        { coords: [141.0818, 43.0713], nameZh: '札幌國際免費大停車場', nameEn: 'Sapporo Kokusai Free Parking', noteZh: '可停 2,000+ 輛車嘅免費大停車場。', noteEn: 'Huge free base parking lot right outside the Ski Center.' }
      ],
      moiwa: [
        { coords: [140.63078, 42.84883], kind: 'info', nameZh: 'Niseko Moiwa Ticket & Info', nameEn: 'Niseko Moiwa Ticket & Info', noteZh: '藻岩山腳 Lodge 售票與資訊處，緊鄰 Quad Lift。', noteEn: 'Moiwa Base Lodge ticket & info desk beside Quad Lift.' },
        { coords: [140.6305, 42.8485], nameZh: 'Moiwa 免費停車場', nameEn: 'Niseko Moiwa Free Parking', noteZh: '纜車站正門免費停車場，泊車極方便。', noteEn: 'Convenient free parking right beside the base lodge.' }
      ],
      tomamu: [
        { coords: [142.6236, 43.0653], kind: 'info', nameZh: 'Resort Center Ticket & Info', nameEn: 'Resort Center Ticket & Info', noteZh: '星野 Tomamu 滑雪中心票務、租具及粉雪登記處。', noteEn: 'Hoshino Tomamu Resort Center ticket, rentals & powder desk.' },
        { coords: [142.6229, 43.0647], nameZh: 'Tomamu Resort Center 免費停車場', nameEn: 'Tomamu Resort Center Parking', noteZh: 'Resort Center 與雲海吊車站旁免費停車場。', noteEn: 'Free parking beside Resort Center & Unkai Gondola.' }
      ],
      kamui: [
        { coords: [142.18674, 43.70384], kind: 'info', nameZh: 'Kamui Center House Ticket & Info', nameEn: 'Kamui Center House Ticket & Info', noteZh: '神居滑雪場山腳中心大樓售票與資訊處，直上 Kamui Gondola。', noteEn: 'Base Center House ticket & info desk right at Kamui Gondola bottom.' },
        { coords: [142.1869, 43.7043], nameZh: '神居免費大停車場', nameEn: 'Kamui Ski Links Free Parking', noteZh: '旭川市區約 30 分鐘，山腳 Center House 前超大免費停車場。', noteEn: 'Large free base parking 30 min from Asahikawa right outside Center House.' }
      ],
      kiroro: [
        { coords: [140.9910, 43.0678], kind: 'info', nameZh: 'Mountain Center Ticket & Info', nameEn: 'Mountain Center Ticket & Info', noteZh: 'Kiroro Mountain Center 售票與資訊處，緊鄰 Kiroro Gondola。', noteEn: 'Mountain Center ticket & info desk at Kiroro Gondola base.' },
        { coords: [140.9902, 43.0672], nameZh: 'Kiroro 免費大停車場', nameEn: 'Kiroro Base Free Parking', noteZh: 'Mountain Center 正門免費大型停車場。', noteEn: 'Large free base car park outside Mountain Center.' }
      ],
      sahoro: [
        { coords: [142.80799, 43.17472], kind: 'info', nameZh: 'Sahoro Gondola Station Ticket & Info', nameEn: 'Sahoro Gondola Station Ticket & Info', noteZh: '佐幌纜車站售票與資訊處，緊鄰 Club Med。', noteEn: 'Sahoro Gondola base ticket & info office.' },
        { coords: [142.8072, 43.1739], nameZh: 'Sahoro 免費停車場', nameEn: 'Sahoro Free Parking', noteZh: '纜車站山腳免費停車場。', noteEn: 'Free base car park beside Sahoro Gondola.' }
      ],
      bankei: [
        { coords: [141.28033, 43.03076], kind: 'info', nameZh: 'Bankei Center Lodge Ticket & Info', nameEn: 'Bankei Center Lodge Ticket & Info', noteZh: '盤溪中心大樓售票與夜滑票務處。', noteEn: 'Center Lodge ticket & night-ski info desk.' },
        { coords: [141.2814, 43.0298], nameZh: '盤溪滑雪場停車場', nameEn: 'Sapporo Bankei Parking', noteZh: '札幌市中心僅 20 分鐘，山腳大型停車場。', noteEn: 'Large base parking 20 min from central Sapporo.' }
      ],
      asahidake: [
        { coords: [142.79888, 43.65306], kind: 'info', nameZh: '旭岳纜車山麓站 Ticket & Info', nameEn: 'Asahidake Ropeway Base Ticket & Info', noteZh: '大雪山旭岳 101 人大型纜車山麓站售票處、雪具租借與登山屆提交處。', noteEn: 'Asahidake Ropeway Sanroku Station ticket office, rentals & backcountry registration.' },
        { coords: [142.79954, 43.65204], kind: 'info', nameZh: '旭岳遊客中心 Visitor Center (BC 氣象＆登山情報)', nameEn: 'Asahidake Visitor Center (BC Info & Conditions)', noteZh: '大雪山官方遊客中心，提供即時高山氣象、雪崩風險及行山 Backcountry 路線諮詢。', noteEn: 'Official Daisetsuzan Visitor Center for alpine weather, snowpack & backcountry touring info.' },
        { coords: [142.79907, 43.65184], nameZh: '旭岳山麓站正門停車場（¥500/日）', nameEn: 'Asahidake Ropeway Main Parking (¥500)', noteZh: '緊鄰纜車山麓站入口，上落裝備最方便。', noteEn: 'Main car park right outside the Ropeway base station.' },
        { coords: [142.79822, 43.65280], nameZh: '旭岳山麓西側停車場', nameEn: 'Asahidake West Base Parking', noteZh: '纜車站西側大型泊車區，旺季粉雪日建議早到。', noteEn: 'West base parking lot beside the Ropeway station.' },
        { coords: [142.83320, 43.66141], kind: 'peak', nameZh: '姿見の池 (1,680m · BC 起步點)', nameEn: 'Sugatami Pond (1,680m · BC Entry)', noteZh: '由姿見駅上皮行山約 30 分鐘抵達，地獄谷噴氣孔就在旁，切勿靠近高溫硫磺裂口。', noteEn: '~30 min skin from Sugatami Station beside active fumaroles; stay clear of hot vents.' },
        { coords: [142.83991, 43.66120], kind: 'peak', nameZh: 'P-6 標柱 (1,825m · 六合目)', nameEn: 'P-6 Marker (1,825m · 6th Station)', noteZh: '六合目登山稜線標柱，開始進入全無遮蔽高山陡坡。', noteEn: '6th station alpine ridge marker; exposed steep climb begins.' },
        { coords: [142.84368, 43.66112], kind: 'peak', nameZh: 'P-7 標柱 (1,935m · 七合目)', nameEn: 'P-7 Marker (1,935m · 7th Station)', noteZh: '七合目標柱，風勢明顯增強，留意雪面風板與冰殼。', noteEn: '7th station ridge marker; watch wind slab & icy crust.' },
        { coords: [142.84831, 43.66160], kind: 'peak', nameZh: 'P-8 標柱 (2,065m · 八合目)', nameEn: 'P-8 Marker (2,065m · 8th Station)', noteZh: '八合目標柱，多數滑手會在此檢查冰爪及能見度再決定是否衝頂。', noteEn: '8th station marker; check ski crampons & visibility before summit push.' },
        { coords: [142.85324, 43.66230], kind: 'peak', nameZh: '金庫岩 (2,196m · 九合目 P-9)', nameEn: 'Kinkoiwa Rock (2,196m · P-9)', noteZh: '登頂前最後巨岩地標（旁邊有「偽金庫岩」切勿迷失方向），距離山頂僅最後 100m 爬升。', noteEn: 'Final landmark boulder before summit (watch out for False Kinkoiwa in whiteouts); final 100m climb.' },
        { coords: [142.85411, 43.66359], kind: 'peak', nameZh: '旭岳山頂 (2,291m · 北海道最高峰)', nameEn: 'Mt. Asahidake Summit (2,291m)', noteZh: '北海道最高峰！晴朗無風日由此直滑西坡 1,200m 垂直粉雪大斜面返姿見駅及山麓。', noteEn: 'Hokkaido highest peak (2,291m)! Bluebird west-face 1,200m vertical descent back to Sugatami & base.' }
      ],
      asarigawa: [
        { coords: [141.03640, 43.14419], kind: 'info', nameZh: '朝里川 Center House Ticket & Info', nameEn: 'Asarigawa Center House Ticket & Info', noteZh: '滑雪場主中心售票處、租具及夜場票務，正對 Yellow / Red 纜車口。', noteEn: 'Main Center House ticket office, rentals & night-ski desk by Yellow & Red Lifts.' },
        { coords: [141.03789, 43.14475], nameZh: '朝里川 Center House 免費大停車場（北）', nameEn: 'Asarigawa Center House Free Parking (North)', noteZh: 'Center House 正門超大免費停車場（平日免費），距小樽市區僅 15 分鐘。', noteEn: 'Large free car park outside Center House, just 15 min from Otaru.' },
        { coords: [141.03762, 43.14342], nameZh: '朝里川 Red Lift 旁停車場（南）', nameEn: 'Asarigawa Red Lift Parking (South)', noteZh: '靠近 Red Lift 及 Rest House ガル，滑中高級線泊呢邊最近。', noteEn: 'South parking lot closest to Red Lift & Rest House Gal.' }
      ],
      tenguyama: [
        { coords: [140.9754, 43.1781], kind: 'info', nameZh: '天狗山纜車站 Ticket & Info', nameEn: 'Tenguyama Ropeway Ticket & Info', noteZh: '小樽天狗山纜車山麓站售票與資訊處。', noteEn: 'Otaru Tenguyama Ropeway valley station ticket & info desk.' },
        { coords: [140.9746, 43.1775], nameZh: '天狗山免費停車場', nameEn: 'Tenguyama Free Parking', noteZh: '纜車山麓站旁免費停車場。', noteEn: 'Free car park beside Tenguyama Ropeway base.' }
      ],
      appi: [
        { coords: [140.9717, 40.0009], kind: 'info', nameZh: 'Appi Resort Center Ticket & Info', nameEn: 'Appi Resort Center Ticket & Info', noteZh: '安比高原滑雪中心票務與 Ikon Pass 換領處，直通 Appi Gondola。', noteEn: 'Appi Resort Center ticket & Ikon Pass desk beside Appi Gondola.' },
        { coords: [140.9708, 40.0003], nameZh: '安比高原大停車場', nameEn: 'Appi Resort Free Parking', noteZh: 'Resort Center 前超大免費停車場。', noteEn: 'Large free car park outside Appi Resort Center.' }
      ],
      zao: [
        { coords: [140.3984, 38.1712], kind: 'info', nameZh: '藏王纜車山麓站 Ticket & Info', nameEn: 'Zao Ropeway Base Ticket & Info', noteZh: '藏王樹冰纜車及 Sky Cable 票務與資訊處（Ikon Pass 換票點）。', noteEn: 'Zao Ropeway & Sky Cable ticket & Ikon Pass info desk.' },
        { coords: [140.3982, 38.1652], kind: 'info', nameZh: '上ノ台 Uwanodai Ticket & Info', nameEn: 'Uwanodai Base Ticket & Info', noteZh: '上ノ台基地售票與租具中心，直上中央／樹冰區。', noteEn: 'Uwanodai base ticket & rental hub.' },
        { coords: [140.3976, 38.1705], nameZh: '藏王溫泉主停車場', nameEn: 'Zao Onsen Base Parking', noteZh: '藏王山麓站及溫泉街旁大型停車場。', noteEn: 'Main parking lot beside Zao Ropeway base.' },
        { coords: [140.3945, 38.1525], nameZh: '大森 Omori 大停車場', nameEn: 'Omori Base Parking', noteZh: '大森雪區山腳大型停車場，自駕避開溫泉街擠塞首選。', noteEn: 'Large Omori base car park avoiding hot-spring village traffic.' }
      ],
      nekoma: [
        { coords: [140.0340, 37.5870], kind: 'info', nameZh: 'Nekoma 南區 Resort Center Ticket & Info', nameEn: 'Nekoma South Resort Center Ticket & Info', noteZh: '星野 Nekoma Mountain 南側（原 Alts）主中心票務與 Ikon Pass 換票處。', noteEn: 'Nekoma Mountain South Resort Center ticket & Ikon Pass desk.' },
        { coords: [140.0376, 37.6264], kind: 'info', nameZh: 'Nekoma 北區（裏磐梯）Ticket & Info', nameEn: 'Nekoma North (Urabandai) Ticket & Info', noteZh: '貓魔北區裏磐梯中心票務與資訊處，鄰近 Forest Cat 吊椅。', noteEn: 'Nekoma North Urabandai base ticket & info center.' },
        { coords: [140.0333, 37.5864], nameZh: 'Nekoma 南區大停車場', nameEn: 'Nekoma South Base Parking', noteZh: '南區 Resort Center 前免費大停車場。', noteEn: 'Large base car park right outside South Resort Center.' },
        { coords: [140.0369, 37.6258], nameZh: 'Nekoma 北區免費停車場', nameEn: 'Nekoma North Base Parking', noteZh: '裏磐梯北區入口免費停車場，高海拔粉雪區最快入口。', noteEn: 'North-side Urabandai base car park.' }
      ],
      arai: [
        { coords: [138.1805, 36.9911], kind: 'info', nameZh: 'Lotte Arai Village Station Ticket & Info', nameEn: 'Lotte Arai Ticket & Info', noteZh: '新井吊車站售票、Ikon Pass 換領及粉雪區開放公告處。', noteEn: 'Arai Gondola ticket, Ikon Pass & freeride zone info center.' },
        { coords: [138.1797, 36.9905], nameZh: 'Lotte Arai 免費停車場', nameEn: 'Lotte Arai Free Parking', noteZh: '新井吊車站山腳免費停車場。', noteEn: 'Free base parking right beside Arai Gondola.' }
      ],
      suginohara: [
        { coords: [138.15707, 36.85575], kind: 'info', nameZh: '妙高杉ノ原 Ticket & Info', nameEn: 'Myoko Suginohara Ticket & Info', noteZh: '杉ノ原吊車站底售票與 Ikon Pass 服務處。', noteEn: 'Suginohara Gondola base ticket & Ikon Pass desk.' },
        { coords: [138.1565, 36.8553], nameZh: '杉ノ原免費大停車場', nameEn: 'Suginohara Free Parking', noteZh: '杉ノ原吊車站前大型免費停車場。', noteEn: 'Large free car park right outside Suginohara Gondola.' }
      ],
      madarao: [
        { coords: [138.2900, 36.8530], kind: 'info', nameZh: 'Madarao Restaurant Heidi Ticket & Info', nameEn: 'Madarao Ticket & Info Center', noteZh: '斑尾高原中心票務與 Ikon Pass 換領處，緊鄰 #1 吊椅。', noteEn: 'Madarao main ticket & Ikon Pass center beside Lift #1.' },
        { coords: [138.2892, 36.8524], nameZh: '斑尾高原免費停車場', nameEn: 'Madarao Base Free Parking', noteZh: '斑尾主基地免費大停車場。', noteEn: 'Free base parking lot at Madarao Mountain.' }
      ],
      mtt: [
        { coords: [138.9619, 36.8364], kind: 'info', nameZh: '谷川岳 Base Plaza Ticket & Info', nameEn: 'Mt.T Base Plaza Ticket & Info', noteZh: '谷川岳山腳土合口 Base Plaza 售票與 Ikon Pass 換領處，直乘 Ropeway 上天神平。', noteEn: 'Tanigawadake valley Base Plaza ticket & Ikon Pass office at Ropeway bottom.' },
        { coords: [138.9625, 36.8369], nameZh: '谷川岳 Base Plaza 室內停車場', nameEn: 'Mt.T Base Plaza Parking', noteZh: '山腳土合口與纜車站直連嘅大型室內多層停車場。', noteEn: 'Valley multi-storey covered parking connected directly to the ropeway base.' }
      ],
      shiga: [
        { coords: [138.49233, 36.7198], kind: 'info', nameZh: '志賀高原山之驛 Ticket & Info', nameEn: 'Shiga Kogen Yamanoeki Ticket & Info', noteZh: '志賀高原 Pulse Gondola 樞紐票務與 Ikon Pass 換領處。', noteEn: 'Shiga Kogen Yamanoeki hub ticket & Ikon Pass desk.' },
        { coords: [138.5270, 36.7506], kind: 'info', nameZh: '燒額山 Yakebitaiyama Ticket & Info', nameEn: 'Yakebitaiyama Ticket & Info', noteZh: '燒額山第 1 吊車站票務處（志賀高原王子酒店旁）。', noteEn: 'Yakebitaiyama Gondola #1 ticket & info desk.' },
        { coords: [138.5201, 36.7756], kind: 'info', nameZh: '奧志賀高原 Okushiga Ticket & Info', nameEn: 'Okushiga Kogen Ticket & Info', noteZh: '奧志賀高原主中心票務與吊車站。', noteEn: 'Okushiga Kogen base ticket & gondola center.' },
        { coords: [138.4915, 36.7198], nameZh: '山之驛免費大停車場', nameEn: 'Yamanoeki Free Parking', noteZh: '志賀高原中央樞紐大型免費停車場，搭 Pulse Gondola 直上雪區。', noteEn: 'Large free hub parking right at Pulse Gondola.' },
        { coords: [138.5142, 36.7385], nameZh: '一の瀬 Ichinose 免費停車場', nameEn: 'Ichinose Free Parking', noteZh: '中央區核心一の瀬大型免費停車場，連接高天ヶ原／寺小屋／燒額山。', noteEn: 'Central Ichinose hub free parking linking central & northern areas.' },
        { coords: [138.5275, 36.7502], nameZh: '燒額山免費停車場', nameEn: 'Yakebitaiyama Free Parking', noteZh: '燒額山第 1 吊車站旁大型免費停車場。', noteEn: 'Large free car park beside Yakebitaiyama Gondola #1.' },
        { coords: [138.5196, 36.7752], nameZh: '奧志賀高原免費停車場', nameEn: 'Okushiga Kogen Free Parking', noteZh: '奧志賀高原山腳免費停車場。', noteEn: 'Free base parking at Okushiga Kogen.' }
      ],
      yokoteyama: [
        { coords: [138.49971, 36.68273], kind: 'info', nameZh: '橫手山陽坂 Base Ticket & Info', nameEn: 'Yokoteyama Yozaka Ticket & Info', noteZh: '橫手山第 1 吊椅底站（陽坂）售票與資訊處，可查詢 2,307m 山頂風速。', noteEn: 'Yokoteyama Lift #1 base (Yozaka) ticket & summit weather info desk.' },
        { coords: [138.4945, 36.6835], kind: 'info', nameZh: '熊の湯 Kumanoyu Ticket & Info', nameEn: 'Kumanoyu Ticket & Info', noteZh: '熊の湯雪場山腳售票與資訊處。', noteEn: 'Kumanoyu base ticket & info desk.' },
        { coords: [138.4990, 36.6839], nameZh: '橫手山陽坂免費停車場', nameEn: 'Yokoteyama Yozaka Free Parking', noteZh: '國道 292 旁橫手山山腳免費停車場。', noteEn: 'Free roadside car park at Yokoteyama Lift #1 base.' },
        { coords: [138.4940, 36.6832], nameZh: '熊の湯免費停車場', nameEn: 'Kumanoyu Free Parking', noteZh: '熊の湯雪場正門免費停車場。', noteEn: 'Free base parking right outside Kumanoyu.' }
      ],
      jigatake: [
        { coords: [137.8027, 36.5590], kind: 'info', nameZh: '爺岳 Echo Center Ticket & Info', nameEn: 'Jigatake Base Ticket & Info', noteZh: '爺岳山麓中心大樓售票、雪具租賃與接駁資訊處。', noteEn: 'Jigatake Echo Base ticket, rental & shuttle desk.' },
        { coords: [137.8034, 36.5578], nameZh: '爺岳 P1 免費大停車場', nameEn: 'Jigatake P1 Free Parking', noteZh: '山腳纜車站旁免費大型停車場，落車行幾步即上板。', noteEn: 'Free base parking right beside Lift #1.' }
      ],
      kashimayari: [
        { coords: [137.8249, 36.5971], kind: 'info', nameZh: 'Central Plaza 1130 票務與資訊中心', nameEn: 'Central Plaza 1130 Ticket & Info', noteZh: '鹿島槍主大樓（鹿島槍阿爾卑斯飯店）！辦理雪票、租裝備、餐廳與展望大浴場。', noteEn: 'Main base hub for tickets, rentals, Alps dining hall, and panoramic bath.' },
        { coords: [137.8257, 36.5974], nameZh: '中央停車場（Central Plaza 1130）', nameEn: 'Central Parking (1130)', noteZh: '緊鄰 Central Plaza 1130 主大樓及第 2／7 號吊椅。', noteEn: 'Right beside Central Plaza 1130 and Lifts #2 & #7.' },
        { coords: [137.8220, 36.5975], nameZh: '黒沢停車場（比卡超樂園旁）', nameEn: 'Kurosawa Parking (by Pokémon Park)', noteZh: '最靠近 Pokémon Snow Adventure 比卡超雪樂園嘅免費停車場（主車道沿線），親子家庭首選！', noteEn: 'Free parking on the access road right beside Pokémon Snow Adventure—top pick for families.' },
        { coords: [137.8382, 36.5945], kind: 'info', nameZh: '中綱 Ski Base Camp 1 票務中心', nameEn: 'Nakatsuna Ski Base Camp 1 Ticket', noteZh: '中綱湖山腳入口（第 6 高速四人吊椅），接駁巴士及雪校集合點。', noteEn: 'Lakeside base ticket office at Lift #6 Quad & shuttle bus stop.' },
        { coords: [137.8374, 36.5941], nameZh: '中綱停車場（第 6 吊椅旁）', nameEn: 'Nakatsuna Parking (Lift #6)', noteZh: '免行山路、直接泊於第 6 吊椅旁免費停車場。', noteEn: 'Free lakeside parking right next to Lift #6 Quad.' }
      ],
      goryu: [
        { coords: [137.83638, 36.66294], kind: 'info', nameZh: 'Escal Plaza 五龍主票務與資訊處', nameEn: 'Escal Plaza Ticket & Info', noteZh: 'Toomi 山腳 Escal Plaza 票務（可辦理 Goryu+47 聯票及 Epic Pass 換領）、更衣室及溫泉中心。', noteEn: 'Main Escal Plaza ticket desk (Goryu/47 pass & Epic exchange) beside Telecabine.' },
        { coords: [137.83602, 36.66813], kind: 'info', nameZh: '飯森 Iimori Ticket & Info', nameEn: 'Iimori Base Ticket & Info', noteZh: 'Iimori 飯森區山腳票務與資訊處。', noteEn: 'Iimori sector base ticket & info desk.' },
        { coords: [137.8371, 36.6636], nameZh: '五龍 Escal Plaza 免費停車場', nameEn: 'Goryu Escal Plaza Parking', noteZh: 'Toomi 山腳大型免費停車場。', noteEn: 'Main free parking lot right outside Escal Plaza.' },
        { coords: [137.8372, 36.6688], nameZh: '五龍飯森 Iimori 免費停車場', nameEn: 'Goryu Iimori Free Parking', noteZh: '飯森區 Rest House Iimori 旁大型免費停車場，比 Toomi 少人易泊。', noteEn: 'Spacious free parking beside Rest House Iimori.' }
      ],
      hakuba47: [
        { coords: [137.82788, 36.68471], kind: 'info', nameZh: 'Hakuba47 Ticket & Tree-Zone 登記處', nameEn: 'Hakuba47 Ticket & Tree-Zone Desk', noteZh: 'Line-8 吊廂底站售票處及官方樹林粉雪區（Tree Riding Zone）免費登記換背心櫃檯。', noteEn: 'Gondola Line-8 base ticket desk and mandatory free Tree Riding Zone bib registration.' },
        { coords: [137.8300, 36.6848], nameZh: 'Hakuba47 #1 免費停車場', nameEn: 'Hakuba47 #1 Free Parking', noteZh: 'Line-8 吊廂正門大型免費停車場，早到可泊最前排。', noteEn: 'Main free car park directly beside Gondola Line-8.' }
      ],
      happo: [
        { coords: [137.8370, 36.7018], kind: 'info', nameZh: '八方吊廂 Adam 票務中心', nameEn: 'Adam Gondola Ticket & Info Center', noteZh: '白馬八方主吊廂山腳票務與資訊中心，可換領 Hakuba Valley / Epic Pass。', noteEn: 'Main Adam Gondola ticket & Hakuba Valley / Epic Pass exchange hub.' },
        { coords: [137.8366, 36.7025], nameZh: '八方第 3 停車場（Adam 吊廂旁）', nameEn: 'Happo #3 Parking (Adam Gondola)', noteZh: '最靠近 Adam 吊廂與白樺雪道，旺季 08:00 前易爆滿。', noteEn: 'Closest parking to Adam Gondola; fills before 08:00 on powder days.' },
        { coords: [137.8388, 36.6982], kind: 'info', nameZh: '名木山 Nakiyama 票務與雪校中心', nameEn: 'Nakiyama Ticket & Ski School Center', noteZh: '名木山第 3 吊椅山腳票務處、八方滑雪學校及租借總部。', noteEn: 'Nakiyama base ticket office & Happo-One Ski School HQ.' },
        { coords: [137.8364, 36.6940], nameZh: '名木山／跳台旁免費停車場', nameEn: 'Nakiyama / Jump Stadium Free Parking', noteZh: '名木山南側大型免費停車場，步行數分鐘即達名木山吊椅。', noteEn: 'Spacious free parking just south of Nakiyama lifts.' },
        { coords: [137.8343, 36.7065], kind: 'info', nameZh: '国際 Kokusai 票務中心', nameEn: 'Kokusai Ticket Center', noteZh: '国際第 1 吊椅山腳入口，直上冬奧賽道與 Panorama 區。', noteEn: 'Kokusai #1 lift ticket office with fast access to Olympic & Panorama runs.' },
        { coords: [137.8352, 36.7069], nameZh: '国際停車場（Kokusai Parking）', nameEn: 'Kokusai Base Parking', noteZh: '国際第 1 吊椅旁停車場，比 Adam 區更易搵位。', noteEn: 'Parking right by Kokusai #1 lift—less crowded than Adam base.' },
        { coords: [137.8310, 36.7106], kind: 'info', nameZh: '咲花 Sakka 票務中心（北尾根入口）', nameEn: 'Sakka Ticket Center (Kitaone Base)', noteZh: '咲花北尾根クワッド山腳票務處，新手區與親子入口。', noteEn: 'Sakka base ticket center for Kitaone Quad & wide beginner slopes.' },
        { coords: [137.8322, 36.7102], nameZh: '咲花 Sakka 免費大型停車場', nameEn: 'Sakka Free Parking', noteZh: '咲花山腳超大型免費停車場，車位最充裕兼直上北尾根。', noteEn: 'Largest free parking lot at Happo-One right beside Sakka lifts.' }
      ],
      iwatake: [
        { coords: [137.85862, 36.71699], kind: 'info', nameZh: '岩岳 Noah 吊車站 Ticket & Info', nameEn: 'Iwatake Noah Ticket & Info', noteZh: '岩岳山腳 Noah Gondola 售票與觀光乘車券櫃檯。', noteEn: 'Base ticket office right beside Noah Gondola.' },
        { coords: [137.8594, 36.7174], nameZh: '白馬岩岳免費大停車場', nameEn: 'Hakuba Iwatake Free Parking', noteZh: 'Noah 吊車站前寬闊免費停車場。', noteEn: 'Large free car park outside Noah Gondola.' }
      ],
      tsugaike: [
        { coords: [137.87084, 36.74962], kind: 'info', nameZh: '栂池 Eve 吊車站 Ticket & Info', nameEn: 'Tsugaike Eve Gondola Ticket & Info', noteZh: '山麓總站票務與 TSUGAPOW DBD 安全講習登記點（領取臂章）。', noteEn: 'Eve Gondola base ticket office & TSUGAPOW DBD safety briefing desk.' },
        { coords: [137.8713, 36.7487], nameZh: '栂池中央大停車場', nameEn: 'Tsugaike Central Parking', noteZh: '緊鄰 Eve 吊廂總站與 Tsuga Base 大廳。', noteEn: 'Central parking right beside Eve Gondola & Tsuga Base.' }
      ],
      norikura: [
        { coords: [137.87677, 36.76436], kind: 'info', nameZh: '白馬乗鞍 Alps Hotel Ticket & Info', nameEn: 'Hakuba Norikura Base Ticket & Info', noteZh: '白馬 Alps Hotel 旁售票處（提供乗鞍＋Cortina 聯通雪票）。', noteEn: 'Norikura main ticket office beside Hakuba Alps Hotel (Norikura + Cortina combo pass).' },
        { coords: [137.8778, 36.7640], nameZh: '白馬乗鞍免費大停車場', nameEn: 'Hakuba Norikura Free Parking', noteZh: '白馬 Alps Hotel 前寬闊免費停車場，比 Cortina 更容易泊車。', noteEn: 'Spacious free base parking in front of Hakuba Alps Hotel.' }
      ],
      cortina: [
        { coords: [137.88754, 36.77547], kind: 'info', nameZh: 'Cortina Hotel Green Plaza Ticket & Info', nameEn: 'Cortina Base Ticket & Info', noteZh: 'Hotel Green Plaza 正門售票處（提供 Cortina+乘鞍聯票）。', noteEn: 'Main ticket & info desk inside Hotel Green Plaza base.' },
        { coords: [137.8889, 36.7746], nameZh: 'Cortina 日歸大停車場', nameEn: 'Hakuba Cortina Day Parking', noteZh: '酒店前大型日歸停車場，粉雪日建議 08:00 前到。', noteEn: 'Main day car park below Hotel Green Plaza; arrive early on storm days.' }
      ],
      yunding: [
        { coords: [115.4278, 40.9469], kind: 'info', nameZh: '雲頂雪具大廳 Ticket & Info', nameEn: 'Yunding Ski Hall Ticket & Info', noteZh: '山腳雲頂滑雪大廳售票、Ikon Pass 換領及客服中心，直通 1 索／3 索。', noteEn: 'Base Ski Hall ticket, Ikon Pass & guest center beside Lifts 1 & 3.' },
        { coords: [115.4285, 40.9463], nameZh: '雲頂樂園停車場', nameEn: 'Yunding Resort Parking', noteZh: '山腳雪具大廳正門大型停車場（鄰近高鐵太子城接駁站）。', noteEn: 'Main base car park outside Yunding Ski Hall.' }
      ],
      beidahu: [
        { coords: [126.6022, 43.4238], kind: 'info', nameZh: '北大湖滑雪綜合服務中心 Ticket & Info', nameEn: 'Beidahu Service Center Ticket & Info', noteZh: '北大湖主服務大廳售票、雪具租賃及索道資訊處。', noteEn: 'Main Ski Service Center ticket, rentals & lift info desk.' },
        { coords: [126.6013, 43.4231], nameZh: '北大湖主停車場', nameEn: 'Beidahu Base Parking', noteZh: '服務大廳與 J 索／K 索旁大型停車場。', noteEn: 'Large base car park beside the Service Center.' }
      ],
      songhua: [
        { coords: [126.6201, 43.6832], kind: 'info', nameZh: '松花湖滑雪綜合服務中心 Ticket & Info', nameEn: 'Songhua Lake Ticket & Info', noteZh: '松花湖主雪具大廳售票與客服中心，出門即搭 A 索高速吊廂。', noteEn: 'Main Ski Hall ticket & guest center right beside A Gondola.' },
        { coords: [126.6192, 43.6825], nameZh: '松花湖度假區大停車場', nameEn: 'Songhua Lake Base Parking', noteZh: '雪具大廳前大型停車場。', noteEn: 'Main base car park outside the Ski Hall.' }
      ],
      yongpyong: [
        { coords: [128.6791, 37.6443], kind: 'info', nameZh: 'Dragon Plaza Ticket & Info', nameEn: 'Dragon Plaza Ticket & Info', noteZh: '龍平主廣場 Dragon Plaza 售票、租具及 Ikon Pass 換票處，鄰近 Rainbow Gondola。', noteEn: 'Dragon Plaza main ticket, rentals & Ikon Pass desk beside Rainbow Gondola.' },
        { coords: [128.6782, 37.6436], nameZh: '龍平 Dragon Plaza 停車場', nameEn: 'Yongpyong Dragon Plaza Parking', noteZh: 'Dragon Plaza 正門大型停車場。', noteEn: 'Large base car park right outside Dragon Plaza.' }
      ],
      zermatt: [
        { coords: [7.7440, 46.0145], kind: 'info', nameZh: 'Matterhorn Express Ticket & Info (CH)', nameEn: 'Matterhorn Express Ticket & Info (CH)', noteZh: 'Matterhorn Express 山腳主票務與資訊處，可查詢跨國邊境纜車開放狀態及核驗雪票。', noteEn: 'Main ticket & info office at Matterhorn Express base for live border status & pass support.' },
        { coords: [7.7532, 46.0221], kind: 'info', nameZh: 'Sunnegga Ticket & Info (CH)', nameEn: 'Sunnegga Ticket & Info (CH)', noteZh: 'Sunnegga 地下登山纜車入口售票及資訊處。', noteEn: 'Ticket & info office at the Sunnegga funicular valley entrance.' },
        { coords: [7.7495, 46.0241], kind: 'info', nameZh: 'Gornergrat Bahn Ticket & Info (CH)', nameEn: 'Gornergrat Bahn Ticket & Info (CH)', noteZh: '策馬特火車站對面 Gornergrat 齒軌火車票務與資訊處。', noteEn: 'Gornergrat Railway ticket & info office opposite Zermatt station.' },
        { coords: [7.6342, 45.9348], kind: 'info', nameZh: 'Breuil-Cervinia Ticket & Info (IT)', nameEn: 'Breuil-Cervinia Ticket & Info (IT)', noteZh: '意大利面 Plan Maison 吊車站主票務與資訊處。', noteEn: 'Italian-side ticket & info office beside Plan Maison gondola.' },
        { coords: [7.6242, 45.8884], kind: 'info', nameZh: 'Valtournenche Salette Ticket & Info (IT)', nameEn: 'Valtournenche Salette Ticket & Info (IT)', noteZh: 'Valtournenche Salette 吊車站山腳票務與資訊處。', noteEn: 'Ticket & info office at Salette gondola base in Valtournenche.' },
        { coords: [7.7485, 46.0243], nameZh: 'Zermatt 無車鎮（自駕停 Täsch Terminal）', nameEn: 'Zermatt Car-Free · Park at Täsch Terminal', noteZh: '策馬特鎮禁止私家車進入！自駕須停 5km 外 Matterhorn Terminal Täsch 室內停車場（約 2,100 位），轉 12 分鐘接駁火車直達此站。', noteEn: 'Zermatt is car-free. Park at Matterhorn Terminal Täsch (2,100 spaces, 5km north) and take the 12-min shuttle train here.' },
        { coords: [7.6335, 45.9342], nameZh: 'Breuil-Cervinia 基地停車場 (IT)', nameEn: 'Breuil-Cervinia Base Parking (IT)', noteZh: '意大利面主纜車站（Plan Maison）旁大型停車場，自駕直達雪場腳。', noteEn: 'Main base car park right beside Breuil-Cervinia – Plan Maison gondola.' },
        { coords: [7.6238, 45.8880], nameZh: 'Valtournenche Salette 停車場 (IT)', nameEn: 'Valtournenche Salette Parking (IT)', noteZh: '意大利南面 Salette 吊車站山腳大型免費停車場，比 Cervinia 更易泊車。', noteEn: 'Large free car park at Salette gondola base on the Italian side.' }
      ],
      stmoritz: [
        { coords: [9.8375, 46.4988], kind: 'info', nameZh: 'Chantarella Ticket & Info (St. Moritz Dorf)', nameEn: 'Chantarella Ticket & Info (St. Moritz Dorf)', noteZh: '鎮中心 Chantarella 纜車站售票與資訊處，可辦理雪票及查詢雪況。', noteEn: 'Main town ticket & info office at Chantarella funicular base.' },
        { coords: [9.8330, 46.4838], kind: 'info', nameZh: 'Signalbahn Ticket & Info (St. Moritz Bad)', nameEn: 'Signalbahn Ticket & Info (St. Moritz Bad)', noteZh: 'Signalbahn 主吊車站售票與資訊處，鄰近多層停車場。', noteEn: 'Base ticket & info office right at Signalbahn cable car.' },
        { coords: [9.8528, 46.5131], kind: 'info', nameZh: 'Celerina – Marguns Ticket & Info', nameEn: 'Celerina – Marguns Ticket & Info', noteZh: 'Celerina 吊車站山腳售票與資訊處。', noteEn: 'Ticket & info office at Celerina–Marguns gondola base.' },
        { coords: [9.8182, 46.4856], kind: 'info', nameZh: 'Suvretta Ticket & Info', nameEn: 'Suvretta Ticket & Info', noteZh: 'Suvretta 吊椅山腳售票與資訊點。', noteEn: 'West-side ticket & info desk at Suvretta lift base.' },
        { coords: [9.8325, 46.4832], nameZh: 'Signalbahn 停車場 (St. Moritz Bad)', nameEn: 'Signalbahn Parking (St. Moritz Bad)', noteZh: 'Signalbahn 大吊車站正門大型多層停車場，自駕入 Corviglia 最方便。', noteEn: 'Main multi-storey car park right at Signalbahn cable car base.' },
        { coords: [9.8532, 46.5127], nameZh: 'Celerina – Marguns 停車場', nameEn: 'Celerina – Marguns Parking', noteZh: 'Celerina 吊車站山腳停車場，直上 Marguns 陽光區，避開市中心塞車。', noteEn: 'Base car park beside Celerina–Marguns gondola; skips St. Moritz town traffic.' },
        { coords: [9.8185, 46.4852], nameZh: 'Suvretta 停車場', nameEn: 'Suvretta Chairlift Parking', noteZh: '西面 Suvretta 吊椅山腳停車場，方便直接切入 Randolins 與 Corviglia。', noteEn: 'West-side parking right at Suvretta chairlift base.' },
        { coords: [9.8380, 46.4986], nameZh: 'St. Moritz Dorf / Serletta 停車場', nameEn: 'St. Moritz Dorf / Serletta Parking', noteZh: '鎮中心室內停車場，步行數分鐘即達 Chantarella 纜車站。', noteEn: 'Central indoor garage a short walk from Chantarella funicular.' }
      ],
      chamonix: [
        { coords: [6.8662, 45.9258], kind: 'info', nameZh: 'Brévent / Planpraz Ticket & Info', nameEn: 'Brévent / Planpraz Ticket & Info', noteZh: 'Planpraz 吊車站山腳票務與資訊處，進入 Brévent–Flégère 主入口。', noteEn: 'Main ticket & info office at Planpraz gondola base for Brévent–Flégère.' },
        { coords: [6.8852, 45.9448], kind: 'info', nameZh: 'Flégère / Les Praz Ticket & Info', nameEn: 'Flégère / Les Praz Ticket & Info', noteZh: 'Les Praz Flégère 吊車站山腳票務與資訊處。', noteEn: 'Ticket & info office at Flégère gondola base in Les Praz.' },
        { coords: [6.9315, 45.9812], kind: 'info', nameZh: 'Grands Montets Ticket & Info (Argentière)', nameEn: 'Grands Montets Ticket & Info (Argentière)', noteZh: 'Argentière Plan Joran 吊車站票務與資訊處，可查高海拔開道狀態。', noteEn: 'Base ticket & info office at Plan Joran gondola in Argentière.' },
        { coords: [6.9478, 46.0040], kind: 'info', nameZh: 'Le Domaine de Balme Ticket & Info (Le Tour)', nameEn: 'Le Domaine de Balme Ticket & Info (Le Tour)', noteZh: 'Le Tour Charamillon 吊車站山腳票務與資訊處。', noteEn: 'Ticket & info office at Charamillon gondola base in Le Tour.' },
        { coords: [6.7988, 45.8908], kind: 'info', nameZh: 'Les Houches Bellevue Ticket & Info', nameEn: 'Les Houches Bellevue Ticket & Info', noteZh: 'Les Houches Bellevue 纜車站山腳票務與資訊處。', noteEn: 'Ticket & info office at Bellevue cable car base in Les Houches.' },
        { coords: [6.8665, 45.9255], nameZh: 'Planpraz / Brévent 停車場', nameEn: 'Planpraz / Brévent Parking', noteZh: '霞慕尼鎮北側 Planpraz 吊車站山腳停車場，直上 Brévent。', noteEn: 'Base car park right beside Planpraz gondola for Brévent.' },
        { coords: [6.8850, 45.9445], nameZh: 'Flégère (Les Praz) 停車場', nameEn: 'Flégère (Les Praz) Parking', noteZh: 'Les Praz 吊車站大型免費停車場，比鎮中心容易泊車。', noteEn: 'Large car park at Flégère gondola base in Les Praz.' },
        { coords: [6.9308, 45.9808], nameZh: 'Grands Montets (Argentière) 停車場', nameEn: 'Grands Montets (Argentière) Parking', noteZh: 'Plan Joran 吊車站正門大停車場，粉雪日建議 08:30 前到。', noteEn: 'Main base car park at Plan Joran gondola; arrive before 08:30 on powder days.' },
        { coords: [6.9475, 46.0038], nameZh: 'Le Tour / Balme 停車場', nameEn: 'Le Tour / Balme Parking', noteZh: 'Charamillon 吊車站山腳停車場，進入 Domaine de Balme 最方便。', noteEn: 'Base car park beside Charamillon gondola for Domaine de Balme.' },
        { coords: [6.7985, 45.8905], nameZh: 'Les Houches Bellevue 停車場', nameEn: 'Les Houches Bellevue Parking', noteZh: 'Bellevue 纜車站旁停車場，自駕由日內瓦入谷第一個落腳點。', noteEn: 'Convenient car park at Bellevue cable car base in Les Houches.' }
      ],
      megeve: [
        { coords: [6.6178, 45.8568], kind: 'info', nameZh: 'Chamois Ticket & Info (Ikon 換票處)', nameEn: 'Chamois Ticket & Info (Ikon Exchange)', noteZh: '梅傑夫鎮中心 Chamois 吊車站票務處！持 Ikon Pass 必須先到 Megève 票口換領本地 Évasion Mont-Blanc 實體卡。', noteEn: 'Central Chamois ticket & info office — Ikon Pass holders must exchange for a local Évasion Mont-Blanc card here.' },
        { coords: [6.6228, 45.8498], kind: 'info', nameZh: 'Rochebrune Ticket & Info (Ikon 換票處)', nameEn: 'Rochebrune Ticket & Info (Ikon Exchange)', noteZh: 'Rochebrune 纜車站票務與資訊處，可辦理 Ikon Pass 換卡。', noteEn: 'Rochebrune cable car ticket & info office (Ikon Pass exchange available).' },
        { coords: [6.6334, 45.8563], kind: 'info', nameZh: 'Mont d\'Arbois Ticket & Info (Ikon 換票處)', nameEn: 'Mont d\'Arbois Ticket & Info (Ikon Exchange)', noteZh: 'Mont d\'Arbois 吊車站山腳票務與資訊處，可辦理 Ikon Pass 換卡。', noteEn: 'Mont d\'Arbois gondola ticket & info office (Ikon Pass exchange available).' },
        { coords: [6.6414, 45.8755], kind: 'info', nameZh: 'Princesse Ticket & Info (Ikon 換票處)', nameEn: 'Princesse Ticket & Info (Ikon Exchange)', noteZh: 'Princesse 吊車站山腳票務處（免費大場旁），可辦理 Ikon Pass 換卡。', noteEn: 'Princesse gondola ticket & info desk beside free car park (Ikon exchange available).' },
        { coords: [6.6148, 45.8623], kind: 'info', nameZh: 'Jaillet Ticket & Info', nameEn: 'Jaillet Ticket & Info', noteZh: 'Jaillet 吊車站山腳票務與資訊處，進入 Portes du Mont-Blanc 主入口。', noteEn: 'Ticket & info office at Jaillet gondola base for Portes du Mont-Blanc.' },
        { coords: [6.7068, 45.8878], kind: 'info', nameZh: 'Saint-Gervais L\'Alpin Ticket & Info', nameEn: 'Saint-Gervais L\'Alpin Ticket & Info', noteZh: 'Saint-Gervais 鎮 L\'Alpin 吊車站票務與資訊處。', noteEn: 'Ticket & info office at Saint-Gervais L\'Alpin gondola base.' },
        { coords: [6.6410, 45.8752], nameZh: 'Princesse 吊車站免費停車場', nameEn: 'Princesse Gondola Free Parking', noteZh: '大型免費露天停車場直達 Princesse 吊廂，自駕入 Mont d\'Arbois 首選（免入鎮中心塞車）。', noteEn: 'Large free car park right at Princesse gondola — easiest self-drive entry to Mont d\'Arbois.' },
        { coords: [6.6330, 45.8560], nameZh: 'Mont d\'Arbois 停車場', nameEn: 'Mont d\'Arbois Parking', noteZh: 'Mont d\'Arbois 吊車站旁停車場，直連 Bettex 與 Saint-Gervais。', noteEn: 'Base parking right beside Mont d\'Arbois gondola.' },
        { coords: [6.6225, 45.8495], nameZh: 'Rochebrune 停車場', nameEn: 'Rochebrune Parking', noteZh: 'Rochebrune 纜車站山腳停車場，近梅傑夫鎮南側。', noteEn: 'Car park at Rochebrune cable car base on the south side of Megève.' },
        { coords: [6.6145, 45.8620], nameZh: 'Jaillet 吊車站停車場', nameEn: 'Jaillet Gondola Parking', noteZh: '鎮北 Jaillet 吊車站旁大型停車場，方便滑 Jaillet 與 Combloux。', noteEn: 'Base parking beside Jaillet gondola for Portes du Mont-Blanc.' },
        { coords: [6.6480, 45.8225], nameZh: 'Côte 2000 免費停車場（300 位）', nameEn: 'Côte 2000 Free Parking (300 spaces)', noteZh: '官方標示 300 個免費車位，直上 Côte 2000 連通 Rochebrune，避開鎮中心。', noteEn: '300 free parking spaces right at Côte 2000 base linking into Rochebrune.' },
        { coords: [6.7065, 45.8875], nameZh: 'Saint-Gervais L\'Alpin 停車場', nameEn: 'Saint-Gervais L\'Alpin Parking', noteZh: 'Saint-Gervais 鎮主吊車站停車場，直上 Bettex 與 Mont d\'Arbois。', noteEn: 'Main gondola base car park in Saint-Gervais linking up to Bettex & Mont d\'Arbois.' },
        { coords: [6.5265, 45.8789], nameZh: 'La Giettaz Plan 停車場', nameEn: 'La Giettaz Plan Parking', noteZh: '西面 Plan de la Giettaz 吊椅山腳停車場，進入 Portes du Mont-Blanc 人流最少。', noteEn: 'Quieter west-side parking at Plan de la Giettaz base for Portes du Mont-Blanc.' }
      ],
      ischgl: [
        { coords: [10.2882, 47.0103], kind: 'info', nameZh: 'Silvrettabahn Ticket & Info (A1)', nameEn: 'Silvrettabahn Ticket & Info (A1)', noteZh: 'Ischgl 西入口 Silvrettabahn 主纜車站票務與資訊處，可辦理 Ikon Pass 查詢及領取雪道圖。', noteEn: 'Main Silvrettabahn A1 gondola ticket & info office at Ischgl west entrance.' },
        { coords: [10.2947, 47.0128], kind: 'info', nameZh: 'Pardatschgratbahn Ticket & Info (A2)', nameEn: 'Pardatschgratbahn Ticket & Info (A2)', noteZh: 'Ischgl 東入口 3S Pardatschgratbahn 票務與資訊處，直達 2624m 山頂最快入口。', noteEn: 'Pardatschgratbahn A2 3S gondola ticket & info office at Ischgl east entrance.' },
        { coords: [10.2939, 47.0117], kind: 'info', nameZh: 'Fimbabahn Ticket & Info (A3)', nameEn: 'Fimbabahn Ticket & Info (A3)', noteZh: '鎮中心 Fimbabahn 底站票務與資訊處，旁邊有地下行人隧道直通鎮街。', noteEn: 'Fimbabahn A3 ticket & info office in central Ischgl.' },
        { coords: [10.3750, 46.9516], kind: 'info', nameZh: 'Samnaun Twinliner Ticket & Info (L1)', nameEn: 'Samnaun Twinliner Ticket & Info (L1)', noteZh: '瑞士免稅村 Samnaun-Ravaisch 雙層纜車站票務與資訊處。', noteEn: 'Swiss side Samnaun-Ravaisch Twinliner L1 double-decker cable car ticket & info office.' },
        { coords: [10.2876, 47.0100], nameZh: 'Silvrettabahn 地下停車場 (Parking Lounge)', nameEn: 'Silvrettabahn Parking Lounge', noteZh: 'Silvrettabahn 底站大型室內停車場，落車即搭 A1 吊廂上 Idalp。', noteEn: 'Large covered parking lounge right beside Silvrettabahn A1 base.' },
        { coords: [10.2952, 47.0131], nameZh: 'Pardatschgratbahn 停車場 (P1/P2)', nameEn: 'Pardatschgratbahn Parking (P1/P2)', noteZh: 'Ischgl 東端 Pardatschgratbahn 3S 底站停車場，由 Landeck 駛入最先到達。', noteEn: 'East-end car park at Pardatschgratbahn A2 base — first entry from Landeck.' },
        { coords: [10.3744, 46.9512], nameZh: 'Samnaun Twinliner 免費停車場', nameEn: 'Samnaun Twinliner Free Parking', noteZh: '瑞士 Samnaun-Ravaisch 雙層纜車站免費大停車場，兼享免稅油價。', noteEn: 'Free car park right at Samnaun-Ravaisch Twinliner L1 base in duty-free Samnaun.' }
      ],
      kitzbuehel: [
        { coords: [12.3896, 47.4434], kind: 'info', nameZh: 'Hahnenkammbahn Ticket & Info (A1)', nameEn: 'Hahnenkammbahn Ticket & Info (A1)', noteZh: 'Kitzbühel 鎮中心 Hahnenkammbahn 主票務與資訊處（緊鄰 Hahnenkamm 火車站）。', noteEn: 'Main Hahnenkammbahn A1 ticket & info office right beside Kitzbühel Hahnenkamm train station.' },
        { coords: [12.3353, 47.4506], kind: 'info', nameZh: 'Fleckalmbahn Ticket & Info (B1)', nameEn: 'Fleckalmbahn Ticket & Info (B1)', noteZh: 'Kirchberg 區高速 10 人吊廂 Fleckalmbahn 票務與資訊處，自駕入山最快捷。', noteEn: 'Fleckalmbahn B1 ticket & info office in Kirchberg — fastest self-drive entry.' },
        { coords: [12.3254, 47.4392], kind: 'info', nameZh: 'Maierlbahn Ticket & Info (B2)', nameEn: 'Maierlbahn Ticket & Info (B2)', noteZh: 'Kirchberg Maierlbahn 吊車站票務處，直上 Ochsalm 與 Ehrenbachhöhe。', noteEn: 'Maierlbahn B2 ticket & info office in Kirchberg.' },
        { coords: [12.3156, 47.4173], kind: 'info', nameZh: 'Pengelstein I Ticket & Info (D1)', nameEn: 'Pengelstein I Ticket & Info (D1)', noteZh: 'Kirchberg 南側 Pengelstein I 底站票務與資訊處，直駁 3S-Bahn 去 Jochberg。', noteEn: 'Pengelstein I (D1) ticket & info office with direct access to 3S-Bahn.' },
        { coords: [12.4184, 47.3778], kind: 'info', nameZh: 'Wagstättbahn Jochberg Ticket & Info (F1)', nameEn: 'Wagstättbahn Jochberg Ticket & Info (F1)', noteZh: 'Jochberg 村中心 Wagstättbahn 票務與資訊處。', noteEn: 'Wagstättbahn F1 ticket & info office in Jochberg village.' },
        { coords: [12.4057, 47.2811], kind: 'info', nameZh: 'Panoramabahn Hollersbach Ticket & Info (G8)', nameEn: 'Panoramabahn Hollersbach Ticket & Info (G8)', noteZh: '南端 Hollersbach / Mittersill 區 Panoramabahn 底站票務與資訊處。', noteEn: 'Southern entry Panoramabahn G8 ticket & info office at Hollersbach.' },
        { coords: [12.3951, 47.4504], kind: 'info', nameZh: 'Hornbahn I Ticket & Info (H1)', nameEn: 'Hornbahn I Ticket & Info (H1)', noteZh: '鎮東 Kitzbüheler Horn 纜車站票務與資訊處。', noteEn: 'Hornbahn I (H1) ticket & info office for Kitzbüheler Horn.' },
        { coords: [12.3890, 47.4430], nameZh: 'Hahnenkammbahn 停車場', nameEn: 'Hahnenkammbahn Parking', noteZh: 'Hahnenkammbahn 底站主停車場，緊鄰鎮中心與火車站。', noteEn: 'Main base car park right at Hahnenkammbahn A1 gondola.' },
        { coords: [12.3348, 47.4502], nameZh: 'Fleckalmbahn 大型免費停車場', nameEn: 'Fleckalmbahn Large Free Parking', noteZh: 'Kirchberg Fleckalmbahn 超大免費停車場（附室內車庫），自駕首選！', noteEn: 'Huge free car park & garage at Fleckalmbahn B1 — best self-drive base.' },
        { coords: [12.3150, 47.4169], nameZh: 'Pengelstein I 免費停車場', nameEn: 'Pengelstein I Free Parking', noteZh: 'Pengelstein I 底站免費停車場，人流比 Hahnenkamm 少。', noteEn: 'Free car park at Pengelstein I (D1) base with lighter crowds.' },
        { coords: [12.4178, 47.3774], nameZh: 'Jochberg Wagstätt 停車場', nameEn: 'Jochberg Wagstätt Parking', noteZh: 'Jochberg Wagstättbahn 底站免費停車場，直達 3S 及 Bärenbadkogel。', noteEn: 'Free base car park at Wagstättbahn F1 in Jochberg.' },
        { coords: [12.4052, 47.2807], nameZh: 'Hollersbach Panoramabahn 免費停車場', nameEn: 'Hollersbach Panoramabahn Free Parking', noteZh: '南端 Panoramabahn 底站大型免費停車場，直上 Resterhöhe。', noteEn: 'Large free car park at Panoramabahn G8 in Hollersbach.' },
        { coords: [12.3946, 47.4500], nameZh: 'Hornbahn I 停車場', nameEn: 'Hornbahn I Parking', noteZh: 'Kitzbüheler Horn 纜車站底停車場，向陽家庭雪區入口。', noteEn: 'Base car park right beside Hornbahn I (H1) for Kitzbüheler Horn.' }
      ],
      dolomiti: [
        { coords: [11.7620, 46.5535], kind: 'info', nameZh: 'Selva Ciampinoi Ticket & Info', nameEn: 'Selva Ciampinoi Ticket & Info', noteZh: 'Selva Val Gardena 主票務與資訊處，可查詢 Ikon Pass 及領取 Sella Ronda 實體雪道圖。', noteEn: 'Main Selva Val Gardena ticket & info office at Ciampinoi base.' },
        { coords: [11.7297, 46.5572], kind: 'info', nameZh: 'S. Cristina Saslong Ticket & Info', nameEn: 'S. Cristina Saslong Ticket & Info', noteZh: 'Saslong 吊車站山腳票務處，可接駁地下小火車前往 Seceda。', noteEn: 'Ticket & info office at Saslong gondola base in Santa Cristina.' },
        { coords: [11.6754, 46.5766], kind: 'info', nameZh: 'Ortisei Seceda Ticket & Info', nameEn: 'Ortisei Seceda Ticket & Info', noteZh: 'Ortisei 鎮 Furnes / Seceda 纜車站票務與資訊處。', noteEn: 'Ticket & info office at Ortisei – Furnes gondola base for Seceda.' },
        { coords: [11.8718, 46.5489], kind: 'info', nameZh: 'Corvara Boè Ticket & Info', nameEn: 'Corvara Boè Ticket & Info', noteZh: 'Alta Badia 核心鎮 Corvara 嘅 Boè 吊車站票務處，Sella Ronda 熱門起點。', noteEn: 'Alta Badia main ticket & info office at Boè gondola in Corvara.' },
        { coords: [11.9014, 46.5812], kind: 'info', nameZh: 'La Villa Piz La Ila Ticket & Info', nameEn: 'La Villa Piz La Ila Ticket & Info', noteZh: 'La Villa 嘅 Piz La Ila 吊車站票務處（Gran Risa 終點旁）。', noteEn: 'Ticket & info office at Piz La Ila gondola base in La Villa.' },
        { coords: [11.8747, 46.4956], kind: 'info', nameZh: 'Arabba Porta Vescovo Ticket & Info', nameEn: 'Arabba Porta Vescovo Ticket & Info', noteZh: 'Arabba 主纜車站票務處，前往 Porta Vescovo 及 Marmolada 冰川。', noteEn: 'Ticket & info office at Arabba Porta Vescovo cable car base.' },
        { coords: [11.7715, 46.4765], kind: 'info', nameZh: 'Canazei Belvedere Ticket & Info', nameEn: 'Canazei Belvedere Ticket & Info', noteZh: 'Val di Fassa 嘅 Canazei 鎮 Belvedere 吊車站票務與資訊處。', noteEn: 'Ticket & info office at Canazei Belvedere gondola base.' },
        { coords: [11.7614, 46.5531], nameZh: 'Selva Ciampinoi / Dantercepies 停車場', nameEn: 'Selva Ciampinoi Parking', noteZh: 'Selva 鎮中心停車場，步行直達 Ciampinoi 與 Sella Ronda 起點。', noteEn: 'Central parking in Selva right beside Ciampinoi gondola.' },
        { coords: [11.7291, 46.5568], nameZh: 'Saslong S. Cristina 大停車場', nameEn: 'Saslong S. Cristina Parking', noteZh: 'Saslong 吊車站底大型停車場，自駕上 Sella Ronda 最容易泊車。', noteEn: 'Large base car park at Saslong gondola — easiest self-drive access.' },
        { coords: [11.8712, 46.5485], nameZh: 'Corvara Boè 停車場', nameEn: 'Corvara Boè Parking', noteZh: 'Corvara Boè 與 Borest 吊車站旁停車場，進入 Alta Badia 核心。', noteEn: 'Base car park beside Boè & Borest gondolas in Corvara.' },
        { coords: [11.8740, 46.4952], nameZh: 'Arabba 纜車站停車場', nameEn: 'Arabba Cable Car Parking', noteZh: 'Arabba 中心 Porta Vescovo 纜車站底大停車場。', noteEn: 'Main base car park at Porta Vescovo cable car in Arabba.' },
        { coords: [11.7710, 46.4762], nameZh: 'Canazei Belvedere 停車場', nameEn: 'Canazei Belvedere Parking', noteZh: 'Canazei Belvedere 吊車站旁停車場，Val di Fassa 側上 Sella Ronda 主入口。', noteEn: 'Base car park right beside Canazei Belvedere gondola.' }
      ],
      aosta: [
        { coords: [6.9641, 45.7928], kind: 'info', nameZh: 'Dolonne Gondola Ticket & Info', nameEn: 'Dolonne Gondola Ticket & Info', noteZh: 'Courmayeur 主入口 Dolonne 8 人吊廂票務與資訊處（直達 Plan Chécrouit，Ikon Pass 換票／查詢點）。', noteEn: 'Main Dolonne gondola ticket & info office for Plan Chécrouit (Ikon Pass hub).' },
        { coords: [6.9709, 45.7854], kind: 'info', nameZh: 'Courmayeur Cable Car Ticket & Info', nameEn: 'Courmayeur Cable Car Ticket & Info', noteZh: '鎮南 Courmayeur 大吊車底站票務與資訊處（營業至夜間，方便鎮上晚餐後上落）。', noteEn: 'Courmayeur village cable car ticket & info office.' },
        { coords: [6.9576, 45.8139], kind: 'info', nameZh: 'Entrèves Val Veny Ticket & Info', nameEn: 'Entrèves Val Veny Ticket & Info', noteZh: '白朗峰隧道出口 Entrèves 嘅 Val Veny 纜車站票務處，自駕入山極方便。', noteEn: 'Val Veny cable car ticket & info office at Entrèves near Mont Blanc Tunnel.' },
        { coords: [6.9565, 45.8161], kind: 'info', nameZh: 'Skyway Monte Bianco Ticket & Info', nameEn: 'Skyway Monte Bianco Ticket & Info', noteZh: '360° 旋轉高空纜車 Skyway Monte Bianco 底站票務與資訊處，直登 3,462m Punta Helbronner。', noteEn: 'Skyway Monte Bianco rotating cable car ticket & info office at La Palud.' },
        { coords: [6.9635, 45.7924], nameZh: 'Dolonne 吊車站室內停車場', nameEn: 'Dolonne Gondola Parking Garage', noteZh: 'Dolonne 吊廂底站大型室內車庫，最方便上 Plan Chécrouit。', noteEn: 'Large covered parking garage right at Dolonne gondola base.' },
        { coords: [6.9703, 45.7850], nameZh: 'Courmayeur 纜車站停車場', nameEn: 'Courmayeur Cable Car Parking', noteZh: 'Courmayeur 主纜車站旁停車場，緊鄰鎮中心步行街。', noteEn: 'Base car park beside Courmayeur cable car near town center.' },
        { coords: [6.9570, 45.8135], nameZh: 'Entrèves Val Veny / Skyway 大停車場', nameEn: 'Entrèves Val Veny & Skyway Parking', noteZh: 'Val Veny 與 Skyway 兩大纜車站共用大型停車場，由 Chamonix 經白朗峰隧道一出來即到！', noteEn: 'Large car park serving both Val Veny & Skyway right off the Mont Blanc Tunnel.' }
      ]
    };

