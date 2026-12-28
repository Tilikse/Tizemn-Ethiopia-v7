// [English, Amharic, Afaan Oromo, Tigrinya]
const WORDS = [
["Log in","ግባ","Seeni","እቶ"],["Log out","ውጣ","Ba'i","ውጻእ"],["Account","መለያ","Herrega","ሕሳብ"],
["Create account","መለያ ፍጠር","Herrega uumi","ሕሳብ ፍጠር"],["I have an account","መለያ አለኝ","Herrega qaba","ሕሳብ ኣለኒ"],
["Forgot password?","የይለፍ ቃል ረሱ?","Jecha icciitii dagattee?","መሕለፊ ቃል ረሲዕኻ?"],
["Enter the code sent to your email","በኢሜይል የተላከውን ኮድ ያስገቡ","Koodii imeeliin ergame galchi","ብኢመይል ዝተላእከ ኮድ ኣእትው"],
["Back","ተመለስ","Deebi'i","ተመለስ"],["Reset password","የይለፍ ቃል ቀይር","Jecha icciitii jijjiiri","መሕለፊ ቃል ቀይር"],
["Choose a new password","አዲስ የይለፍ ቃል ይምረጡ","Jecha icciitii haaraa filadhu","ሓድሽ መሕለፊ ቃል ምረጽ"],
["Send a new code","አዲስ ኮድ ላክ","Koodii haaraa ergi","ሓድሽ ኮድ ስደድ"],["Continue","ቀጥል","Itti fufi","ቀጽል"],
["Name","ስም","Maqaa","ስም"],["Email","ኢሜይል","Imeelii","ኢመይል"],["Phone for SMS alerts (optional)","ለSMS ስልክ (አማራጭ)","Bilbila SMS (filannoo)","ስልኪ ንSMS (ኣማራጺ)"],
["Password (8+ characters)","የይለፍ ቃል (8+ ፊደል)","Jecha icciitii (8+)","መሕለፊ ቃል (8+)"],["6-digit code","ባለ 6 አሃዝ ኮድ","Koodii lakkoofsa 6","6 ኣሃዝ ኮድ"],
["You need a verified account to post, apply or send requests.","ለመለጠፍ ወይም ለማመልከት የተረጋገጠ መለያ ያስፈልጋል።","Maxxansuuf ykn iyyachuuf herrega mirkanaa'e barbaachisa.","ንምልጣፍ ወይ ንምምልካት ዝተረጋገጸ ሕሳብ የድሊ።"],
["Your inbox","የገቢ መልእክት","Ergaa kee","ዝመጸ መልእኽቲ"],["No messages yet.","እስካሁን መልእክት የለም።","Hanga ammaatti ergaan hin jiru.","ክሳብ ሕጂ መልእኽቲ የለን።"],["Download CV","CV አውርድ","CV buusi","CV ኣውርድ"],
["My posts","የእኔ ልጥፎች","Maxxansa koo","ናተይ ልጥፋት"],["Edit","አስተካክል","Gulaali","ኣርም"],["Delete","ሰርዝ","Haqi","ሰርዝ"],["Save","አስቀምጥ","Olkaa'i","ዓቅብ"],
["Delete this post?","ይህ ልጥፍ ይሰረዝ?","Maxxansi kun haa haqamuu?","እዚ ልጥፍ ይሰረዝ?"],["Reply","መልስ","Deebii","መልሲ"],["Report","ሪፖርት","Gabaasi","ሪፖርት"],
["Free limit reached. Please pay to continue.","ነጻ ገደቡ አልቋል። ለመቀጠል ይክፈሉ።","Daangaan bilisaa dhumeera. Itti fufuuf kaffali.","ነጻ ገደብ ተወዲኡ። ንምቕጻል ክፈል።"],
["Pay with Chapa","በChapa ክፈል","Chapa'n kaffali","ብChapa ክፈል"],["Close","ዝጋ","Cufi","ዕጸው"],
["After paying, come back and press submit again.","ከከፈሉ በኋላ ተመልሰው እንደገና ይላኩ።","Erga kaffaltee booda deebi'ii irra deebi'ii ergi.","ድሕሪ ምኽፋል ተመሊስካ እንደገና ስደድ።"],
["Privacy and terms","ግላዊነት እና ደንብ","Iccitii fi seera","ብሕትውናን ሕግን"]
];
const tr = text => {
  const i = ["en", "am", "om", "ti"].indexOf(document.documentElement.lang);
  return (i > 0 && WORDS.find(w => w[0] === text)?.[i]) || text;
};
