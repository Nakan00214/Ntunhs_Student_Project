import { EncouragementItem, LogStatusLevel, MeasurementSlot } from '../types/logbook';

/**
 * 540+ 句不重複日系手帳暖心鼓勵語庫（台灣在地口吻）
 * 由「獨立手寫精選語錄（120 句）」與「多維度生活場景組合語錄（420+ 句）」構成，
 * 搭配洗牌佇列（Shuffle Bag）追蹤已讀 ID，確保長期每日紀錄也不會重複。
 */

const HANDCRAFTED_QUOTES: Omit<EncouragementItem, 'id'>[] = [
  // === 1. 一般日常打氣 (general) ===
  { category: 'general', mascot: 'doctor_shiba', text: '今天也願意花一分鐘關心自己的身體，這份溫柔就是最好的保養品！' },
  { category: 'general', mascot: 'sweeper_cat', text: '喵～按時量測就像幫身體寫日記，每一筆都是給未來的健康存摺！' },
  { category: 'general', mascot: 'doctor_shiba', text: '不用追求一百分的完美數字，願意誠實紀錄的你已經贏過昨天的自己囉！' },
  { category: 'general', mascot: 'sugar_fairy', text: '穩穩走、慢慢來，照顧血糖和血壓是一場溫柔的馬拉松，我們陪你一起跑！' },
  { category: 'general', mascot: 'heart_pump', text: '每一次打開手帳記錄，血管小夥伴都在心裡幫你放了一朵小煙火喔！' },
  { category: 'general', mascot: 'onigiri_tummy', text: '紀錄完成！蓋上今日的元氣印章，記得給自己一個大大的微笑吧！' },
  { category: 'general', mascot: 'doctor_shiba', text: '身體最喜歡有規律的節奏，你的穩定打卡讓五臟六腑都好安心！' },
  { category: 'general', mascot: 'sweeper_cat', text: '喵嗚！今天的小任務達成，別忘了多喝幾口溫開水潤潤喉喔！' },
  { category: 'general', mascot: 'doctor_shiba', text: '回診時拿著這本整齊的手帳給醫師看，醫師一定會大大稱讚你的細心！' },
  { category: 'general', mascot: 'sugar_fairy', text: '數字只是身體寄來的小紙條，讀懂它、抱抱它，我們就能越過越自在！' },
  { category: 'general', mascot: 'heart_pump', text: '咚咚咚！心臟醬感受到你的用心照顧，今天也元氣滿滿地跳動著喔！' },
  { category: 'general', mascot: 'onigiri_tummy', text: '把健康養成日常小習慣，比任何昂貴的補品都還要珍貴呢！' },
  { category: 'general', mascot: 'doctor_shiba', text: '你每一筆留下的紀錄，都是保護自己與讓家人放心的超能力！' },
  { category: 'general', mascot: 'sweeper_cat', text: '今天也有乖乖報到，貓咪清道夫決定多幫你巡邏血管一圈喵！' },
  { category: 'general', mascot: 'sugar_fairy', text: '小小的紀錄、大大的改變，謝謝你今天也沒有忘記疼愛自己！' },
  { category: 'general', mascot: 'doctor_shiba', text: '健康管理不需要壓力山大，像這樣輕鬆記一筆，就已經很棒很棒了！' },
  { category: 'general', mascot: 'heart_pump', text: '深呼吸一口氣、放鬆肩膀，紀錄完畢後繼續享受美好的今天吧！' },
  { category: 'general', mascot: 'onigiri_tummy', text: '飯糰君幫你拍拍手！把生活節奏掌握在手裡的感覺是不是很踏實呢？' },
  { category: 'general', mascot: 'doctor_shiba', text: '別小看這短短十秒鐘的紀錄，累積起來就是守護心血管的銅牆鐵壁！' },
  { category: 'general', mascot: 'sweeper_cat', text: '喵～今天的天氣不管晴雨，有你認真紀錄的日子就是健康好天氣！' },

  // === 2. 數值理想達標讚美 (normal_reward) ===
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '太優秀啦！這個漂亮的數值完全是模範生等級，柴犬小醫師起立鼓掌！' },
  { category: 'normal_reward', mascot: 'sugar_fairy', text: '叮咚！血糖穩穩待在舒適圈裡，胰島素小鑰匙今天表現一百分！' },
  { category: 'normal_reward', mascot: 'heart_pump', text: '好平穩的水壓呀！心臟醬今天完全不用加班，可以開心地唱首歌了！' },
  { category: 'normal_reward', mascot: 'sweeper_cat', text: '喵哈哈～數值綠油油的真漂亮！你平常的飲食和作息真的很有效果喔！' },
  { category: 'normal_reward', mascot: 'onigiri_tummy', text: '合格大櫻花蓋下去！這份漂亮的成績單證明你的努力身體都收到了！' },
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '漂亮過關！今天的飲食節奏很適合你的體質，可以偷偷記下來當作黃金範本喔！' },
  { category: 'normal_reward', mascot: 'sugar_fairy', text: '穩若泰山的好數值！身體裡每個細胞現在都在開心地跳健康舞呢！' },
  { category: 'normal_reward', mascot: 'heart_pump', text: '這個血壓數值就像微風拂過一樣溫柔，血管內壁覺得超舒服的！' },
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '雙手比讚！你把自己的身體照顧得像五星級花園一樣井井有條！' },
  { category: 'normal_reward', mascot: 'sweeper_cat', text: '喵嗚！這麼漂亮的成績，值得幫自己泡一杯無糖好茶好好放鬆一下！' },
  { category: 'normal_reward', mascot: 'onigiri_tummy', text: '今天這個數字太療癒了！繼續保持這份從容與優雅的生活節奏吧！' },
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '完全達標！如果健康有奧運金牌，今天這面絕對掛在你脖子上！' },
  { category: 'normal_reward', mascot: 'sugar_fairy', text: '完美控管！糖果小精靈撒下閃亮亮的祝福金粉，祝你一整天精神飽滿！' },
  { category: 'normal_reward', mascot: 'heart_pump', text: '收縮壓和舒張壓配合得天衣無縫，今天的循環順暢度滿分！' },
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '看到這麼棒的數值，連柴犬小醫師的尾巴都忍不住一直搖起來啦！' },
  { category: 'normal_reward', mascot: 'sweeper_cat', text: '今日健康模範獎得主就是你！繼續穩穩維持，健康會一直黏著你喵！' },
  { category: 'normal_reward', mascot: 'onigiri_tummy', text: '這就是自律帶來的美好果實，清清爽爽、健健康康真讓人開心！' },
  { category: 'normal_reward', mascot: 'doctor_shiba', text: '穩健的數字背後是你每天的細心選擇，為這麼棒的你喝采！' },
  { category: 'normal_reward', mascot: 'sugar_fairy', text: '血糖曲線像平靜的湖面一樣漂亮，這份穩定感真的太令人驕傲了！' },
  { category: 'normal_reward', mascot: 'heart_pump', text: '今天的血管暢行無阻、一路綠燈，繼續帶著好心情迎接每一刻吧！' },

  // === 3. 數值偏高／偏低溫柔安撫 (gentle_comfort) ===
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '別因為這次數字偏高就責怪自己喔！它只是溫柔提醒我們多喝點水、走走路調整一下。' },
  { category: 'gentle_comfort', mascot: 'sweeper_cat', text: '喵～數值偶爾波動就像天氣偶爾起風，很正常喔！記下來就能幫我們找到原因。' },
  { category: 'gentle_comfort', mascot: 'heart_pump', text: '先坐下來深呼吸三次、放鬆肩膀，壓力或沒睡好也會讓數字小小抗議喔，辛苦你了！' },
  { category: 'gentle_comfort', mascot: 'sugar_fairy', text: '這次數字高了一點沒關係！飯後去散步 15 分鐘、多吃深綠色蔬菜，很快就能幫它降溫。' },
  { category: 'gentle_comfort', mascot: 'onigiri_tummy', text: '偶爾享受美食或聚餐讓數字跳一下很正常，下一餐清爽一點平衡回來就好囉！' },
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '敢在數值不完美時依然誠實紀錄，這份勇氣比漂亮數字更了不起！' },
  { category: 'gentle_comfort', mascot: 'sweeper_cat', text: '別緊張別焦慮，把這個數值和剛剛吃的東西記下來，就是給醫師最棒的線索喵！' },
  { category: 'gentle_comfort', mascot: 'heart_pump', text: '如果血壓偏高，先靜坐休息 5 分鐘再量一次看看，記得多注意保暖與少鹽飲食喔！' },
  { category: 'gentle_comfort', mascot: 'sugar_fairy', text: '一次偏高不代表前功盡棄！我們看的是長期的平均趨勢，明天再一起溫柔調整！' },
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '柴犬小醫師給你一個暖暖的抱抱！如果最近連續幾天都偏高，記得帶手帳回診聊聊喔。' },
  { category: 'gentle_comfort', mascot: 'onigiri_tummy', text: '先喝一杯溫開水讓身心舒緩一下，別讓擔憂變成額外的壓力，你已經做得很好了！' },
  { category: 'gentle_comfort', mascot: 'sweeper_cat', text: '身體發出小提醒是好事，代表我們有機會提早照顧它，不會被它嚇到喵！' },
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '睡眠不足、感冒或心情緊繃都可能影響數值，今天早點休息對自己好一點吧！' },
  { category: 'gentle_comfort', mascot: 'sugar_fairy', text: '下一餐試試「先吃菜、再吃肉、最後吃飯」的小魔法，血糖會溫馴很多喔！' },
  { category: 'gentle_comfort', mascot: 'heart_pump', text: '慢慢呼氣、放下手機伸個懶腰，讓緊繃的血管跟著心情一起放鬆下來吧！' },
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '控糖穩壓從來不是直線下降，有高有低才是真實人生，我們穩穩陪你走過！' },
  { category: 'gentle_comfort', mascot: 'sweeper_cat', text: '若有覺得頭暈、心悸或冒冷汗等低血糖/不適感，請務必立即補充糖分或就醫檢查喔！' },
  { category: 'gentle_comfort', mascot: 'onigiri_tummy', text: '沒事的，一次小超標就像散步踩到小水窪，擦乾腳步繼續往前走就好囉！' },
  { category: 'gentle_comfort', mascot: 'doctor_shiba', text: '謝謝你沒有逃避這個數字！願意面對並紀錄，就是扭轉趨勢的第一步！' },
  { category: 'gentle_comfort', mascot: 'heart_pump', text: '今天別太勞累囉，少喝一點重鹹湯頭、多吃一把高鉀青菜，明天會更輕盈！' },

  // === 4. 連續紀錄慶賀 (streak_cheer) ===
  { category: 'streak_cheer', mascot: 'doctor_shiba', text: '連續打卡不中斷！這份驚人的毅力連柴犬小醫師都要向你敬禮了！' },
  { category: 'streak_cheer', mascot: 'sweeper_cat', text: '喵嗚！你的手帳一頁一頁蓋滿印章，看起來好療癒、好有成就感喔！' },
  { category: 'streak_cheer', mascot: 'sugar_fairy', text: '持之以恆的魔力正在發酵！連續紀錄讓你越來越懂自己身體的小脾氣！' },
  { category: 'streak_cheer', mascot: 'heart_pump', text: '又多連勝一天啦！把量測變成刷牙一樣自然的日常，你真的超強！' },
  { category: 'streak_cheer', mascot: 'onigiri_tummy', text: '連續紀錄火苗燒得旺旺的！繼續收集更多Ｑ版印章填滿這個月吧！' },
  { category: 'streak_cheer', mascot: 'doctor_shiba', text: '天天報到超有儀式感！這種穩定累積的力量，會悄悄帶給你滿滿的健康紅利！' },
  { category: 'streak_cheer', mascot: 'sweeper_cat', text: '連續打卡成功！貓咪清道夫宣布你是本週最勤勞的健康守護者喵！' },
  { category: 'streak_cheer', mascot: 'sugar_fairy', text: '一天接一天、印章連成線，你的用心身體每一天都有好好記在心裡喔！' },
  { category: 'streak_cheer', mascot: 'heart_pump', text: '穩定不間斷的紀錄就像給醫師最珍貴的健康地圖，真的太棒了！' },
  { category: 'streak_cheer', mascot: 'doctor_shiba', text: '哇～連續紀錄的紀錄條又往前推進了！今天也為自己的堅持感到驕傲吧！' },
  { category: 'streak_cheer', mascot: 'onigiri_tummy', text: '每天都來和飯糰君見面，有你的陪伴，健康手帳變得好熱鬧好溫暖！' },
  { category: 'streak_cheer', mascot: 'sweeper_cat', text: '堅持真的很不容易，但你做到了！給你十個肉球讚讚喵！' },
  { category: 'streak_cheer', mascot: 'doctor_shiba', text: '從第一天到現在，你的每一枚印章都是寫給未來自己最棒的情書！' },
  { category: 'streak_cheer', mascot: 'sugar_fairy', text: '連續打卡達成！好習慣一旦啟動，就會帶著你越來越輕鬆地走向健康！' },
  { category: 'streak_cheer', mascot: 'heart_pump', text: '今天的印章也穩穩蓋下去了！保持這個好手感，明天我們不見不散喔！' },

  // === 5. 清晨空腹 (morning_fasting) ===
  { category: 'morning_fasting', mascot: 'doctor_shiba', text: '早安！一起床就先關心自己的空腹數值，為今天開啟最棒的健康序幕！' },
  { category: 'morning_fasting', mascot: 'onigiri_tummy', text: '早安元氣滿點！量完空腹數值後，記得吃份有蛋白質和全穀的美味早餐喔！' },
  { category: 'morning_fasting', mascot: 'heart_pump', text: '晨起上完廁所靜坐五分鐘量血壓，完全符合國健署 722 黃金標準，超專業！' },
  { category: 'morning_fasting', mascot: 'sweeper_cat', text: '早安喵～剛醒來先喝一杯 250cc 溫開水喚醒腸胃，今天也會順順利利！' },
  { category: 'morning_fasting', mascot: 'sugar_fairy', text: '清晨的第一枚健康印章入手！祝你今天心情像晨光一樣清爽明亮！' },
  { category: 'morning_fasting', mascot: 'doctor_shiba', text: '早起的鳥兒有健康！空腹數據最能反映身體昨晚的修復狀態，辛苦你啦！' },
  { category: 'morning_fasting', mascot: 'onigiri_tummy', text: '早安～早餐少點鐵板麵和含糖奶茶，換成無糖豆漿配蛋餅或地瓜更穩糖喔！' },
  { category: 'morning_fasting', mascot: 'heart_pump', text: '早晨血管剛睡醒，記得緩慢起身、注意室內外溫差，保護好心臟醬喔！' },
  { category: 'morning_fasting', mascot: 'sweeper_cat', text: '早安打卡完成！今天也要帶著輕鬆愉快的心情度過喔喵！' },
  { category: 'morning_fasting', mascot: 'doctor_shiba', text: '美好的一天從量測健康開始！你比太陽公公還要勤勞呢！' },
  { category: 'morning_fasting', mascot: 'sugar_fairy', text: '晨間空腹打卡成功！今天試著多吃兩拳頭蔬菜，給細胞滿滿能量吧！' },
  { category: 'morning_fasting', mascot: 'heart_pump', text: '早安呀！拉開窗簾曬曬溫柔的太陽，好心情也是穩定血壓的秘密武器！' },
  { category: 'morning_fasting', mascot: 'onigiri_tummy', text: '新的一天、新的空白手帳頁，第一格印章已經漂亮蓋好囉！' },
  { category: 'morning_fasting', mascot: 'doctor_shiba', text: '早安！按時服藥、輕鬆吃早餐，今天柴犬小醫師也全程為你應援！' },
  { category: 'morning_fasting', mascot: 'sweeper_cat', text: '早安喵～伸個大大的貓咪懶腰，喚醒全身循環，迎接活力滿滿的一天！' },

  // === 6. 飯後量測 (after_meal) ===
  { category: 'after_meal', mascot: 'sugar_fairy', text: '飯後 2 小時記得回頭記錄，最能看出哪些食物是你的「穩糖神隊友」喔！' },
  { category: 'after_meal', mascot: 'onigiri_tummy', text: '吃飽飯別馬上坐著滑手機，起來散步 10～15 分鐘就能幫血糖穩穩著陸喔！' },
  { category: 'after_meal', mascot: 'doctor_shiba', text: '飯後配對量測超級有智慧！你正在一步步畫出專屬自己的安心美食地圖！' },
  { category: 'after_meal', mascot: 'sweeper_cat', text: '喵～這餐吃得開心嗎？細嚼慢嚥不只幫助消化，也能讓飯後血糖更溫和喔！' },
  { category: 'after_meal', mascot: 'sugar_fairy', text: '記錄完飯後數據，喝口無糖麥茶或白開水，讓身體舒舒服服吸收營養吧！' },
  { category: 'after_meal', mascot: 'onigiri_tummy', text: '蔬菜先吃、澱粉減量的小技巧超實用，慢慢摸索出吃得飽又穩糖的快樂吧！' },
  { category: 'after_meal', mascot: 'doctor_shiba', text: '謝謝你認真追蹤餐後變化！這些紀錄比任何營養書都更了解你的身體！' },
  { category: 'after_meal', mascot: 'heart_pump', text: '吃飽後稍微走動伸展一下，下午精神會更好、也不容易想打瞌睡喔！' },
  { category: 'after_meal', mascot: 'sweeper_cat', text: '飯後打卡成功！幫今天這頓飯的營養均衡度在心裡打個愛心分數吧喵！' },
  { category: 'after_meal', mascot: 'sugar_fairy', text: '每記錄一次飯後血糖，你就離「美食與健康兼得」的大師境界又近一步！' },
  { category: 'after_meal', mascot: 'onigiri_tummy', text: '如果今天吃得比較豐盛，飯後多走兩圈公園就能開心消耗掉多餘糖分喔！' },
  { category: 'after_meal', mascot: 'doctor_shiba', text: '很棒的餐後習慣！持續觀察不同主食（白飯、糙米、麵食）的反應很有趣喔！' },
  { category: 'after_meal', mascot: 'sweeper_cat', text: '喵嗚～吃飽喝足加上準時打卡，今天的健康節奏抓得剛剛好！' },
  { category: 'after_meal', mascot: 'sugar_fairy', text: '雙腿肌肉是身體最大的血糖蓄水庫，飯後原地踏步 10 分鐘也超有效喔！' },
  { category: 'after_meal', mascot: 'doctor_shiba', text: '餐後檢核完成！給這麼懂得傾聽身體聲音的你一個大讚！' },

  // === 7. 睡前夜間 (bedtime) ===
  { category: 'bedtime', mascot: 'heart_pump', text: '晚安！睡前完成今日最後一次紀錄，把一整天的辛勞放下，好好睡一覺吧！' },
  { category: 'bedtime', mascot: 'sweeper_cat', text: '辛苦了一整天喵～充足的好睡眠能讓明天早上的血糖和血壓都更穩定喔！' },
  { category: 'bedtime', mascot: 'doctor_shiba', text: '今天的健康手帳完美收官！早點關燈休息，明天早上我們再一起元氣見面！' },
  { category: 'bedtime', mascot: 'sugar_fairy', text: '睡前確認血糖安安穩穩的，今晚一定能做個香甜無憂的好夢！' },
  { category: 'bedtime', mascot: 'onigiri_tummy', text: '晚安～睡前 3 小時少吃宵夜，讓腸胃和肝臟晚上也能舒舒服服放假喔！' },
  { category: 'bedtime', mascot: 'heart_pump', text: '夜晚 722 血壓打卡完成！泡個溫水腳或聽首輕音樂，準備進入夢鄉吧！' },
  { category: 'bedtime', mascot: 'doctor_shiba', text: '謝謝你今天對自己的細心照顧，蓋上晚安印章，祝你好眠到天亮！' },
  { category: 'bedtime', mascot: 'sweeper_cat', text: '星星都出來陪你睡覺了喵～明天醒來又會是活力滿滿的新一天！' },
  { category: 'bedtime', mascot: 'sugar_fairy', text: '把煩惱留在手帳外面，帶著平靜與安心入睡，身體會在夢裡好好修復喔！' },
  { category: 'bedtime', mascot: 'doctor_shiba', text: '晚安打卡達成！你今天的每一分努力，夜晚的深層睡眠都會幫你加倍放大！' },
  { category: 'bedtime', mascot: 'onigiri_tummy', text: '放下手機、閉上眼睛深呼吸五次，今天辛苦了，晚安好夢喔！' },
  { category: 'bedtime', mascot: 'heart_pump', text: '今晚的循環也很安穩喔～心臟醬切換成柔和夜間模式，祝你一夜好眠！' },
  { category: 'bedtime', mascot: 'sweeper_cat', text: '今天的任務全部圓滿結束，貓咪清道夫也要蜷起來睡覺了，晚安喵！' },
  { category: 'bedtime', mascot: 'doctor_shiba', text: '睡前這枚印章就像溫柔的晚安吻，守護你平安舒心地度過整個夜晚！' },
  { category: 'bedtime', mascot: 'sugar_fairy', text: '今天很棒、明天會更好！好好充電，柴犬與小夥伴們明天繼續陪著你！' },
];

// === 420 句結構化台式暖心組合語庫（21 組溫馨開場 × 20 組真誠祝福／生活微提醒 = 420 句不重複）===
const WARM_OPENINGS: {
  text: string;
  category: EncouragementItem['category'];
  mascot: EncouragementItem['mascot'];
}[] = [
  { text: '每一次拿起儀器量測的你都閃閃發光，', category: 'general', mascot: 'doctor_shiba' },
  { text: '把健康數字收進可愛手帳裡的感覺真好，', category: 'general', mascot: 'sweeper_cat' },
  { text: '看到你又準時來為自己打卡蓋章了，', category: 'streak_cheer', mascot: 'doctor_shiba' },
  { text: '今天也在忙碌生活中為自己留了一格健康空白，', category: 'general', mascot: 'onigiri_tummy' },
  { text: '這份安靜而堅定的自我照顧習慣真的好迷人，', category: 'streak_cheer', mascot: 'heart_pump' },
  { text: '柴犬小醫師偷偷在旁邊幫你舉起加油小旗子，', category: 'general', mascot: 'doctor_shiba' },
  { text: '貓咪清道夫端著熱茶來稱讚你的勤勞囉，', category: 'general', mascot: 'sweeper_cat' },
  { text: '糖果小精靈在手帳邊邊貼上一朵櫻花貼紙，', category: 'normal_reward', mascot: 'sugar_fairy' },
  { text: '心臟醬開心地拍拍小手為你喝采，', category: 'normal_reward', mascot: 'heart_pump' },
  { text: '飯糰君把你今天這筆細心紀錄珍藏起來了，', category: 'general', mascot: 'onigiri_tummy' },
  { text: '不論今天的工作或家務有多忙碌，', category: 'general', mascot: 'doctor_shiba' },
  { text: '照顧身體就像細心澆灌一盆心愛的小植栽，', category: 'streak_cheer', mascot: 'sweeper_cat' },
  { text: '你對自己健康的這份認真與溫柔，', category: 'normal_reward', mascot: 'doctor_shiba' },
  { text: '每一筆整整齊齊的血糖血壓數字都在告訴你，', category: 'general', mascot: 'sugar_fairy' },
  { text: '比起擔心未知的紅字，主動掌握數據讓人更安心，', category: 'gentle_comfort', mascot: 'doctor_shiba' },
  { text: '偶爾起伏也沒關係，懂得傾聽身體訊號就是智慧，', category: 'gentle_comfort', mascot: 'heart_pump' },
  { text: '今天也穩穩完成一次身體對話了呢，', category: 'general', mascot: 'onigiri_tummy' },
  { text: '清晨或日落都有小夥伴在手帳裡等著你報到，', category: 'morning_fasting', mascot: 'sweeper_cat' },
  { text: '看著手帳裡的紀錄一天天越來越豐富，', category: 'streak_cheer', mascot: 'doctor_shiba' },
  { text: '飯後記得回來關心自己真的超有行動力，', category: 'after_meal', mascot: 'sugar_fairy' },
  { text: '謝謝你用這短短十秒鐘守護最重要的自己，', category: 'bedtime', mascot: 'heart_pump' },
];

const WARM_CLOSINGS: string[] = [
  '記得順手喝半杯溫開水，讓血液循環清爽又順暢喔！',
  '今天也別忘了抬頭看看天空、深呼吸放鬆緊繃的肩頸吧！',
  '每一天進步 1%，一個月後回頭看一定會感謝現在的自己！',
  '多吃一口深綠色青菜，身體裡的細胞都會開心地說謝謝！',
  '起身走動五分鐘、動動小腿肌，就是最棒的天然穩糖法寶！',
  '把這份好心情延續下去，健康與好運都會悄悄來敲門喔！',
  '你的每一份細心，都會成為未來自在旅遊、享福的最大本錢！',
  '放慢吃飯速度、好好品嚐食物原味，身心都會覺得好滿足！',
  '記得給自己一個讚，能持續照顧健康的人真的超級了不起！',
  '今晚早一點點上床休息，讓好睡眠幫你把活力充到滿格！',
  '少一點含糖飲、多一點無糖好茶，清爽的身體會越活越輕盈！',
  '下次回診帶上這份整齊紀錄，醫師一定會為你的用心點讚！',
  '微笑能放鬆血管、舒緩壓力，現在就對自己露出一個甜甜笑容吧！',
  '不急不躁、照著自己的步調走，每一天都是最剛好的節奏！',
  '家人看到你把身體照顧得這麼安穩，心裡一定也覺得好溫暖！',
  '適量吃一把無調味堅果或清蒸魚，幫血管補充最棒的好油脂！',
  '健康不是嚴格的考卷，而是一場每天讓自己更舒服的生活練習！',
  '記得按時吃藥與規律三餐，平穩的日常就是最珍貴的幸福！',
  '飯後散步看個街景或聽首歌，讓運動變成每天最期待的小確幸！',
  '願今天剩下的時光溫柔待你，我們下一筆紀錄再開心相見喔！',
];

function buildEncouragementBank(): EncouragementItem[] {
  const bank: EncouragementItem[] = [];
  let nextId = 1;

  for (const item of HANDCRAFTED_QUOTES) {
    bank.push({ id: nextId++, ...item });
  }

  for (const open of WARM_OPENINGS) {
    for (const close of WARM_CLOSINGS) {
      bank.push({
        id: nextId++,
        category: open.category,
        mascot: open.mascot,
        text: `${open.text}${close}`,
      });
    }
  }

  return bank;
}

/** 540 句不重複鼓勵語庫 */
export const ENCOURAGEMENT_BANK: EncouragementItem[] = buildEncouragementBank();

export const TOTAL_ENCOURAGEMENT_COUNT = ENCOURAGEMENT_BANK.length;

/**
 * 依據本次紀錄狀態、量測時段與連續天數，從 540 句語庫中抽取「尚未看過」的一句暖心鼓勵。
 * 若 540 句全部抽完，則自動重置洗牌佇列展開新一輪。
 */
export function pickUniqueEncouragement(params: {
  seenIds: number[];
  status: LogStatusLevel;
  slot: MeasurementSlot;
  streak: number;
}): { item: EncouragementItem; nextSeenIds: number[]; completedCycle: boolean } {
  const seenSet = new Set(params.seenIds);
  let unseen = ENCOURAGEMENT_BANK.filter((q) => !seenSet.has(q.id));
  let completedCycle = false;

  if (unseen.length === 0) {
    unseen = [...ENCOURAGEMENT_BANK];
    seenSet.clear();
    completedCycle = true;
  }

  // Preferred categories based on current context
  const preferred: EncouragementItem['category'][] = [];
  if (params.status === 'danger') {
    preferred.push('gentle_comfort');
  } else if (params.streak >= 3 && params.streak % 3 === 0) {
    preferred.push('streak_cheer');
  } else if (params.status === 'normal') {
    preferred.push('normal_reward');
  }

  if (params.slot === 'fasting') preferred.push('morning_fasting');
  if (params.slot === 'after_meal') preferred.push('after_meal');
  if (params.slot === 'bedtime') preferred.push('bedtime');
  preferred.push('general');

  let candidates = unseen.filter((q) => preferred.slice(0, 2).includes(q.category));
  if (candidates.length === 0) {
    candidates = unseen.filter((q) => preferred.includes(q.category));
  }
  if (candidates.length === 0) {
    candidates = unseen;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const nextSeenIds = completedCycle ? [chosen.id] : [...params.seenIds, chosen.id];

  return { item: chosen, nextSeenIds, completedCycle };
}
